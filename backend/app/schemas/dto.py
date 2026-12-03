from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class UserCreate(BaseModel):
    email: str = Field(pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    full_name: str = Field(min_length=2, max_length=160)
    password: str = Field(min_length=8, max_length=128)

class LoginInput(BaseModel):
    email: str = Field(pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    password: str

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    full_name: str
    role: str
    roles: list[str] = []

class MfaSetupInput(BaseModel):
    temp_token: str = Field(min_length=10)

class MfaVerifyInput(BaseModel):
    temp_token: str = Field(min_length=10)
    code: str = Field(min_length=4, max_length=32)

class SessionRevokeInput(BaseModel):
    session_id: int

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=240)
    slug: str = Field(min_length=2, max_length=260)
    description: str = ""
    category_id: int | None = None
    brand_id: int | None = None
    image_url: str = ""
    specs_json: str = "{}"

class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    slug: str
    description: str
    image_url: str
    is_active: bool

from typing import Literal

class AlertCreate(BaseModel):
    product_id: int
    target_price: float = Field(gt=0, le=999999999999, allow_inf_nan=False)
    currency: Literal["UZS"] = "UZS"

class AlertOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    target_price: float
    currency: str
    is_active: bool
    created_at: datetime

class OfferOut(BaseModel):
    id: int
    store: str
    price: float
    currency: str
    external_url: str
    availability: str
    last_checked_at: datetime
