from app.services.matching import compare_titles
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
import httpx
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.entities import User, Product, Category, Brand, Store, Offer, PriceHistory, Favorite, PriceAlert, Notification, IntegrationRun, MatchingReview, AuditLog, ExchangeRate, SourceProduct, Role, UserRole, UserSettings
from app.schemas.dto import UserCreate, TokenOut, ProductCreate, AlertCreate, AlertOut
from app.core.config import settings
from app.core.security import hash_password, create_access_token, get_current_user, require_admin, normalize_email, revoke_all_sessions
from app.api.auth import router as auth_router, user_out
from app.services.alerts import evaluate_alerts
from app.services.catalog import list_products, product_payload

api = APIRouter(prefix="/api/v1")
api.include_router(auth_router)

@api.post("/auth/register", response_model=TokenOut, status_code=201)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    # Public registration ONLY ever creates USER accounts; the ADMIN role cannot be requested here.
    email = normalize_email(payload.email)
    if db.query(User).filter(User.email == email).first(): raise HTTPException(409, "Email already registered")
    user = User(email=email, full_name=payload.full_name, password_hash=hash_password(payload.password), role="USER")
    db.add(user); db.flush()
    role = db.query(Role).filter_by(code="USER").first()
    if role: db.add(UserRole(user_id=user.id, role_id=role.id))
    db.add(UserSettings(user_id=user.id))
    db.commit(); db.refresh(user)
    return {"access_token": create_access_token(user.email, roles=["USER"]), "user": user_out(db, user)}

@api.get("/categories")
def categories(db: Session = Depends(get_db)):
    return [{"id": x.id, "name": x.name, "slug": x.slug} for x in db.query(Category).order_by(Category.name).all()]

@api.get("/products")
def products(q: str | None = None, category: str | None = None, sort: str = "price_asc", db: Session = Depends(get_db)):
    return list_products(db, q=q, category=category, sort=sort)

@api.get("/products/{product_id}")
def product_detail(product_id: int, db: Session = Depends(get_db)):
    item = db.query(Product).options(joinedload(Product.offers).joinedload(Offer.store), joinedload(Product.category), joinedload(Product.brand)).filter(Product.id == product_id, Product.is_active.is_(True)).first()
    if not item: raise HTTPException(404, "Product not found")
    data = product_payload(item)
    histories = db.query(PriceHistory).join(Offer).filter(Offer.product_id == product_id).order_by(PriceHistory.recorded_at.desc()).limit(180).all()
    daily = {}
    for point in histories:
        key = (point.recorded_at.date(), point.currency)
        if key not in daily or point.price < daily[key].price:
            daily[key] = point
    data["price_history"] = [{"price": float(daily[key].price), "currency": key[1], "recorded_at": key[0].isoformat()}
                             for key in sorted(daily)]
    return data

@api.get("/products/{product_id}/history")
def price_history(product_id: int, db: Session = Depends(get_db)):
    rows = db.query(PriceHistory).join(Offer).filter(Offer.product_id == product_id).order_by(PriceHistory.recorded_at.asc()).limit(365).all()
    return [{"price": float(x.price), "currency": x.currency, "recorded_at": x.recorded_at.isoformat()} for x in rows]

@api.get("/favorites")
def favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Favorite).options(joinedload(Favorite.product).joinedload(Product.offers).joinedload(Offer.store)).join(Favorite.product).filter(Favorite.user_id == user.id, Product.is_active.is_(True)).all()
    return [product_payload(x.product) for x in rows]

@api.post("/favorites/{product_id}")
def add_favorite(product_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not db.query(Product).filter_by(id=product_id, is_active=True).first(): raise HTTPException(404, "Product not found")
    row = db.query(Favorite).filter_by(user_id=user.id, product_id=product_id).first()
    if not row: db.add(Favorite(user_id=user.id, product_id=product_id)); db.commit()
    return {"saved": True}

@api.delete("/favorites/{product_id}")
def remove_favorite(product_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Favorite).filter_by(user_id=user.id, product_id=product_id).delete(); db.commit()
    return {"saved": False}

@api.get("/alerts", response_model=list[AlertOut])
def get_alerts(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(PriceAlert).filter_by(user_id=user.id).order_by(PriceAlert.created_at.desc()).all()

@api.post("/alerts", response_model=AlertOut, status_code=201)
def create_alert(payload: AlertCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not db.query(Product).filter_by(id=payload.product_id, is_active=True).first(): raise HTTPException(404, "Product not found")
    row = PriceAlert(user_id=user.id, product_id=payload.product_id, target_price=payload.target_price, currency=payload.currency.upper())
    db.add(row)
    db.flush()
    evaluate_alerts(db, alert_id=row.id)
    db.commit()
    db.refresh(row)
    return row

@api.delete("/alerts/{alert_id}")
def delete_alert(alert_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = db.query(PriceAlert).filter_by(id=alert_id, user_id=user.id).first()
    if not row: raise HTTPException(404, "Alert not found")
    db.delete(row); db.commit(); return {"deleted": True}

@api.get("/notifications")
def notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Notification).filter_by(user_id=user.id).order_by(Notification.created_at.desc()).limit(100).all()

@api.patch("/notifications/{notification_id}/read")
def read_notification(notification_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = db.query(Notification).filter_by(id=notification_id, user_id=user.id).first()
    if not row: raise HTTPException(404, "Notification not found")
    row.is_read = True; db.commit(); return {"read": True}


@api.get("/currency/rates")
async def currency_rates(db: Session = Depends(get_db)):
    """Read official CBU daily rates. If CBU is temporarily unavailable, return the last stored rate."""
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            response = await client.get("https://cbu.uz/uz/arkhiv-kursov-valyut/json/")
            response.raise_for_status()
            rows = response.json()
        usd = next((x for x in rows if x.get("Ccy") == "USD"), None)
        if usd and usd.get("Rate"):
            rate = float(str(usd["Rate"]).replace(",", "."))
            db.add(ExchangeRate(base_currency="USD", quote_currency="UZS", rate=rate, provider="CBU", rate_date=datetime.now(timezone.utc)))
            db.commit()
            return {"base": "USD", "quote": "UZS", "rate": rate, "provider": "CBU", "source": "live", "date": usd.get("Date")}
    except (httpx.HTTPError, ValueError, TypeError):
        pass
    latest = db.query(ExchangeRate).filter_by(base_currency="USD", quote_currency="UZS", provider="CBU").order_by(ExchangeRate.rate_date.desc()).first()
    if latest:
        return {"base": "USD", "quote": "UZS", "rate": float(latest.rate), "provider": "CBU", "source": "cached", "date": latest.rate_date.isoformat()}
    if settings.demo_exchange_rate and settings.demo_exchange_rate > 0:
        return {"base": "USD", "quote": "UZS", "rate": settings.demo_exchange_rate, "provider": "DEMO",
                "source": "sample", "date": "2026-12-02"}
    raise HTTPException(503, "CBU kursi hozircha mavjud emas")

@api.post("/admin/matching/suggest")
def matching_suggest(title: str = Query(min_length=3, max_length=400), actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    candidates = []
    for product in db.query(Product).filter(Product.is_active.is_(True)).all():
        score, _ = compare_titles(title, product.name)
        candidates.append((score, product))
    candidates.sort(key=lambda x: x[0], reverse=True)
    output = []
    for score, product in candidates[:5]:
        review = MatchingReview(source_title=title, candidate_product_id=product.id, confidence=round(score, 4), status="PENDING")
        db.add(review); db.flush()
        output.append({"review_id": review.id, "product_id": product.id, "product_name": product.name, "confidence": round(score, 4), "decision": "AUTO_CANDIDATE" if score >= .93 else "ADMIN_REVIEW" if score >= .72 else "LOW_CONFIDENCE"})
    db.add(AuditLog(actor_id=actor.id, action="MATCH_SUGGEST", entity_type="source_product", entity_id="", details=title[:500]))
    db.commit()
    return output

# Admin operations
@api.get("/admin/dashboard")
@api.get("/admin/overview")
def admin_overview(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return {"products": db.query(Product).count(), "users": db.query(User).count(), "stores": db.query(Store).count(), "offers": db.query(Offer).count(), "pending_matches": db.query(MatchingReview).filter_by(status="PENDING").count(), "integrations": db.query(IntegrationRun).count()}

@api.get("/admin/products")
def admin_products(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return list_products(db, sort="name")

@api.post("/admin/products", status_code=201)
def admin_create_product(payload: ProductCreate, actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    if db.query(Product).filter_by(slug=payload.slug).first(): raise HTTPException(409, "Slug already exists")
    row = Product(**payload.model_dump()); db.add(row); db.flush(); db.add(AuditLog(actor_id=actor.id, action="CREATE", entity_type="product", entity_id=str(row.id))); db.commit(); db.refresh(row); return product_payload(row)

@api.patch("/admin/products/{product_id}")
def admin_update_product(product_id: int, payload: ProductCreate, actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    row = db.get(Product, product_id)
    if not row: raise HTTPException(404, "Product not found")
    for key, value in payload.model_dump().items(): setattr(row, key, value)
    db.add(AuditLog(actor_id=actor.id, action="UPDATE", entity_type="product", entity_id=str(row.id))); db.commit(); db.refresh(row); return product_payload(row)

@api.delete("/admin/products/{product_id}")
def admin_delete_product(product_id: int, actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    row = db.get(Product, product_id)
    if not row: raise HTTPException(404, "Product not found")
    row.is_active = False; db.add(AuditLog(actor_id=actor.id, action="ARCHIVE", entity_type="product", entity_id=str(row.id))); db.commit(); return {"archived": True}

@api.get("/admin/categories")
def admin_categories(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [{"id": x.id, "name": x.name, "slug": x.slug, "parent_id": x.parent_id} for x in db.query(Category).order_by(Category.name).all()]

@api.get("/admin/brands")
def admin_brands(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [{"id": x.id, "name": x.name, "slug": x.slug} for x in db.query(Brand).order_by(Brand.name).all()]

@api.get("/admin/price-monitoring")
def admin_price_monitoring(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Offer).options(joinedload(Offer.product), joinedload(Offer.store)).order_by(Offer.last_checked_at.desc()).limit(500).all()
    return [{"id": x.id, "product": x.product.name, "store": x.store.name, "price": float(x.price), "currency": x.currency, "availability": x.availability, "last_checked_at": x.last_checked_at} for x in rows]

@api.patch("/admin/offers/{offer_id}/price")
def change_offer_price(offer_id: int, price: int = Query(gt=0, le=999999999999),
                       actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    offer = db.get(Offer, offer_id, with_for_update=True)
    if not offer:
        raise HTTPException(404, "Offer not found")
    if offer.price != price:
        offer.price = price
        offer.last_checked_at = datetime.now(timezone.utc)
        db.add(PriceHistory(offer_id=offer.id, price=price, currency=offer.currency, recorded_at=offer.last_checked_at))
        db.add(AuditLog(actor_id=actor.id, action="UPDATE_PRICE", entity_type="offer", entity_id=str(offer.id)))
        db.flush()
        evaluate_alerts(db, product_id=offer.product_id)
        db.commit()
    return {"id": offer.id, "price": float(offer.price)}

@api.get("/admin/integration-runs")
def admin_integration_runs(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(IntegrationRun).order_by(IntegrationRun.started_at.desc()).limit(200).all()
    return [{"id": x.id, "store_id": x.store_id, "status": x.status, "message": x.message, "started_at": x.started_at, "finished_at": x.finished_at} for x in rows]

@api.get("/admin/notifications")
def admin_notifications(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Notification).order_by(Notification.created_at.desc()).limit(200).all()
    return [{"id": x.id, "user_id": x.user_id, "title": x.title, "body": x.body, "is_read": x.is_read, "created_at": x.created_at} for x in rows]

@api.get("/admin/users")
def admin_users(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [{"id": x.id, "email": x.email, "full_name": x.full_name, "role": x.role, "is_active": x.is_active, "created_at": x.created_at} for x in db.query(User).order_by(User.created_at.desc()).all()]

@api.patch("/admin/users/{user_id}/status")
def admin_user_status(user_id: int, active: bool = Query(...), actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    row = db.get(User, user_id)
    if not row: raise HTTPException(404, "User not found")
    if row.id == actor.id and not active: raise HTTPException(400, "You cannot deactivate your own account")
    row.is_active = active
    if not active: revoke_all_sessions(db, row.id)
    db.add(AuditLog(actor_id=actor.id, action="USER_STATUS", entity_type="user", entity_id=str(user_id))); db.commit(); return {"is_active": row.is_active}

@api.get("/admin/stores")
def admin_stores(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [{"id": x.id, "name": x.name, "website_url": x.website_url, "is_active": x.is_active, "integration_status": x.integration_status} for x in db.query(Store).all()]

@api.post("/admin/integrations/{store_id}/run")
def run_integration(store_id: int, actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    store = db.get(Store, store_id)
    if not store: raise HTTPException(404, "Store not found")
    row = IntegrationRun(store_id=store_id, status="BLOCKED", message="Ruxsat etilgan API/feed credentials sozlanmagan. Connector ishga tushirilmadi.")
    db.add(row); db.add(AuditLog(actor_id=actor.id, action="INTEGRATION_REQUEST", entity_type="store", entity_id=str(store_id))); db.commit(); db.refresh(row)
    return {"id": row.id, "status": row.status, "message": row.message}

@api.get("/admin/matching-reviews")
def matching_reviews(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    products = dict(db.query(Product.id, Product.name).all())
    rows = db.query(MatchingReview).order_by(MatchingReview.created_at.desc()).all()
    return [{"id": x.id, "source_title": x.source_title, "candidate_product_id": x.candidate_product_id,
             "product": products.get(x.candidate_product_id), "reason": compare_titles(x.source_title, products.get(x.candidate_product_id, ""))[1],
             "confidence": float(x.confidence), "status": x.status, "created_at": x.created_at} for x in rows]


@api.patch("/admin/matching-reviews/{review_id}")
def review_match(review_id: int, approved: bool, actor: User = Depends(require_admin), db: Session = Depends(get_db)):
    row = db.get(MatchingReview, review_id)
    if not row: raise HTTPException(404, "Review not found")
    row.status = "APPROVED" if approved else "REJECTED"; row.reviewed_by = actor.id
    db.add(AuditLog(actor_id=actor.id, action="MATCH_REVIEW", entity_type="matching_review", entity_id=str(review_id))); db.commit(); return {"status": row.status}

@api.get("/admin/audit-logs")
def audit_logs(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [{"id": x.id, "actor_id": x.actor_id, "action": x.action, "entity_type": x.entity_type, "entity_id": x.entity_id, "details": x.details, "created_at": x.created_at} for x in db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(250).all()]
