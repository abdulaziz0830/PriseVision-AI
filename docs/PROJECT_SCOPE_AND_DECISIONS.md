# NarxRadar AI — Project scope and implementation decisions

## Product scope from the Master Project Documentation

NarxRadar AI is an AI-assisted price comparison and price intelligence platform for Uzbekistan. Its core flow is to collect permitted marketplace product data, normalize product titles and attributes, identify identical products, compare offers, retain price history and notify users when a tracked price reaches a target.

The documented MVP categories are **Smartphones** and **Laptops**. The product plan includes search, filters, sorting, product details, price comparison, price history, UZS/USD and CBU exchange rates, favorites, price alerts, in-platform notifications, user authentication, an admin panel, AI-assisted product matching and responsive UI.

## Confirmed stack

- Public and Admin frontends: React, Vite, TypeScript, Sass/SCSS.
- Backend: Python, FastAPI, SQLAlchemy, Pydantic and Alembic.
- Database: PostgreSQL.
- Queue/cache: Redis, Celery Worker and Celery Beat.
- Currencies: UZS and USD; CBU is the documented rate provider.
- Candidate marketplace sources named in the plan: Uzum Market, Yandex Market, MediaPark and Texnomart.
- Architecture: modular monolith backend with separate Public Web and Admin Web applications.

## Data-access boundary

The Master Project Documentation explicitly says marketplace data must only be collected through an authorized API, partner feed or another permitted source. Access permissions and credentials are marked TBD. Therefore, this implementation seeds visibly identified demo offers for local development and deliberately returns a `BLOCKED` status for connector runs until credentials and permission are configured. It does not scrape marketplace pages or represent sample prices as live quotes.

The CBU rates endpoint attempts to read the public official CBU JSON endpoint and stores a successful USD/UZS rate. If CBU is unavailable, it returns the latest cached rate or a 503 response.

## Security / production boundary

The API includes signed short-lived bearer access tokens, PBKDF2 password hashing, active-user checks, admin role checks and audit records for important admin actions. The included credentials are development-only. Production still needs refresh-token rotation, administrator MFA, rate limiting, secure deployment secrets, HTTPS, backups, monitoring and a full security review before launch.

## Implemented user and admin areas

Public Web: Home, catalog/search, product detail, offers, price history, comparison selection, registration/login, personal dashboard, favorites, price alerts and notifications.

Admin Web: Dashboard, products, categories/brands overview, users, stores/integrations, price monitoring, AI matching review and audit log.

## Remaining provider-dependent work

The product matching suggestion endpoint currently uses deterministic title normalization and string similarity to produce review candidates. Production multilingual attribute extraction and validated AI-assisted matching remain a separate model/provider integration. Email, Telegram or push notification delivery is not configured; the MVP provides in-platform notifications. Automated alert evaluation is scheduled through Celery Beat and compares stored offers with target prices.
