from celery import Celery
from app.core.config import settings
celery = Celery("narxradar", broker=settings.redis_url, backend=settings.redis_url, include=["app.tasks"])
celery.conf.update(task_serializer="json", accept_content=["json"], result_serializer="json", timezone="Asia/Tashkent", enable_utc=True)
from celery.schedules import crontab
celery.conf.beat_schedule = {
    "evaluate-price-alerts-every-10-minutes": {
        "task": "narxradar.evaluate_price_alerts",
        "schedule": crontab(minute="*/10"),
    },
}
