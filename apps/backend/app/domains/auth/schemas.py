from typing import Optional
import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr
from app.domains.auth.models import UserRoleEnum

class UserProfileBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRoleEnum = UserRoleEnum.CANDIDATO
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class UserProfileCreate(UserProfileBase):
    id: Optional[uuid.UUID] = None

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[UserRoleEnum] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class UserProfileResponse(UserProfileBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class TokenPayload(BaseModel):
    sub: str
    email: Optional[str] = None
    role: Optional[str] = None
