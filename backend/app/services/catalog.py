from sqlalchemy.orm import Session, joinedload
from app.models.entities import Product, Offer, Store, PriceHistory

def product_payload(product: Product) -> dict:
    offers = []
    for offer in sorted(product.offers, key=lambda x: float(x.price)):
        offers.append({"id": offer.id, "store": offer.store.name if offer.store else "Do‘kon", "price": float(offer.price), "currency": offer.currency, "external_url": offer.external_url, "availability": offer.availability, "last_checked_at": offer.last_checked_at.isoformat()})
    prices = [x["price"] for x in offers]
    return {"id": product.id, "name": product.name, "slug": product.slug, "description": product.description, "image_url": product.image_url, "is_active": product.is_active, "category": product.category.name if product.category else None, "brand": product.brand.name if product.brand else None, "specs": product.specs_json, "offers": offers, "best_price": min(prices) if prices else None, "offer_count": len(offers)}

def list_products(db: Session, q: str | None = None, category: str | None = None, sort: str = "price_asc"):
    query = db.query(Product).options(joinedload(Product.offers).joinedload(Offer.store), joinedload(Product.category), joinedload(Product.brand)).filter(Product.is_active.is_(True))
    if q:
        query = query.filter(Product.name.ilike(f"%{q.strip()}%"))
    if category:
        query = query.join(Product.category).filter_by(slug=category)
    products = query.all()
    data = [product_payload(x) for x in products]
    if sort == "name": data.sort(key=lambda x: x["name"].lower())
    elif sort == "price_desc": data.sort(key=lambda x: x["best_price"] if x["best_price"] is not None else -1, reverse=True)
    else: data.sort(key=lambda x: x["best_price"] if x["best_price"] is not None else float("inf"))
    return data
