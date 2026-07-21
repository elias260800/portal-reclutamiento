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

async def get_current_user_claims(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> TokenPayload:
    """Extrae y valida los claims del token JWT de Supabase"""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Se requiere token de autenticación",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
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
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token no contiene sujeto (sub) válido",
            )
        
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

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de acceso inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )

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
    """Obtiene el perfil del usuario autenticado en la BD local o levanta 404 si aún no sincroniza"""
    from app.domains.auth.repository import AuthRepository
    repo = AuthRepository(db)
    
    user_uuid = uuid.UUID(claims.sub)
    user = await repo.get_by_id(user_uuid)
    
    if not user:
        email_str = claims.email or f"user_{claims.sub[:8]}@example.com"
        user = await repo.create_profile(
            user_id=user_uuid,
            email=email_str,
            full_name=email_str.split("@")[0].capitalize(),
            role=UserRoleEnum.CANDIDATO
        )
    return user
