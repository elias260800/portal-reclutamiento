from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings

# Engine asíncrono con pool_pre_ping=True según especificación de diseño
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    pool_pre_ping=True
)

# Factory de sesiones con expire_on_commit=False para evitar errores de Lazy Loading
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

class Base(DeclarativeBase):
    """Clase base para todos los modelos SQLAlchemy 2.0"""
    pass

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Inyección de dependencia FastAPI para sesiones de BD asíncronas"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
