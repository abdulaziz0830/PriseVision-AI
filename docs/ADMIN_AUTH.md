# Admin authentication

Flow: **email + password → TOTP MFA (mandatory) → access token (15 min, in memory) + refresh cookie (7 days, rotating)**.

## First administrator

No credentials exist in code. Either:

```bash
cd backend
python -m app.cli create-admin --email admin@example.uz            # prompts for password (min 12 chars)
python -m app.cli create-admin --email admin@example.uz --password-env MY_ONE_TIME_VAR
```

or set `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_PASSWORD` in `backend/.env` for the first start only (created only if the e-mail does not exist yet; remove both afterwards). Passwords are hashed with Argon2id. MFA is enrolled by the admin on first login (QR code + 10 recovery codes shown once).

## Endpoints

| Step | Endpoint | Notes |
|---|---|---|
| 1 | `POST /auth/login` | ADMIN -> `{mfa_required, mfa_configured, temp_token}` (5 min, type `mfa_pending`, useless on any other route) |
| 2a | `POST /admin/mfa/setup` | only while MFA not yet verified; returns `otpauth_uri`, `secret`, `recovery_codes` |
| 2b | `POST /admin/mfa/verify` | TOTP (or single-use recovery code once MFA is active); sets cookie `nr_refresh` |
| - | `POST /auth/refresh` | rotates the cookie; replay of an old cookie revokes **all** sessions of the user |
| - | `POST /auth/logout` | revokes the session, clears cookie; access token stops working immediately |
| - | `GET /auth/sessions`, `POST /auth/sessions/revoke` | own device list / revoke |

Cookie: `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth` (`Secure` is off only when `ENVIRONMENT=development`, override with `COOKIE_SECURE`).
All `/admin/*` routes use `get_current_admin`: valid access token, active user, ADMIN role (DB + token), `mfa_verified=true`, session not revoked.
`/auth/login`, `/admin/mfa/setup`, `/admin/mfa/verify` are rate limited (5 / 60 s per IP; Redis, in-memory fallback). Audit actions: `ADMIN_LOGIN_PASSWORD_OK`, `ADMIN_LOGIN_FAILED`, `ADMIN_MFA_FAILED`, `ADMIN_MFA_ENABLED`, `ADMIN_LOGIN_SUCCESS`, `ADMIN_LOGOUT`, `REFRESH_TOKEN_REUSE_DETECTED`, `ADMIN_SESSION_REVOKED`.

## Decisions on the open (TBD) items

1. Access token: memory only (Zustand). F5 restores the session through `POST /auth/refresh`.
2. `POST /admin/mfa/setup` added.
3. First admin: CLI / env, see above.
4. Sessions list/revoke endpoints added.

## Schema notes

`user_mfa_methods` keeps the existing column names (`method`, `secret_encrypted` = Fernet token as TEXT, `is_enabled`) and adds `verified_at` and `recovery_metadata` (JSON: HMAC hashes of unused recovery codes + last accepted TOTP step for replay protection). Migration `0002_admin_auth_hardening` upgrades existing databases (PostgreSQL also gets `CHECK (email = lower(email))`).

## CORS

`allow_origins` = `ADMIN_ORIGIN` + `CORS_ORIGINS` (explicit list, credentials allowed). The public site shares this API, so its origin must stay in `CORS_ORIGINS`; remove it if the public site gets its own API.

## Tests

```bash
cd backend && pip install -r requirements.txt && pytest -q
```
