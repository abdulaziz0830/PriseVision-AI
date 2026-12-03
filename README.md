# Uzum narx monitori • TISHOTKA2026

Windows: `py demo.py --uzum`. macOS/Linux: `python3 demo.py --uzum`.
Uzum Seller kabinetidan dökonning raqamli ID sini va rasmiy API kalitini oling.
Terminalga faqat dökon ID va kalitni kiriting (Bearer prefiksisiz). Kalit terminalda körinmaydi va arxivga yozilmaydi.
Brauzerda http://127.0.0.1:8765/uzum sahifasini oçing. Boshqa portni --port bilan tanlasangiz, terminaldagi manzilni işlating.
Muqobil sozlama: UZUM_SHOP_ID va UZUM_SELLER_TOKEN muhit özgaruvçilari.
Python 3.11/3.12 va internet kerak. Oflayn DEMO.html dagi havola lokal serverga olib boradi.

Manba: https://api-seller.uzum.uz/api/seller-openapi/swagger/api-docs
GET /v1/product/shop/{shopId}; productId 3447114, sotuvchi SKU TISHOTKA2026 va rang tekşiriladi.
Narx skuList[].price maydonidan olinadi. Ommaviy vitrina kuponlari alohida bölişi mumkin.
Oq va qora rang uçun birinçi javob boşlanğich narxni belgilaydi. Keyingi özgarishlar .demo/uzum-prices.db da saqlanadi.
Har 60 soniyalik tekşiruv sahifa oçiq turganda işlaydi. Aloqa xatosida eski natija belgilanadi.
Bir xil rangga bir neçta faol SKU mos kelsa yoki rang aniqlanmasa sinxronlaş töxtaydi.

# NarxRadar AI demo

## Tezkor namoyish

ZIP faylni alohida papkaga oching va **DEMO.html** faylini Chrome, Edge yoki Firefox brauzerida oching. Bu nusxa bitta mahalliy demo profilidan foydalanadi. Ma’lumotlar shu brauzerda saqlanadi. Qidirish, 2–4 ta mahsulotni taqqoslash, sevimlilarga qo‘shish, narx tarixini ko‘rish va chegara joriy narxdan baland bo‘lganda xabar olishni sinab ko‘rishingiz mumkin. 6 ta mahsulot, 18 ta taklif va har mahsulot uchun 31 kunlik tarix berilgan. USD uchun bu nusxada namunaviy kurs ishlatiladi.

## To‘liq dastur

Python 3.11 yoki 3.12 o‘rnatilgan kompyuterda terminalni ushbu papkada oching.

```sh
python demo.py
```

Windows’da `py demo.py`, macOS yoki Linux’da `python3 demo.py` ham ishlaydi. Birinchi ishga tushirishda Python paketlarini yuklash uchun internet kerak. Frontendlar yig‘ilgan holda berilgan. Katalogni **http://127.0.0.1:8765/** orqali oching. Sahifada oddiy foydalanuvchi sifatida ro‘yxatdan o‘ting. Hisoblar, mahsulotlar va xabarlar `.demo/` papkasidagi SQLite bazasida saqlanadi. Dastur qayta ishga tushganda ularni yana o‘qiydi. Port band bo‘lsa, masalan, `python demo.py --port 8766` ishlating.

Administrator yaratish uchun ikkinchi terminalda quyidagi buyruqni bajaring va kamida 12 belgili parol kiriting. Yangi admin uchun alohida email tanlang.

```sh
python demo.py --admin admin@example.uz
```

**http://127.0.0.1:8765/admin/** orqali kiring. Birinchi kirishda QR kodni autentifikator ilovasida skanerlang, tiklash kodlarini saqlang va olti xonali kodni kiriting.

### Narx pasayishi ssenariysi

1. Oddiy foydalanuvchi katalogda Xiaomi Redmi Note 13 Pro mahsulotini ochadi. Dastlabki eng past narx 3 190 000 so‘m.
2. «Narx tushganda xabar berish» tugmasi orqali 3 100 000 so‘m chegara saqlaydi.
3. Administrator «Price monitoring» bo‘limida shu mahsulotning eng arzon taklifini 3 050 000 so‘mga tushiradi.
4. Foydalanuvchi kabinetidagi «Bildirishnomalar» sahifasini ochadi yoki yangilaydi. Bitta xabar paydo bo‘ladi va foydalanuvchi uni o‘qilgan deb belgilashi mumkin.

Do‘kon nomlari, takliflar va narxlar namuna uchun berilgan. Do‘kon havolalari savdo saytining bosh sahifasiga olib boradi. Jonli do‘kon feedlari uchun hamkorlik integratsiyasi talab qilinadi. To‘liq dastur USD hisobida CBU kursini so‘raydi. Aloqa bo‘lmasa bazadagi oxirgi kursni, u ham bo‘lmasa lokal demo rejimida «DEMO» belgili kursni ko‘rsatadi. Matching modulida nom va raqamli atributlar bo‘yicha nomzodlar topiladi, yakuniy qarorni administrator beradi.

## Dasturchi uchun

NarxRadar AI is an Uzbekistan-focused price comparison and price intelligence platform. This repository contains two React applications, a FastAPI modular-monolith backend, PostgreSQL, Redis/Celery infrastructure, tests and deployment scaffolding.

## Project structure

- `frontend/public-web` — public catalog, product detail, comparison, favorites, alerts, notifications, account pages. UI languages: Uzbek, Russian, English (switch in the header; translations in `src/i18n/translations.ts`).
- `frontend/admin-web` — administrator dashboard, products, users, stores/integrations, matching review and audit log.
- `frontend/shared/styles` — shared design tokens and Sass foundations.
- `backend` — FastAPI, SQLAlchemy models, JWT authentication, API routers, seed data, Celery worker and Alembic migration.
- `docs` — project notes and operational documentation.
- `docker-compose.yml` — PostgreSQL, Redis, API, Celery worker and beat, Public Web (8080) and Admin Web (8081).

## Requirements

- Node.js 20+ and npm
- Python 3.11+ (Python 3.12 recommended)
- Docker Desktop (recommended for PostgreSQL and Redis)

## 1. Configure backend

```bash
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Set a unique `SECRET_KEY` before any shared or production deployment (the API refuses to start in `ENVIRONMENT=production` with a weak key). **There are no default admin credentials.** Create the first administrator with `python -m app.cli create-admin --email you@example.uz` (see `docs/ADMIN_AUTH.md`), or set `FIRST_ADMIN_EMAIL` / `FIRST_ADMIN_PASSWORD` in `backend/.env` for the very first start and remove them afterwards.

## 2. Start infrastructure and API with Docker

```bash
docker compose up -d --build
```

After the containers build and start:

- Public Web: http://localhost:8080
- Admin Web: http://localhost:8081
- API docs: http://localhost:8000/docs
- API health: http://localhost:8000/health

Both frontends are built with `frontend/` as the Docker build context (they share `frontend/shared/styles`), so keep the `frontend/shared` folder in place.

First start (after step 1): create the admin with the command in section 4. If you upgrade from an older copy of this project and the API reports a missing column (for example `users.email_verified_at`), reset the demo database once with `docker compose down -v` and start again, or run `docker compose exec api alembic stamp 0001_initial && docker compose exec api alembic upgrade head` to keep the data.

The Docker frontend build installs npm dependencies from each lockfile. For active development with hot reload, use the separate npm commands below.

The API creates the development schema and inserts demo catalog records on first startup. For a production database, run the Alembic migration workflow and review seed credentials before deployment.

## 3. Start Public Web

```bash
cd frontend/public-web
npm install
```

Copy `.env.example` to `.env` if you need a custom API URL, then:

```bash
npm run dev
```

Default: http://localhost:5173

## 4. Start Admin Web

Open a second terminal:

```bash
cd frontend/admin-web
npm install
npm run dev
```

Default: http://localhost:5174.

Admin sign-in: there are **no default credentials**. Create the first administrator (see section 1 / `docs/ADMIN_AUTH.md`):

```bash
docker compose exec api python -m app.cli create-admin --email you@example.uz
```

The password needs at least 12 characters. On first login the admin enrols TOTP MFA (QR code + 10 recovery codes shown once).

## 5. Run backend locally without Docker

Use PostgreSQL/Redis from Docker or set `DATABASE_URL` to a local SQLite file for development. Then:

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## 6. Quality checks

```bash
# In each frontend folder
npm run typecheck
npm run lint
npm run build

# Backend
cd backend
pytest
```

## Product images

Product cards show, in this order: the product's `image_url` (set it in the admin panel or database), then `frontend/public-web/public/products/<slug>.jpg|png|webp`, then a generic device illustration. Slugs of the demo products are listed in `frontend/public-web/public/products/README.txt`. After adding image files rebuild the web image: `docker compose up -d --build public-web`.

## Data provenance and marketplace connectors

Seed product prices and 30-day price-history rows are **demo data** used to exercise the application. They are not live market quotes. Marketplace names in the database are candidate sources only. The master plan marks marketplace permissions as TBD; no scraper or unauthorized crawling is enabled. Before collecting production prices, obtain an authorized API, partner feed or explicit permission, configure connector credentials, and implement a store-specific adapter. Integration run requests therefore return `BLOCKED` until a permitted source is configured.

## Important security notes

- Do not commit `.env` files or production secrets.
- Use a unique JWT secret and a private administrator password.
- Review HTTPS, cookie settings, rate limits, administrator MFA, audit retention and backups before production.
- Add a real notification delivery provider and verify alert scheduling before claiming real-time price alerts.
- Review the included architecture and API against the Master Project Documentation before production release.
