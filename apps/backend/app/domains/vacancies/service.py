from __future__ import annotations
import uuid
import math
from typing import Optional
from fastapi import HTTPException, status
from app.domains.vacancies.models import Vacancy, VacancyStatus, EmploymentType
from app.domains.vacancies.repository import VacancyRepository
from app.domains.vacancies.schemas import VacancyCreate, VacancyUpdate, VacancyListResponse, VacancyResponse

class VacancyService:
    def __init__(self, repository: VacancyRepository):
        self.repository = repository

    async def get_vacancy(self, vacancy_id: uuid.UUID) -> Vacancy:
        """Obtiene una vacante por ID o lanza 404"""
        vacancy = await self.repository.get_by_id(vacancy_id)
        if not vacancy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="La vacante solicitada no existe"
            )
        return vacancy

    async def create_vacancy(self, recruiter_id: uuid.UUID, data: VacancyCreate) -> Vacancy:
        """Crea una oferta de empleo para el reclutador autenticado"""
        return await self.repository.create(recruiter_id, data)

    async def update_vacancy(self, vacancy_id: uuid.UUID, recruiter_id: uuid.UUID, data: VacancyUpdate) -> Vacancy:
        """Actualiza una vacante verificando la autoría del reclutador"""
        vacancy = await self.get_vacancy(vacancy_id)
        if vacancy.recruiter_id != recruiter_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para modificar esta oferta laboral"
            )
        return await self.repository.update(vacancy, data)

    async def delete_vacancy(self, vacancy_id: uuid.UUID, recruiter_id: uuid.UUID) -> None:
        """Elimina una vacante verificando autoría del reclutador"""
        vacancy = await self.get_vacancy(vacancy_id)
        if vacancy.recruiter_id != recruiter_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para eliminar esta oferta laboral"
            )
        await self.repository.delete(vacancy)

    async def list_vacancies(
        self,
        page: int = 1,
        size: int = 10,
        search: Optional[str] = None,
        employment_type: Optional[EmploymentType] = None,
        recruiter_id: Optional[uuid.UUID] = None,
        status_filter: Optional[VacancyStatus] = VacancyStatus.PUBLISHED
    ) -> VacancyListResponse:
        """Obtiene lista paginada de vacantes estructurada para DTO de respuesta con manejo seguro de BD"""
        try:
            items, total = await self.repository.list_paginated(
                page=page,
                size=size,
                search=search,
                employment_type=employment_type,
                recruiter_id=recruiter_id,
                status=status_filter
            )
            pages = math.ceil(total / size) if total > 0 else 0
            return VacancyListResponse(
                items=[VacancyResponse.model_validate(item) for item in items],
                total=total,
                page=page,
                size=size,
                pages=pages
            )
        except Exception as e:
            # Si la BD no está configurada o no hay tablas creadas aún, retornar lista vacía limpia
            print(f"⚠️ AVISO BD al listar vacantes: {e}")
            return VacancyListResponse(
                items=[],
                total=0,
                page=page,
                size=size,
                pages=0
            )
