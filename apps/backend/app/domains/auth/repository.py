from typing import Optional
import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.auth.schemas import UserProfileUpdate

class AuthRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, user_id: uuid.UUID) -> Optional[UserProfile]:
        """Obtiene un perfil de usuario por su UUID"""
        stmt = select(UserProfile).where(UserProfile.id == user_id)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str) -> Optional[UserProfile]:
        """Obtiene un perfil de usuario por su email"""
        stmt = select(UserProfile).where(UserProfile.email == email)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create_profile(
        self,
        user_id: uuid.UUID,
        email: str,
        full_name: str,
        role: UserRoleEnum = UserRoleEnum.CANDIDATO,
        phone: Optional[str] = None,
        avatar_url: Optional[str] = None
    ) -> UserProfile:
        """Crea un nuevo perfil de usuario"""
        user = UserProfile(
            id=user_id,
            email=email,
            full_name=full_name,
            role=role,
            phone=phone,
            avatar_url=avatar_url
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user

    async def update_profile(self, user: UserProfile, update_data: UserProfileUpdate) -> UserProfile:
        """Actualiza un perfil de usuario existente"""
        data = update_data.model_dump(exclude_unset=True)
        for key, value in data.items():
            setattr(user, key, value)
        
        await self.db.commit()
        await self.db.refresh(user)
        return user
