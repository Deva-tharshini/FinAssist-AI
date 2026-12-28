
from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional


class ClientCreate(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    preferred_language: str = "English"


class ClientResponse(BaseModel):
    id: int
    full_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    preferred_language: str

    model_config = ConfigDict(from_attributes=True)

class ClientUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    preferred_language: Optional[str] = None