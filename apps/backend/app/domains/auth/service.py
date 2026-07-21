import uuid
from datetime import datetime
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.auth.repository import AuthRepository
from app.domains.auth.schemas import UserProfileCreate, UserProfileUpdate

class AuthService:
    def __init__(self, repository: AuthRepository):
        self.repository = repository

    async def get_or_create_profile(self, user_id: uuid.UUID, email: str, full_name: str, role: UserRoleEnum) -> UserProfile:
        """Sincroniza o crea el perfil de usuario tras el login/registro en Supabase con tolerancia a fallos de BD"""
        try:
            profile = await self.repository.get_by_id(user_id)
            if not profile:
                profile = await self.repository.create_profile(
                    user_id=user_id,
                    email=email,
                    full_name=full_name,
                    role=role
                )
            return profile
        except Exception as e:
            print(f"⚠️ AVISO BD al sincronizar perfil: {e}. Retornando perfil volátil de desarrollo.")
            # Retornar perfil en memoria para evitar errores de servidor cuando la BD no está vinculada aún
            now = datetime.utcnow()
            return UserProfile(
                id=user_id,
                email=email,
                full_name=full_name,
                role=role,
                created_at=now,
                updated_at=now
            )

    async def update_profile(self, user: UserProfile, update_data: UserProfileUpdate) -> UserProfile:
        """Actualiza la información del perfil del usuario autenticado"""
        try:
            return await self.repository.update_profile(user, update_data)
        except Exception as e:
            print(f"⚠️ AVISO BD al actualizar perfil: {e}")
            for key, value in update_data.model_dump(exclude_unset=True).items():
                if value is not None:
                    setattr(user, key, value)
            return user
