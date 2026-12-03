"""Serve the two prebuilt web applications and API on one origin."""
from pathlib import Path

from starlette.exceptions import HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.main import app
from app.uzum_demo import router as uzum_router

app.include_router(uzum_router)

WEB = Path(__file__).resolve().parents[2] / "frontend"


class ReactApp(StaticFiles):
    async def get_response(self, path, scope):
        try:
            return await super().get_response(path, scope)
        except HTTPException as error:
            if error.status_code != 404 or Path(path).suffix or path.startswith("api/"):
                raise
            return FileResponse(Path(self.directory) / "index.html")


app.mount("/admin", ReactApp(directory=WEB / "admin-web" / "dist", html=True))
app.mount("/", ReactApp(directory=WEB / "public-web" / "dist", html=True))
