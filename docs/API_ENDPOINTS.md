# API endpoint overview

Base path: `/api/v1` (interactive OpenAPI documentation at `/docs`).

## Public

- `POST /auth/register`, `POST /auth/login` (ADMIN accounts get `mfa_required` + `temp_token` instead of an access token), `GET /auth/me`
- `GET /categories`, `GET /products`, `GET /products/{id}`, `GET /products/{id}/history`
- `GET /currency/rates`
- `GET /favorites`, `POST /favorites/{product_id}`, `DELETE /favorites/{product_id}`
- `GET /alerts`, `POST /alerts`, `DELETE /alerts/{alert_id}`
- `GET /notifications`, `PATCH /notifications/{notification_id}/read`

## Admin authentication (see `docs/ADMIN_AUTH.md`)

- `POST /admin/mfa/setup` `{temp_token}` → `{otpauth_uri, secret, recovery_codes}` (first login only)
- `POST /admin/mfa/verify` `{temp_token, code}` → access token + HttpOnly refresh cookie
- `POST /auth/refresh` (cookie, rotation), `POST /auth/logout` (cookie)
- `GET /auth/sessions`, `POST /auth/sessions/revoke` `{session_id}`

## Administrator (ADMIN access token with `mfa_verified=true` required)

- `GET /admin/dashboard` (alias: `GET /admin/overview`)
- `GET|POST /admin/products`, `PATCH|DELETE /admin/products/{id}`
- `GET /admin/categories`, `GET /admin/brands`
- `GET /admin/users`, `PATCH /admin/users/{id}/status`
- `GET /admin/stores`, `POST /admin/integrations/{store_id}/run`, `GET /admin/integration-runs`
- `GET /admin/price-monitoring`
- `GET /admin/matching-reviews`, `POST /admin/matching/suggest`, `PATCH /admin/matching-reviews/{id}`
- `GET /admin/notifications`, `GET /admin/audit-logs`

All protected endpoints require `Authorization: Bearer <access_token>`.
