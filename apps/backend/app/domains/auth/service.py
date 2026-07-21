import uuid
from datetime import datetime
from typing import Dict
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.auth.repository import AuthRepository
from app.domains.auth.schemas import UserProfileCreate, UserProfileUpdate

_IN_MEMORY_PROFILES: Dict[uuid.UUID, UserProfile] = {}

class AuthService:
    def __init__(self, repository: AuthRepository):
        self.repository = repository

    async def get_or_create_profile(self, user_id: uuid.UUID, email: str, full_name: str, role: UserRoleEnum) -> UserProfile:
        """Sincroniza o crea el perfil de usuario tras el login/registro en Supabase con respaldo en memoria"""
        now = datetime.utcnow()
        mem_profile = UserProfile(
            id=user_id,
            email=email,
            full_name=full_name,
            role=role,
            created_at=now,
            updated_at=now
        )
        _IN_MEMORY_PROFILES[user_id] = mem_profile

        try:
            profile = await self.repository.get_by_id(user_id)
            if not profile:
                profile = await self.repository.create_profile(
                    user_id=user_id,
                    email=email,
                    full_name=full_name,
                    role=role
                )
            if profile:
                return profile
        except Exception as e:
            print(f"⚠️ AVISO BD al sincronizar perfil: {e}. Usando perfil en memoria.")

        return mem_profile

    async def update_profile(self, user: UserProfile, update_data: UserProfileUpdate) -> UserProfile:
        """Actualiza la información del perfil del usuario autenticado"""
        for key, value in update_data.model_dump(exclude_unset=True).items():
            if value is not None:
                setattr(user, key, value)
        user.updated_at = datetime.utcnow()
        _IN_MEMORY_PROFILES[user.id] = user

        try:
            return await self.repository.update_profile(user, update_data)
        except Exception as e:
            print(f"⚠️ AVISO BD al actualizar perfil: {e}. Actualizado en memoria.")

        return user
