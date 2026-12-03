"""Password hashing, JWT helpers, TOTP-secret encryption and RBAC dependencies."""
import base64
import hashlib
import hmac
import json
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from cryptography.fernet import Fernet, InvalidToken
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.entities import AuthSession, User, UserRole, Role

ALGORITHM = "HS256"
TOKEN_ACCESS = "access"
TOKEN_MFA_PENDING = "mfa_pending"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

_hasher = PasswordHasher()  # Argon2id by default
_DUMMY_HASH = _hasher.hash("narxradar-dummy-password")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def aware(value: datetime | None) -> datetime | None:
    """SQLite returns naive datetimes; treat them as UTC."""
    if value is not None and value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value


def normalize_email(email: str) -> str:
    return email.strip().lower()


# ---------------------------------------------------------------- passwords
def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, encoded: str) -> bool:
    if encoded.startswith("$argon2"):
        try:
            return _hasher.verify(encoded, password)
        except (VerifyMismatchError, VerificationError, InvalidHashError):
            return False
    # Legacy PBKDF2 hashes (pre-Argon2 MVP). Accepted once, then re-hashed on successful login.
    try:
        scheme, rounds, salt_text, digest_text = encoded.split("$")
        if scheme != "pbkdf2_sha256":
            return False
        salt = base64.urlsafe_b64decode(salt_text.encode())
        expected = base64.urlsafe_b64decode(digest_text.encode())
        actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, int(rounds))
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def password_needs_rehash(encoded: str) -> bool:
    if not encoded.startswith("$argon2id$"):
        return True
    try:
        return _hasher.check_needs_rehash(encoded)
    except InvalidHashError:
        return True


def burn_dummy_verify(password: str) -> None:
    """Equalise timing when the e-mail is unknown."""
    try:
        _hasher.verify(_DUMMY_HASH, password)
    except Exception:
        pass


# ---------------------------------------------------------------- JWT (HS256)
def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _sign(signing_input: bytes) -> str:
    return _b64(hmac.new(settings.secret_key.encode(), signing_input, hashlib.sha256).digest())


def create_token(
    subject: str,
    *,
    token_type: str = TOKEN_ACCESS,
    roles: list[str] | None = None,
    mfa_verified: bool = False,
    session_id: int | None = None,
    minutes: int | None = None,
) -> str:
    ttl = minutes if minutes is not None else settings.access_token_expire_minutes
    now = utcnow()
    claims: dict = {
        "sub": subject,
        "typ": token_type,
        "roles": roles or [],
        "mfa_verified": mfa_verified,
        "jti": uuid.uuid4().hex,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=ttl)).timestamp()),
    }
    if session_id is not None:
        claims["sid"] = session_id
    header = _b64(json.dumps({"alg": ALGORITHM, "typ": "JWT"}, separators=(",", ":")).encode())
    payload = _b64(json.dumps(claims, separators=(",", ":")).encode())
    return f"{header}.{payload}.{_sign(f'{header}.{payload}'.encode())}"


def create_access_token(subject: str, roles: list[str] | None = None, mfa_verified: bool = False, session_id: int | None = None) -> str:
    return create_token(subject, token_type=TOKEN_ACCESS, roles=roles, mfa_verified=mfa_verified, session_id=session_id)


def create_mfa_temp_token(subject: str) -> str:
    return create_token(subject, token_type=TOKEN_MFA_PENDING, minutes=settings.mfa_temp_token_expire_minutes)


def decode_token(token: str) -> dict:
    try:
        header, payload, signature = token.split(".")
        if not hmac.compare_digest(signature, _sign(f"{header}.{payload}".encode())):
            raise ValueError("signature")
        data = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        if int(data.get("exp", 0)) < int(utcnow().timestamp()):
            raise ValueError("expired")
        return data
    except Exception as exc:
        raise ValueError("invalid token") from exc


_decode_token = decode_token  # backwards-compatible alias


# ---------------------------------------------------------------- refresh tokens / recovery codes
def new_refresh_token() -> str:
    return secrets.token_urlsafe(48)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def hash_recovery_code(code: str) -> str:
    """HMAC-SHA256 with the server secret as pepper (codes are random, so no slow KDF is needed)."""
    return hmac.new(settings.secret_key.encode(), normalize_recovery_code(code).encode(), hashlib.sha256).hexdigest()


def generate_recovery_codes(count: int = 10) -> list[str]:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return ["".join(secrets.choice(alphabet) for _ in range(5)) + "-" + "".join(secrets.choice(alphabet) for _ in range(5)) for _ in range(count)]


def normalize_recovery_code(code: str) -> str:
    return code.strip().upper().replace(" ", "")


# ---------------------------------------------------------------- TOTP secret encryption
def _fernet() -> Fernet:
    key = settings.mfa_encryption_key.strip()
    if not key:
        key = base64.urlsafe_b64encode(hashlib.sha256(("mfa-secret:" + settings.secret_key).encode()).digest()).decode()
    return Fernet(key.encode())


def encrypt_secret(secret: str) -> str:
    return _fernet().encrypt(secret.encode()).decode()


def decrypt_secret(token: str) -> str:
    try:
        return _fernet().decrypt(token.encode()).decode()
    except InvalidToken as exc:
        raise ValueError("cannot decrypt MFA secret (wrong MFA_ENCRYPTION_KEY / SECRET_KEY?)") from exc


# ---------------------------------------------------------------- roles & dependencies
def get_user_roles(db: Session, user: User) -> list[str]:
    rows = db.query(Role.code).join(UserRole, UserRole.role_id == Role.id).filter(UserRole.user_id == user.id).all()
    return sorted({user.role, *[r[0] for r in rows]})


def is_admin(db: Session, user: User) -> bool:
    return "ADMIN" in get_user_roles(db, user)


def revoke_all_sessions(db: Session, user_id: int) -> int:
    now = utcnow()
    rows = db.query(AuthSession).filter(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None)).all()
    for row in rows:
        row.revoked_at = now
    return len(rows)


def _auth_error() -> HTTPException:
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired access token", headers={"WWW-Authenticate": "Bearer"})


def _authenticate(token: str, db: Session) -> tuple[User, dict]:
    try:
        claims = decode_token(token)
    except ValueError:
        raise _auth_error()
    token_type = claims.get("typ")
    if token_type == TOKEN_MFA_PENDING:
        raise HTTPException(status_code=403, detail="MFA verification required")
    if token_type != TOKEN_ACCESS:
        raise _auth_error()
    user = db.query(User).filter(User.email == claims.get("sub"), User.is_active.is_(True)).first()
    if not user:
        raise _auth_error()
    sid = claims.get("sid")
    if sid is not None:
        session = db.get(AuthSession, sid)
        if not session or session.user_id != user.id or session.revoked_at is not None:
            raise _auth_error()
    return user, claims


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    return _authenticate(token, db)[0]


def get_auth_context(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> tuple[User, dict]:
    return _authenticate(token, db)


def get_current_admin(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Valid access token + active user + ADMIN role (DB and token) + mfa_verified flag."""
    user, claims = _authenticate(token, db)
    if not is_admin(db, user) or "ADMIN" not in (claims.get("roles") or []):
        raise HTTPException(status_code=403, detail="Administrator permission required")
    if claims.get("mfa_verified") is not True:
        raise HTTPException(status_code=403, detail="MFA verification required")
    return user


require_admin = get_current_admin  # existing routes keep using this name
