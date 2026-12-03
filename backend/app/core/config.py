from pydantic_settings import BaseSettings, SettingsConfigDict

_DEV_SECRET = "development-only-change-me"


class Settings(BaseSettings):
    app_name: str = "NarxRadar AI API"
    environment: str = "development"
    secret_key: str = _DEV_SECRET
    # Fernet key (urlsafe base64, 32 bytes) for TOTP secret encryption. If empty, derived from SECRET_KEY.
    mfa_encryption_key: str = ""
    mfa_issuer: str = "NarxRadar AI"

    access_token_expire_minutes: int = 15
    mfa_temp_token_expire_minutes: int = 5
    refresh_token_expire_days: int = 7

    database_url: str = "sqlite:///./narxradar.db"
    demo_exchange_rate: float | None = None
    redis_url: str = "redis://localhost:6379/0"

    # Origins
    admin_origin: str = "http://localhost:5174"
    cors_origins: str = "http://localhost:5173,http://localhost:5174,http://localhost:8080,http://localhost:8081"

    # Refresh cookie. cookie_secure=None -> Secure everywhere except environment=development.
    cookie_secure: bool | None = None
    refresh_cookie_name: str = "nr_refresh"
    refresh_cookie_path: str = "/api/v1/auth"

    # Rate limiting (per IP, fixed window)
    rate_limit_enabled: bool = True
    rate_limit_attempts: int = 5
    rate_limit_window_seconds: int = 60

    # First administrator: created ONLY from these variables (or `python -m app.cli create-admin`).
    first_admin_email: str = ""
    first_admin_password: str = ""
    first_admin_name: str = "NarxRadar Administrator"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins(self) -> list[str]:
        items = [self.admin_origin] + self.cors_origins.split(",")
        out: list[str] = []
        for item in items:
            item = item.strip().rstrip("/")
            if item and item not in out:
                out.append(item)
        return out

    @property
    def secure_cookies(self) -> bool:
        if self.cookie_secure is not None:
            return self.cookie_secure
        return self.environment.lower() != "development"

    def assert_production_safe(self) -> None:
        if self.environment.lower() == "production" and (
            self.secret_key == _DEV_SECRET or self.secret_key.startswith("change-this") or len(self.secret_key) < 32
        ):
            raise RuntimeError("SECRET_KEY must be a unique random value (>= 32 chars) in production.")


settings = Settings()
