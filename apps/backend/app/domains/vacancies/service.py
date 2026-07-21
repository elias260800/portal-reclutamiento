from __future__ import annotations
import uuid
import math
from datetime import datetime
from typing import Optional, Dict
from fastapi import HTTPException, status
from app.domains.vacancies.models import Vacancy, VacancyStatus, EmploymentType
from app.domains.vacancies.repository import VacancyRepository
from app.domains.vacancies.schemas import VacancyCreate, VacancyUpdate, VacancyListResponse, VacancyResponse

# Almacén en memoria de respaldo para cuando la base de datos no esté accesible
_IN_MEMORY_VACANCIES: Dict[uuid.UUID, Vacancy] = {}

class VacancyService:
    def __init__(self, repository: VacancyRepository):
        self.repository = repository

    async def get_vacancy(self, vacancy_id: uuid.UUID) -> Vacancy:
        """Obtiene una vacante por ID desde BD o memoria"""
        try:
            vacancy = await self.repository.get_by_id(vacancy_id)
            if vacancy:
                return vacancy
        except Exception as e:
            print(f"⚠️ AVISO BD get_vacancy: {e}. Usando memoria.")
        
        if vacancy_id in _IN_MEMORY_VACANCIES:
            return _IN_MEMORY_VACANCIES[vacancy_id]

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La vacante solicitada no existe"
        )

    async def create_vacancy(self, recruiter_id: uuid.UUID, data: VacancyCreate) -> Vacancy:
        """Crea una oferta de empleo en BD o en memoria como respaldo"""
        now = datetime.utcnow()
        vacancy_id = uuid.uuid4()
        
        # Objeto vacante creado en memoria
        new_vacancy = Vacancy(
            id=vacancy_id,
            recruiter_id=recruiter_id,
            title=data.title,
            description=data.description,
            requirements=data.requirements,
            location=data.location,
            salary_min=data.salary_min,
            salary_max=data.salary_max,
            employment_type=data.employment_type,
            status=data.status,
            created_at=now,
            updated_at=now
        )
        
        # Siempre registrar en el almacén en memoria
        _IN_MEMORY_VACANCIES[vacancy_id] = new_vacancy

        try:
            db_vacancy = await self.repository.create(recruiter_id, data)
            if db_vacancy:
                return db_vacancy
        except Exception as e:
            print(f"⚠️ AVISO BD create_vacancy: {e}. Guardando vacante en memoria.")

        return new_vacancy

    async def update_vacancy(self, vacancy_id: uuid.UUID, recruiter_id: uuid.UUID, data: VacancyUpdate) -> Vacancy:
        """Actualiza una vacante en BD o memoria"""
        vacancy = await self.get_vacancy(vacancy_id)
        
        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            if value is not None:
                setattr(vacancy, key, value)
        vacancy.updated_at = datetime.utcnow()

        try:
            updated_db = await self.repository.update(vacancy, data)
            if updated_db:
                return updated_db
        except Exception as e:
            print(f"⚠️ AVISO BD update_vacancy: {e}. Actualizado en memoria.")

        _IN_MEMORY_VACANCIES[vacancy_id] = vacancy
        return vacancy

    async def delete_vacancy(self, vacancy_id: uuid.UUID, recruiter_id: uuid.UUID) -> None:
        """Elimina una vacante en BD o memoria"""
        vacancy = await self.get_vacancy(vacancy_id)
        
        if vacancy_id in _IN_MEMORY_VACANCIES:
            del _IN_MEMORY_VACANCIES[vacancy_id]

        try:
            await self.repository.delete(vacancy)
        except Exception as e:
            print(f"⚠️ AVISO BD delete_vacancy: {e}. Eliminado de memoria.")

    async def list_vacancies(
        self,
        page: int = 1,
        size: int = 10,
        search: Optional[str] = None,
        employment_type: Optional[EmploymentType] = None,
        recruiter_id: Optional[uuid.UUID] = None,
        status_filter: Optional[VacancyStatus] = VacancyStatus.PUBLISHED
    ) -> VacancyListResponse:
        """Obtiene lista paginada combinando registros de BD y memoria"""
        items = []
        total = 0

        try:
            items, total = await self.repository.list_paginated(
                page=page,
                size=size,
                search=search,
                employment_type=employment_type,
                recruiter_id=recruiter_id,
                status=status_filter
            )
        except Exception as e:
            print(f"⚠️ AVISO BD list_vacancies: {e}. Usando vacantes en memoria.")

        # Si no hay items de la BD o la BD falló, usar almacén en memoria
        if not items and _IN_MEMORY_VACANCIES:
            mem_list = list(_IN_MEMORY_VACANCIES.values())
            
            # Aplicar filtros en memoria
            if status_filter:
                mem_list = [v for v in mem_list if v.status == status_filter]
            if recruiter_id:
                mem_list = [v for v in mem_list if str(v.recruiter_id) == str(recruiter_id)]
            if employment_type:
                mem_list = [v for v in mem_list if v.employment_type == employment_type]
            if search:
                s = search.lower()
                mem_list = [v for v in mem_list if s in v.title.lower() or s in v.description.lower() or (v.location and s in v.location.lower())]

            total = len(mem_list)
            offset = (page - 1) * size
            items = mem_list[offset:offset + size]

        pages = math.ceil(total / size) if total > 0 else 0
        return VacancyListResponse(
            items=[VacancyResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            size=size,
            pages=pages
        )
