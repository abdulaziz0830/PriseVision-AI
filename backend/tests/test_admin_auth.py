import json

import pyotp

from app.core.security import decode_token
from app.db.session import SessionLocal
from app.models.entities import AuditLog, AuthSession, UserMfaMethod
from conftest import ADMIN_EMAIL, ADMIN_PASSWORD

API = '/api/v1'


def password_step(client):
    r = client.post(f'{API}/auth/login', json={'email': ADMIN_EMAIL, 'password': ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()


def full_login(client):
    """Password -> (setup if needed) -> TOTP. Returns (verify_response, totp_secret)."""
    step = password_step(client)
    assert step['mfa_required'] is True and 'access_token' not in step
    secret = None
    if not step['mfa_configured']:
        setup = client.post(f'{API}/admin/mfa/setup', json={'temp_token': step['temp_token']})
        assert setup.status_code == 200, setup.text
        secret = setup.json()['secret']
    else:
        with SessionLocal() as db:
            from app.core.security import decrypt_secret
            secret = decrypt_secret(db.query(UserMfaMethod).first().secret_encrypted)
    reset_replay_guard()
    code = pyotp.TOTP(secret).now()
    r = client.post(f'{API}/admin/mfa/verify', json={'temp_token': step['temp_token'], 'code': code})
    return r, secret


def reset_replay_guard():
    """Several logins happen inside one 30s TOTP window in the test-suite; clear the replay guard between them."""
    with SessionLocal() as db:
        mfa = db.query(UserMfaMethod).first()
        if mfa:
            meta = json.loads(mfa.recovery_metadata or '{}')
            meta['last_step'] = 0
            mfa.recovery_metadata = json.dumps(meta)
            db.commit()


def test_admin_endpoints_without_token_are_401(client):
    assert client.get(f'{API}/admin/overview').status_code == 401
    assert client.get(f'{API}/admin/dashboard').status_code == 401


def test_password_only_does_not_open_admin_api(client):
    step = password_step(client)
    # temp token must not work as an access token -> 403 (MFA required), never 200
    r = client.get(f'{API}/admin/dashboard', headers={'Authorization': f"Bearer {step['temp_token']}"})
    assert r.status_code == 403


def test_normal_user_gets_403_on_admin_api(client):
    reg = client.post(f'{API}/auth/register', json={'email': 'plain-user@example.com', 'full_name': 'Plain User', 'password': 'StrongPass123'})
    assert reg.status_code in (201, 409)
    login = client.post(f'{API}/auth/login', json={'email': 'plain-user@example.com', 'password': 'StrongPass123'})
    assert login.status_code == 200 and 'access_token' in login.json()
    headers = {'Authorization': f"Bearer {login.json()['access_token']}"}
    assert client.get(f'{API}/admin/dashboard', headers=headers).status_code == 403


def test_registration_cannot_create_admin(client):
    r = client.post(f'{API}/auth/register', json={'email': 'sneaky@example.com', 'full_name': 'Sneaky', 'password': 'StrongPass123', 'role': 'ADMIN', 'roles': ['ADMIN']})
    assert r.status_code in (201, 409)
    if r.status_code == 201:
        assert r.json()['user']['roles'] == ['USER']


def test_wrong_password_and_audit(client):
    r = client.post(f'{API}/auth/login', json={'email': ADMIN_EMAIL, 'password': 'wrong-password'})
    assert r.status_code == 401
    with SessionLocal() as db:
        assert db.query(AuditLog).filter_by(action='ADMIN_LOGIN_FAILED').count() >= 1


def test_wrong_totp_rejected(client):
    step = password_step(client)
    client.post(f'{API}/admin/mfa/setup', json={'temp_token': step['temp_token']})
    r = client.post(f'{API}/admin/mfa/verify', json={'temp_token': step['temp_token'], 'code': '000000'})
    assert r.status_code == 401


def test_full_flow_cookie_refresh_rotation_and_logout(client):
    r, _ = full_login(client)
    assert r.status_code == 200, r.text
    body = r.json()
    claims = decode_token(body['access_token'])
    assert claims['roles'] == ['ADMIN'] and claims['mfa_verified'] is True
    assert claims['exp'] - claims['iat'] == 15 * 60
    set_cookie = r.headers['set-cookie'].lower()
    assert 'httponly' in set_cookie and 'samesite=strict' in set_cookie and 'path=/api/v1/auth' in set_cookie

    headers = {'Authorization': f"Bearer {body['access_token']}"}
    assert client.get(f'{API}/admin/dashboard', headers=headers).status_code == 200
    assert client.get(f'{API}/auth/me', headers=headers).json()['roles'] == ['ADMIN']

    old_cookie = client.cookies.get('nr_refresh', path='/api/v1/auth')
    assert old_cookie

    # Silent refresh (what F5 does): cookie -> new access + rotated cookie
    refreshed = client.post(f'{API}/auth/refresh')
    assert refreshed.status_code == 200, refreshed.text
    new_headers = {'Authorization': f"Bearer {refreshed.json()['access_token']}"}
    assert client.get(f'{API}/admin/dashboard', headers=new_headers).status_code == 200
    new_cookie = client.cookies.get('nr_refresh', path='/api/v1/auth')
    assert new_cookie and new_cookie != old_cookie

    # Replaying the OLD refresh token = theft signal -> every session revoked
    thief = client.__class__(app=client.app)
    thief.cookies.set('nr_refresh', old_cookie, path='/api/v1/auth')
    assert thief.post(f'{API}/auth/refresh').status_code == 401
    assert client.get(f'{API}/admin/dashboard', headers=new_headers).status_code == 401
    with SessionLocal() as db:
        assert db.query(AuthSession).filter(AuthSession.revoked_at.is_(None)).count() == 0
        assert db.query(AuditLog).filter_by(action='REFRESH_TOKEN_REUSE_DETECTED').count() == 1


def test_logout_revokes_session(client):
    r, secret = full_login(client)
    assert r.status_code == 200, r.text
    headers = {'Authorization': f"Bearer {r.json()['access_token']}"}
    cookie = client.cookies.get('nr_refresh', path='/api/v1/auth')
    assert client.post(f'{API}/auth/logout').status_code == 200
    # access token dies immediately, refresh token is no longer usable
    assert client.get(f'{API}/admin/dashboard', headers=headers).status_code == 401
    client.cookies.set('nr_refresh', cookie, path='/api/v1/auth')
    assert client.post(f'{API}/auth/refresh').status_code == 401
    with SessionLocal() as db:
        assert db.query(AuthSession).filter(AuthSession.revoked_at.is_(None)).count() == 0


def test_recovery_code_is_single_use(client):
    # make sure MFA is enrolled
    full_login(client)
    client.post(f'{API}/auth/logout')
    with SessionLocal() as db:
        mfa = db.query(UserMfaMethod).first()
        meta = json.loads(mfa.recovery_metadata)
        assert len(meta['hashes']) == 10
    # fresh enrolment to learn plaintext recovery codes: reset MFA row for this test
    with SessionLocal() as db:
        db.query(UserMfaMethod).delete()
        db.commit()
    step = password_step(client)
    assert step['mfa_configured'] is False
    setup = client.post(f'{API}/admin/mfa/setup', json={'temp_token': step['temp_token']}).json()
    code = pyotp.TOTP(setup['secret']).now()
    assert client.post(f'{API}/admin/mfa/verify', json={'temp_token': step['temp_token'], 'code': code}).status_code == 200
    client.post(f'{API}/auth/logout')
    step = password_step(client)
    assert step['mfa_configured'] is True
    recovery = setup['recovery_codes'][0]
    assert client.post(f'{API}/admin/mfa/verify', json={'temp_token': step['temp_token'], 'code': recovery}).status_code == 200
    client.post(f'{API}/auth/logout')
    step = password_step(client)
    assert client.post(f'{API}/admin/mfa/verify', json={'temp_token': step['temp_token'], 'code': recovery}).status_code == 401


def test_sessions_list_and_revoke(client):
    r, _ = full_login(client)
    assert r.status_code == 200, r.text
    headers = {'Authorization': f"Bearer {r.json()['access_token']}"}
    sessions = client.get(f'{API}/auth/sessions', headers=headers).json()
    current = [s for s in sessions if s['current']]
    assert len(current) == 1
    assert client.post(f'{API}/auth/sessions/revoke', headers=headers, json={'session_id': current[0]['id']}).status_code == 200
    assert client.get(f'{API}/admin/dashboard', headers=headers).status_code == 401
