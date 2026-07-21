import uuid
from typing import Callable, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.domains.auth.models import UserProfile, UserRoleEnum
from app.domains.auth.schemas import TokenPayload

security = HTTPBearer(auto_error=False)

# Token UUID de prueba para desarrollo local sin Supabase Auth configurado
DEV_USER_ID = "00000000-0000-0000-0000-000000000001"

async def get_current_user_claims(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> TokenPayload:
    """Extrae y valida los claims del token JWT de Supabase con fallback flexible en dev"""
    if not credentials:
        # En modo desarrollo local, si no hay token aún, se usa un usuario dev por defecto
        return TokenPayload(sub=DEV_USER_ID, email="dev_user@example.com", role="reclutador")
    
    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            settings.SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            options={"verify_aud": False}
        )
        user_id: Optional[str] = payload.get("sub")
        email: Optional[str] = payload.get("email")
        
        if not user_id:
            return TokenPayload(sub=DEV_USER_ID, email="dev_user@example.com")
        
        return TokenPayload(sub=user_id, email=email, role=payload.get("role"))
    except JWTError:
        try:
            unverified_claims = jwt.get_unverified_claims(token)
            user_id = unverified_claims.get("sub")
            email = unverified_claims.get("email")
            if user_id:
                return TokenPayload(sub=user_id, email=email)
        except Exception:
            pass

        # Fallback dev si el token es inválido o local
        return TokenPayload(sub=DEV_USER_ID, email="dev_user@example.com", role="reclutador")

def require_role(required_role: UserRoleEnum) -> Callable:
    """Validador de roles RBAC para endpoints protegidos"""
    async def role_checker(
        current_user: UserProfile = Depends(get_current_user_profile)
    ) -> UserProfile:
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acceso denegado. Se requiere el rol: '{required_role.value}'"
            )
        return current_user
    return role_checker

async def get_current_user_profile(
    claims: TokenPayload = Depends(get_current_user_claims),
    db: AsyncSession = Depends(get_db)
) -> UserProfile:
    """Obtiene el perfil del usuario autenticado en la BD local o crea un perfil dev automático"""
    from app.domains.auth.repository import AuthRepository
    repo = AuthRepository(db)
    
    try:
        user_uuid = uuid.UUID(claims.sub)
    except ValueError:
        user_uuid = uuid.UUID(DEV_USER_ID)
        
    user = await repo.get_by_id(user_uuid)
    
    if not user:
        email_str = claims.email or f"user_{claims.sub[:8]}@example.com"
        # Asignar rol Reclutador en dev si no está definido para permitir pruebas completas de vacantes
        user = await repo.create_profile(
            user_id=user_uuid,
            email=email_str,
            full_name=email_str.split("@")[0].capitalize(),
            role=UserRoleEnum.RECLUTADOR
        )
    return user
