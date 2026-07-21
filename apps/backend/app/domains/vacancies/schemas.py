from __future__ import annotations
import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field
from app.domains.vacancies.models import EmploymentType, VacancyStatus
from app.domains.auth.schemas import UserProfileResponse

class VacancyBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    description: str = Field(..., min_length=10)
    requirements: str = Field(..., min_length=5)
    location: Optional[str] = "Remoto"
    salary_min: Optional[int] = Field(None, ge=0)
    salary_max: Optional[int] = Field(None, ge=0)
    employment_type: EmploymentType = EmploymentType.FULL_TIME
    status: VacancyStatus = VacancyStatus.PUBLISHED

class VacancyCreate(VacancyBase):
    pass

class VacancyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    location: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    employment_type: Optional[EmploymentType] = None
    status: Optional[VacancyStatus] = None

class VacancyResponse(VacancyBase):
    id: uuid.UUID
    recruiter_id: uuid.UUID
    recruiter: Optional[UserProfileResponse] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class VacancyListResponse(BaseModel):
    items: List[VacancyResponse]
    total: int
    page: int
    size: int
    pages: int
