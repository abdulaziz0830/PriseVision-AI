from fastapi import Request
from sqlalchemy.orm import Session

from app.core.rate_limit import client_ip
from app.models.entities import AuditLog


def audit(db: Session, action: str, *, actor_id: int | None = None, entity_type: str = "auth", entity_id: str = "", details: str = "", request: Request | None = None) -> None:
    """Adds an audit row to the session. The caller commits."""
    if request is not None:
        details = f"{details} | ip={client_ip(request)}".strip(" |")
    db.add(AuditLog(actor_id=actor_id, action=action, entity_type=entity_type, entity_id=entity_id, details=details[:1000]))
