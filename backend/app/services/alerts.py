from sqlalchemy.orm import Session
from app.models.entities import Notification, Offer, PriceAlert, PriceAlertEvent, Product


def evaluate_alerts(db: Session, *, product_id: int | None = None, alert_id: int | None = None) -> dict:
    """Deliver each target alert once. The caller commits price, alert and notification together."""
    query = db.query(PriceAlert).join(Product).filter(PriceAlert.is_active.is_(True), Product.is_active.is_(True))
    if product_id is not None:
        query = query.filter(PriceAlert.product_id == product_id)
    if alert_id is not None:
        query = query.filter(PriceAlert.id == alert_id)
    alerts = query.all()
    triggered = 0
    for alert in alerts:
        cheapest = (db.query(Offer).filter_by(product_id=alert.product_id, currency=alert.currency)
                    .order_by(Offer.price).first())
        if not cheapest or cheapest.price > alert.target_price:
            continue
        claimed = db.query(PriceAlert).filter_by(id=alert.id, is_active=True).update({"is_active": False})
        if not claimed:
            continue
        message = Notification(user_id=alert.user_id, title="Narx maqsadingizga yetdi",
                               body=f"{alert.product.name} · {cheapest.store.name} · {cheapest.price:,.0f} {cheapest.currency}")
        db.add(message)
        db.flush()
        db.add(PriceAlertEvent(alert_id=alert.id, observed_price=cheapest.price, notification_id=message.id))
        triggered += 1
    return {"checked": len(alerts), "triggered": triggered}
