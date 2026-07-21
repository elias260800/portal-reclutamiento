from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user_profile, get_current_user_claims
from app.domains.auth.models import UserProfile
from app.domains.auth.repository import AuthRepository
from app.domains.auth.schemas import UserProfileResponse, UserProfileUpdate, UserProfileCreate, TokenPayload
from app.domains.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["Autenticación y Perfil"])

def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    repository = AuthRepository(db)
    return AuthService(repository)

@router.get("/me", response_model=UserProfileResponse)
async def get_my_profile(
    current_user: UserProfile = Depends(get_current_user_profile)
):
    """Obtiene el perfil completo del usuario autenticado"""
    return current_user

@router.patch("/me", response_model=UserProfileResponse)
async def update_my_profile(
    update_data: UserProfileUpdate,
    current_user: UserProfile = Depends(get_current_user_profile),
    service: AuthService = Depends(get_auth_service)
):
    """Actualiza datos del perfil del usuario autenticado (nombre, teléfono, avatar, rol)"""
    return await service.update_profile(current_user, update_data)

@router.post("/sync", response_model=UserProfileResponse, status_code=status.HTTP_201_CREATED)
async def sync_profile(
    payload: UserProfileCreate,
    claims: TokenPayload = Depends(get_current_user_claims),
    service: AuthService = Depends(get_auth_service)
):
    """Sincroniza el perfil inicial con el rol seleccionado al registrarse en Supabase"""
    user_id = payload.id or claims.sub
    import uuid
    return await service.get_or_create_profile(
        user_id=uuid.UUID(str(user_id)),
        email=payload.email,
        full_name=payload.full_name,
        role=payload.role
    )
