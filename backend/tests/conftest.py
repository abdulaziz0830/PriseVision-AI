import os
import tempfile

# Must be set BEFORE the app (and settings) is imported.
_db = os.path.join(tempfile.mkdtemp(prefix="narxradar-test-"), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db}"
os.environ["ENVIRONMENT"] = "development"
os.environ["SECRET_KEY"] = "test-secret-key-test-secret-key-0123456789"
os.environ["FIRST_ADMIN_EMAIL"] = "Admin@NarxRadar.uz"  # normalised to lower-case on creation
os.environ["FIRST_ADMIN_PASSWORD"] = "Test-Admin-Pass-2026!"
os.environ["RATE_LIMIT_ENABLED"] = "false"
os.environ["REDIS_URL"] = "redis://127.0.0.1:1/0"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.core.rate_limit import reset_rate_limits  # noqa: E402

ADMIN_EMAIL = "admin@narxradar.uz"
ADMIN_PASSWORD = "Test-Admin-Pass-2026!"


@pytest.fixture()
def client():
    reset_rate_limits()
    with TestClient(app) as c:
        yield c
