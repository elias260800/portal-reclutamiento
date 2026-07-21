from __future__ import annotations
import uuid
import math
from typing import Optional, Tuple, Sequence
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.domains.vacancies.models import Vacancy, VacancyStatus, EmploymentType
from app.domains.vacancies.schemas import VacancyCreate, VacancyUpdate

class VacancyRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, vacancy_id: uuid.UUID) -> Optional[Vacancy]:
        """Obtiene una vacante por su UUID cargando la relación del reclutador proactivamente"""
        stmt = (
            select(Vacancy)
            .options(selectinload(Vacancy.recruiter))
            .where(Vacancy.id == vacancy_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create(self, recruiter_id: uuid.UUID, data: VacancyCreate) -> Vacancy:
        """Crea una nueva vacante laboral"""
        vacancy = Vacancy(
            recruiter_id=recruiter_id,
            **data.model_dump()
        )
        self.db.add(vacancy)
        await self.db.commit()
        return await self.get_by_id(vacancy.id)  # type: ignore

    async def update(self, vacancy: Vacancy, data: VacancyUpdate) -> Vacancy:
        """Actualiza una vacante existente"""
        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(vacancy, key, value)
        await self.db.commit()
        return await self.get_by_id(vacancy.id)  # type: ignore

    async def delete(self, vacancy: Vacancy) -> None:
        """Elimina una vacante laboral"""
        await self.db.delete(vacancy)
        await self.db.commit()

    async def list_paginated(
        self,
        page: int = 1,
        size: int = 10,
        search: Optional[str] = None,
        employment_type: Optional[EmploymentType] = None,
        recruiter_id: Optional[uuid.UUID] = None,
        status: Optional[VacancyStatus] = VacancyStatus.PUBLISHED
    ) -> Tuple[Sequence[Vacancy], int]:
        """Lista vacantes con filtros y paginación asíncrona"""
        stmt = select(Vacancy).options(selectinload(Vacancy.recruiter))
        count_stmt = select(func.count(Vacancy.id))

        filters = []
        if status:
            filters.append(Vacancy.status == status)
        if recruiter_id:
            filters.append(Vacancy.recruiter_id == recruiter_id)
        if employment_type:
            filters.append(Vacancy.employment_type == employment_type)
        if search:
            search_pattern = f"%{search}%"
            filters.append(
                or_(
                    Vacancy.title.ilike(search_pattern),
                    Vacancy.description.ilike(search_pattern),
                    Vacancy.location.ilike(search_pattern)
                )
            )

        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        # Contar total de registros
        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar_one()

        # Paginación
        offset = (page - 1) * size
        stmt = stmt.order_by(Vacancy.created_at.desc()).offset(offset).limit(size)
        
        result = await self.db.execute(stmt)
        items = result.scalars().all()

        return items, total
