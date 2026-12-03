# Demo implementation status

The local edition serves both compiled React apps and the FastAPI backend on one origin using SQLite. Docker Compose provides the PostgreSQL, Redis and Celery deployment. The standalone HTML uses the same public UI and a bundled catalog, with a single browser-local profile.

The public application includes search, category filtering, sorting, comparison, store offers, daily minimum-price history, USD conversion, favorites, one-shot alerts and in-app notifications. Registration, login and multiple accounts are available in the server edition. Admin features include TOTP enrollment, session management, product creation and archiving, offer price changes, user status changes, matching suggestions and review, integration status and audit records.

Retail prices are seeded examples. A production retailer feed requires separate authorization and adapter work. Matching uses deterministic text similarity and capacity checks. The browser demo uses a fixed conversion rate. The full backend requests the CBU rate and labels the source of any fallback.
