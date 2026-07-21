import uuid
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.auth.repository import AuthRepository
from app.domains.auth.schemas import UserProfileCreate, UserProfileUpdate

class AuthService:
    def __init__(self, repository: AuthRepository):
        self.repository = repository

    async def get_or_create_profile(self, user_id: uuid.UUID, email: str, full_name: str, role: UserRoleEnum) -> UserProfile:
        """Sincroniza o crea el perfil de usuario tras el login/registro en Supabase"""
        profile = await self.repository.get_by_id(user_id)
        if not profile:
            profile = await self.repository.create_profile(
                user_id=user_id,
                email=email,
                full_name=full_name,
                role=role
            )
        return profile

    async def update_profile(self, user: UserProfile, update_data: UserProfileUpdate) -> UserProfile:
        """Actualiza la información del perfil del usuario autenticado"""
        return await self.repository.update_profile(user, update_data)
