from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.session import Base, engine, SessionLocal
from app.db.seed import seed_database
from app.api.routes import api
import app.models.entities  # noqa: F401

@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.assert_production_safe()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try: seed_database(db, settings.first_admin_email, settings.first_admin_password, settings.first_admin_name)
    finally: db.close()
    yield

app = FastAPI(title=settings.app_name, version="1.1.0", description="NarxRadar AI price intelligence API", lifespan=lifespan)
# Explicit origins only (admin origin + configured web origins) because credentials (refresh cookie) are allowed.
app.add_middleware(CORSMiddleware, allow_origins=settings.origins, allow_credentials=True, allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"], allow_headers=["*"])
app.include_router(api)

@app.get("/health")
def health(): return {"status": "ok", "service": "narxradar-api", "environment": settings.environment}
