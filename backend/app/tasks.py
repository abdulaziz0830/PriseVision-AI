from app.celery_app import celery
from app.db.session import SessionLocal
from app.services.alerts import evaluate_alerts

@celery.task(name="narxradar.health_check")
def health_check():
    return {"status": "ready", "note": "Marketplace connectors remain disabled until authorized API/feed credentials are configured."}

@celery.task(name="narxradar.evaluate_price_alerts")
def evaluate_price_alerts():
    """Evaluate active UZS alerts against current offers and create one notification per crossing."""
    db = SessionLocal()
    try:
        result = evaluate_alerts(db)
        db.commit()
        return result
    finally:
        db.close()
