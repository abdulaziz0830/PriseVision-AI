"""Authentication, admin MFA (TOTP + recovery codes), refresh-token rotation and session management."""
import hmac
import json
import time
from datetime import timedelta

import pyotp
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.rate_limit import client_ip, enforce_rate_limit
from app.core.security import (
    TOKEN_MFA_PENDING,
    aware,
    burn_dummy_verify,
    create_access_token,
    create_mfa_temp_token,
    decode_token,
    decrypt_secret,
    encrypt_secret,
    generate_recovery_codes,
    get_auth_context,
    get_user_roles,
    hash_password,
    hash_recovery_code,
    hash_token,
    is_admin,
    new_refresh_token,
    normalize_email,
    password_needs_rehash,
    revoke_all_sessions,
    utcnow,
    verify_password,
)
from app.db.session import get_db
from app.models.entities import AuthSession, User, UserMfaMethod
from app.schemas.dto import LoginInput, MfaSetupInput, MfaVerifyInput, SessionRevokeInput
from app.services.audit import audit

router = APIRouter()
MFA_SESSION_EXPIRED = {"code": "MFA_SESSION_EXPIRED", "message": "MFA sessiyasi tugagan. Qaytadan kiring."}


# ------------------------------------------------------------------ helpers
def user_out(db: Session, user: User) -> dict:
    return {"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role, "roles": get_user_roles(db, user)}


def check_origin(request: Request) -> None:
    """Extra CSRF defence for cookie-authenticated endpoints (on top of SameSite=Strict)."""
    origin = request.headers.get("origin")
    if origin and origin.rstrip("/") not in settings.origins:
        raise HTTPException(403, "Origin not allowed")


def set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        settings.refresh_cookie_name,
        token,
        max_age=settings.refresh_token_expire_days * 86400,
        httponly=True,
        secure=settings.secure_cookies,
        samesite="strict",
        path=settings.refresh_cookie_path,
    )


def clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        settings.refresh_cookie_name, path=settings.refresh_cookie_path, httponly=True, secure=settings.secure_cookies, samesite="strict"
    )


def unauthorized(detail: str, clear_cookie: bool = True) -> JSONResponse:
    response = JSONResponse(status_code=401, content={"detail": detail})
    if clear_cookie:
        clear_refresh_cookie(response)
    return response


def create_session(db: Session, user: User, request: Request) -> tuple[AuthSession, str]:
    raw = new_refresh_token()
    session = AuthSession(
        user_id=user.id,
        refresh_token_hash=hash_token(raw),
        expires_at=utcnow() + timedelta(days=settings.refresh_token_expire_days),
        session_metadata=json.dumps({"ip": client_ip(request), "user_agent": request.headers.get("user-agent", "")[:300]}),
    )
    db.add(session)
    db.flush()
    return session, raw


def issue_full_access(db: Session, user: User, session: AuthSession) -> str:
    return create_access_token(user.email, roles=get_user_roles(db, user), mfa_verified=True, session_id=session.id)


def get_mfa(db: Session, user_id: int) -> UserMfaMethod | None:
    return db.query(UserMfaMethod).filter_by(user_id=user_id, method="TOTP").first()


def user_from_temp_token(token: str, db: Session) -> User:
    try:
        claims = decode_token(token)
    except ValueError:
        raise HTTPException(401, detail=MFA_SESSION_EXPIRED)
    if claims.get("typ") != TOKEN_MFA_PENDING:
        raise HTTPException(401, detail=MFA_SESSION_EXPIRED)
    user = db.query(User).filter(User.email == claims.get("sub"), User.is_active.is_(True)).first()
    if not user or not is_admin(db, user):
        raise HTTPException(401, detail=MFA_SESSION_EXPIRED)
    return user


def match_totp(secret: str, code: str, last_step: int) -> int | None:
    """Returns the accepted time-step, or None. Steps <= last_step are rejected (replay protection)."""
    totp = pyotp.TOTP(secret)
    now_step = int(time.time() // 30)
    for offset in (0, -1, 1):
        step = now_step + offset
        if step <= last_step:
            continue
        if hmac.compare_digest(totp.at(step * 30), code):
            return step
    return None


# ------------------------------------------------------------------ login (step 1)
@router.post("/auth/login")
def login(payload: LoginInput, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "login")
    email = normalize_email(payload.email)
    user = db.query(User).filter(User.email == email).first()
    if not user:
        burn_dummy_verify(payload.password)
        audit(db, "LOGIN_FAILED", details=f"unknown email {email[:120]}", request=request)
        db.commit()
        raise HTTPException(401, "Email yoki parol noto‘g‘ri")
    admin = is_admin(db, user)
    if not verify_password(payload.password, user.password_hash) or not user.is_active:
        audit(db, "ADMIN_LOGIN_FAILED" if admin else "LOGIN_FAILED", actor_id=user.id, entity_type="user", entity_id=str(user.id), request=request)
        db.commit()
        raise HTTPException(401, "Email yoki parol noto‘g‘ri")
    if password_needs_rehash(user.password_hash):
        user.password_hash = hash_password(payload.password)
    if admin:
        mfa = get_mfa(db, user.id)
        audit(db, "ADMIN_LOGIN_PASSWORD_OK", actor_id=user.id, entity_type="user", entity_id=str(user.id), request=request)
        db.commit()
        return {"mfa_required": True, "mfa_configured": bool(mfa and mfa.verified_at), "temp_token": create_mfa_temp_token(user.email)}
    db.commit()
    return {"access_token": create_access_token(user.email, roles=get_user_roles(db, user)), "token_type": "bearer", "user": user_out(db, user)}


# ------------------------------------------------------------------ MFA setup (first time) and verify (step 2)
@router.post("/admin/mfa/setup")
def mfa_setup(payload: MfaSetupInput, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "mfa-setup")
    user = user_from_temp_token(payload.temp_token, db)
    mfa = get_mfa(db, user.id)
    if mfa and mfa.verified_at:
        raise HTTPException(409, "MFA allaqachon sozlangan. Kodni kiriting.")
    secret = pyotp.random_base32()
    codes = generate_recovery_codes(10)
    meta = json.dumps({"hashes": [hash_recovery_code(c) for c in codes], "last_step": 0})
    if not mfa:
        mfa = UserMfaMethod(user_id=user.id, method="TOTP")
        db.add(mfa)
    mfa.secret_encrypted = encrypt_secret(secret)
    mfa.is_enabled = False
    mfa.verified_at = None
    mfa.recovery_metadata = meta
    audit(db, "ADMIN_MFA_SETUP_STARTED", actor_id=user.id, entity_type="user", entity_id=str(user.id), request=request)
    db.commit()
    uri = pyotp.TOTP(secret).provisioning_uri(name=user.email, issuer_name=settings.mfa_issuer)
    return {"otpauth_uri": uri, "secret": secret, "recovery_codes": codes}


@router.post("/admin/mfa/verify")
def mfa_verify(payload: MfaVerifyInput, request: Request, response: Response, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "mfa-verify")
    user = user_from_temp_token(payload.temp_token, db)
    mfa = get_mfa(db, user.id)
    if not mfa or not mfa.secret_encrypted:
        raise HTTPException(400, "MFA hali sozlanmagan. Avval QR-kodni skanerlang.")
    try:
        secret = decrypt_secret(mfa.secret_encrypted)
    except ValueError:
        raise HTTPException(500, "MFA konfiguratsiyasi buzilgan. MFA_ENCRYPTION_KEY ni tekshiring.")
    meta = json.loads(mfa.recovery_metadata or "{}")
    meta.setdefault("hashes", [])
    meta.setdefault("last_step", 0)
    code = payload.code.strip()
    digits = code.replace(" ", "")
    method, ok = "TOTP", False
    if digits.isdigit() and len(digits) == 6:
        step = match_totp(secret, digits, int(meta["last_step"]))
        if step is not None:
            ok = True
            meta["last_step"] = step
    elif mfa.verified_at is not None:  # recovery codes only after MFA was activated
        hashed = hash_recovery_code(code)
        if hashed in meta["hashes"]:
            meta["hashes"].remove(hashed)
            ok, method = True, "RECOVERY_CODE"
    if not ok:
        audit(db, "ADMIN_MFA_FAILED", actor_id=user.id, entity_type="user", entity_id=str(user.id), request=request)
        db.commit()
        raise HTTPException(401, "Kod noto‘g‘ri yoki muddati o‘tgan")
    if mfa.verified_at is None:
        mfa.verified_at = utcnow()
        mfa.is_enabled = True
        audit(db, "ADMIN_MFA_ENABLED", actor_id=user.id, entity_type="user", entity_id=str(user.id), request=request)
    mfa.recovery_metadata = json.dumps(meta)
    session, raw = create_session(db, user, request)
    audit(db, "ADMIN_LOGIN_SUCCESS", actor_id=user.id, entity_type="user", entity_id=str(user.id), details=f"method={method}", request=request)
    db.commit()
    set_refresh_cookie(response, raw)
    return {"access_token": issue_full_access(db, user, session), "token_type": "bearer", "user": user_out(db, user), "recovery_codes_left": len(meta["hashes"])}


# ------------------------------------------------------------------ refresh rotation
@router.post("/auth/refresh")
def refresh(request: Request, response: Response, db: Session = Depends(get_db)):
    check_origin(request)
    raw = request.cookies.get(settings.refresh_cookie_name)
    if not raw:
        return unauthorized("Refresh token topilmadi", clear_cookie=False)
    session = db.query(AuthSession).filter(AuthSession.refresh_token_hash == hash_token(raw)).first()
    if not session:
        return unauthorized("Refresh token yaroqsiz")
    if session.revoked_at is not None:
        # A rotated/revoked token was replayed -> assume theft, kill every session of this user.
        revoke_all_sessions(db, session.user_id)
        audit(db, "REFRESH_TOKEN_REUSE_DETECTED", actor_id=session.user_id, entity_type="auth_session", entity_id=str(session.id), request=request)
        db.commit()
        return unauthorized("Sessiya bekor qilingan. Qaytadan kiring.")
    user = db.get(User, session.user_id)
    if aware(session.expires_at) <= utcnow() or not user or not user.is_active or not is_admin(db, user):
        session.revoked_at = utcnow()
        db.commit()
        return unauthorized("Sessiya muddati tugagan")
    session.revoked_at = utcnow()
    new_session, new_raw = create_session(db, user, request)
    db.commit()
    set_refresh_cookie(response, new_raw)
    return {"access_token": issue_full_access(db, user, new_session), "token_type": "bearer", "user": user_out(db, user)}


@router.post("/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    check_origin(request)
    raw = request.cookies.get(settings.refresh_cookie_name)
    session = db.query(AuthSession).filter(AuthSession.refresh_token_hash == hash_token(raw)).first() if raw else None
    if session is not None:
        if session.revoked_at is None:
            session.revoked_at = utcnow()
        audit(db, "ADMIN_LOGOUT", actor_id=session.user_id, entity_type="auth_session", entity_id=str(session.id), request=request)
        db.commit()
    clear_refresh_cookie(response)
    return {"ok": True}


# ------------------------------------------------------------------ current user & sessions
@router.get("/auth/me")
def me(ctx=Depends(get_auth_context), db: Session = Depends(get_db)):
    return user_out(db, ctx[0])


@router.get("/auth/sessions")
def list_sessions(ctx=Depends(get_auth_context), db: Session = Depends(get_db)):
    user, claims = ctx
    rows = (
        db.query(AuthSession)
        .filter(AuthSession.user_id == user.id, AuthSession.revoked_at.is_(None))
        .order_by(AuthSession.created_at.desc())
        .all()
    )
    now = utcnow()
    out = []
    for row in rows:
        if aware(row.expires_at) <= now:
            continue
        meta = json.loads(row.session_metadata or "{}")
        out.append({"id": row.id, "created_at": row.created_at, "expires_at": row.expires_at, "ip": meta.get("ip", ""), "user_agent": meta.get("user_agent", ""), "current": row.id == claims.get("sid")})
    return out


@router.post("/auth/sessions/revoke")
def revoke_session(payload: SessionRevokeInput, request: Request, ctx=Depends(get_auth_context), db: Session = Depends(get_db)):
    user, _ = ctx
    row = db.query(AuthSession).filter_by(id=payload.session_id, user_id=user.id).first()
    if not row:
        raise HTTPException(404, "Session not found")
    if row.revoked_at is None:
        row.revoked_at = utcnow()
    audit(db, "ADMIN_SESSION_REVOKED", actor_id=user.id, entity_type="auth_session", entity_id=str(row.id), request=request)
    db.commit()
    return {"revoked": True}
