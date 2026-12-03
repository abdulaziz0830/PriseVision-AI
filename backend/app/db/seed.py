from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.entities import User, Category, Brand, Product, Store, Offer, PriceHistory, MatchingReview, Role, UserRole, UserSettings
from app.core.security import hash_password

SAMPLE = [
    ("Apple iPhone 15 128GB", "apple-iphone-15-128gb", "smartphones", "Apple", "Texnomart", 9890000, "https://texnomart.uz/"),
    ("Samsung Galaxy S24 256GB", "samsung-galaxy-s24-256gb", "smartphones", "Samsung", "MediaPark", 8450000, "https://mediapark.uz/"),
    ("Xiaomi Redmi Note 13 Pro 256GB", "xiaomi-redmi-note-13-pro", "smartphones", "Xiaomi", "Uzum Market", 3190000, "https://uzum.uz/"),
    ("MacBook Air M3 13-inch", "macbook-air-m3-13", "laptops", "Apple", "Olcha", 15790000, "https://olcha.uz/"),
    ("ASUS Vivobook 15", "asus-vivobook-15", "laptops", "ASUS", "Texnomart", 7490000, "https://texnomart.uz/"),
    ("Lenovo IdeaPad Slim 3", "lenovo-ideapad-slim-3", "laptops", "Lenovo", "MediaPark", 6290000, "https://mediapark.uz/"),
    ('Google Pixel 8 128GB', 'google-pixel-8', 'smartphones', 'Google', 'Olcha', 6890000, 'https://olcha.uz/'),
    ('Samsung Galaxy A55 128GB', 'samsung-galaxy-a55', 'smartphones', 'Samsung', 'Olcha', 4590000, 'https://olcha.uz/'),
    ('Apple iPhone 14 Plus 128GB', 'apple-iphone-14-plus', 'smartphones', 'Apple', 'Olcha', 7890000, 'https://olcha.uz/'),
    ('Google Pixel 7 128GB', 'google-pixel-7', 'smartphones', 'Google', 'Olcha', 5290000, 'https://olcha.uz/'),
    ('Samsung Galaxy S23 256GB', 'samsung-galaxy-s23', 'smartphones', 'Samsung', 'Olcha', 7290000, 'https://olcha.uz/'),
    ('MacBook Air M2 13-inch 256GB', 'macbook-air-m2', 'laptops', 'Apple', 'Olcha', 12690000, 'https://olcha.uz/'),
]

def ensure_roles(db: Session) -> dict[str, Role]:
    rows: dict[str, Role] = {}
    for code, label in [("USER", "User"), ("ADMIN", "Administrator")]:
        role = db.query(Role).filter_by(code=code).first()
        if not role:
            role = Role(code=code, name=label); db.add(role); db.flush()
        rows[code] = role
    return rows


def create_admin_user(db: Session, email: str, password: str, full_name: str = "NarxRadar Administrator") -> tuple[User, bool]:
    """Creates (or promotes) an ADMIN account. The password is hashed with Argon2id; it is never stored or logged in clear text."""
    email = email.strip().lower()
    roles = ensure_roles(db)
    user = db.query(User).filter_by(email=email).first()
    created = False
    if not user:
        user = User(email=email, full_name=full_name, password_hash=hash_password(password), role="ADMIN")
        db.add(user); db.flush(); created = True
    else:
        user.role = "ADMIN"
        user.password_hash = hash_password(password)
    if not db.query(UserRole).filter_by(user_id=user.id, role_id=roles["ADMIN"].id).first():
        db.add(UserRole(user_id=user.id, role_id=roles["ADMIN"].id))
    if not db.query(UserSettings).filter_by(user_id=user.id).first():
        db.add(UserSettings(user_id=user.id))
    db.commit()
    return user, created


def seed_database(db: Session, first_admin_email: str = "", first_admin_password: str = "", first_admin_name: str = "NarxRadar Administrator"):
    ensure_roles(db)
    db.commit()
    # No default credentials exist in code: an admin is created only if BOTH env values are provided
    # (FIRST_ADMIN_EMAIL / FIRST_ADMIN_PASSWORD) and no user with that e-mail exists yet.
    if first_admin_email and first_admin_password and not db.query(User).filter_by(email=first_admin_email.strip().lower()).first():
        create_admin_user(db, first_admin_email, first_admin_password, first_admin_name)
    cats = {}
    for name, slug in [("Smartphones", "smartphones"), ("Laptops", "laptops")]:
        row = db.query(Category).filter_by(slug=slug).first()
        if not row: row = Category(name=name, slug=slug); db.add(row); db.flush()
        cats[slug] = row
    brands = {}
    for name in {x[3] for x in SAMPLE}:
        row = db.query(Brand).filter_by(slug=name.lower()).first()
        if not row: row = Brand(name=name, slug=name.lower()); db.add(row); db.flush()
        brands[name] = row
    urls = {row[4]: row[6] for row in SAMPLE}
    stores = {}
    for name in {x[4] for x in SAMPLE}:
        row = db.query(Store).filter_by(name=name).first()
        if not row: row = Store(name=name, website_url="", integration_status="NOT_CONFIGURED"); db.add(row); db.flush()
        if not row.website_url:
            row.website_url = urls[name]
        stores[name] = row
    db.flush()
    for name, slug, cat, brand, store, price, url in SAMPLE:
        product = db.query(Product).filter_by(slug=slug).first()
        if not product:
            product = Product(name=name, slug=slug, description="MVP katalogidagi namunaviy mahsulot yozuvi. Narxlar demo seed ma’lumotidir.", category_id=cats[cat].id, brand_id=brands[brand].id, specs_json="{}")
            db.add(product); db.flush()
        alternatives = [key for key in sorted(stores) if key != store][:2]
        for rank, store_name in enumerate([store, *alternatives]):
            existing = db.query(Offer).filter_by(product_id=product.id, store_id=stores[store_name].id).first()
            if existing:
                continue
            amount = price + rank * 130000
            offer = Offer(product_id=product.id, store_id=stores[store_name].id, external_url=urls[store_name],
                          price=amount, currency="UZS", availability="UNKNOWN")
            db.add(offer)
            db.flush()
            today = datetime.now(timezone.utc)
            for day in range(30, -1, -1):
                db.add(PriceHistory(offer_id=offer.id, price=amount + (day // 5) * 25000 + ((day // 3) % 3) * 11000,
                                    currency="UZS", recorded_at=today-timedelta(days=day)))
    if db.query(MatchingReview).count() == 0:
        db.add(MatchingReview(source_title="Apple iPhone 15 128 GB Black — import listing", candidate_product_id=db.query(Product.id).filter_by(slug=SAMPLE[0][1]).scalar(), confidence=0.86, status="PENDING"))
    db.commit()
