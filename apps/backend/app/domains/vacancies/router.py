from __future__ import annotations
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user_profile, require_role
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.vacancies.models import EmploymentType, VacancyStatus
from app.domains.vacancies.repository import VacancyRepository
from app.domains.vacancies.schemas import VacancyCreate, VacancyUpdate, VacancyResponse, VacancyListResponse
from app.domains.vacancies.service import VacancyService

router = APIRouter(prefix="/vacancies", tags=["Ofertas Laborales"])

def get_vacancy_service(db: AsyncSession = Depends(get_db)) -> VacancyService:
    repository = VacancyRepository(db)
    return VacancyService(repository)

@router.get("", response_model=VacancyListResponse)
async def list_public_vacancies(
    page: int = Query(1, ge=1, description="Número de página"),
    size: int = Query(10, ge=1, le=50, description="Elementos por página"),
    search: Optional[str] = Query(None, description="Búsqueda por título, ubicación o descripción"),
    employment_type: Optional[EmploymentType] = Query(None, description="Tipo de jornada laboral"),
    service: VacancyService = Depends(get_vacancy_service)
):
    """Listado público de ofertas de empleo publicadas con paginación y filtros"""
    return await service.list_vacancies(
        page=page,
        size=size,
        search=search,
        employment_type=employment_type,
        status_filter=VacancyStatus.PUBLISHED
    )

@router.get("/recruiter/me", response_model=VacancyListResponse)
async def list_recruiter_vacancies(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    status_filter: Optional[VacancyStatus] = Query(None, description="Filtrar por estado (borrador, publicada, cerrada)"),
    current_user: UserProfile = Depends(require_role(UserRoleEnum.RECLUTADOR)),
    service: VacancyService = Depends(get_vacancy_service)
):
    """Listado exclusivo para reclutadores con todas sus ofertas creadas"""
    return await service.list_vacancies(
        page=page,
        size=size,
        recruiter_id=current_user.id,
        status_filter=status_filter
    )

@router.get("/{vacancy_id}", response_model=VacancyResponse)
async def get_vacancy_detail(
    vacancy_id: uuid.UUID,
    service: VacancyService = Depends(get_vacancy_service)
):
    """Obtiene el detalle completo de una vacante"""
    return await service.get_vacancy(vacancy_id)

@router.post("", response_model=VacancyResponse, status_code=status.HTTP_201_CREATED)
async def create_vacancy(
    data: VacancyCreate,
    current_user: UserProfile = Depends(require_role(UserRoleEnum.RECLUTADOR)),
    service: VacancyService = Depends(get_vacancy_service)
):
    """Crea una nueva vacante laboral (requiere rol Reclutador)"""
    return await service.create_vacancy(current_user.id, data)

@router.patch("/{vacancy_id}", response_model=VacancyResponse)
async def update_vacancy(
    vacancy_id: uuid.UUID,
    data: VacancyUpdate,
    current_user: UserProfile = Depends(require_role(UserRoleEnum.RECLUTADOR)),
    service: VacancyService = Depends(get_vacancy_service)
):
    """Actualiza una oferta laboral (requiere ser el reclutador propietario)"""
    return await service.update_vacancy(vacancy_id, current_user.id, data)

@router.delete("/{vacancy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_vacancy(
    vacancy_id: uuid.UUID,
    current_user: UserProfile = Depends(require_role(UserRoleEnum.RECLUTADOR)),
    service: VacancyService = Depends(get_vacancy_service)
):
    """Elimina una oferta laboral (requiere ser el reclutador propietario)"""
    await service.delete_vacancy(vacancy_id, current_user.id)
