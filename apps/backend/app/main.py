from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.database import engine, Base
from app.domains.auth.router import router as auth_router
from app.domains.vacancies.router import router as vacancies_router

# Importar todos los modelos para registration en Base.metadata
import app.domains.auth.models  # noqa
import app.domains.vacancies.models  # noqa

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Intentar auto-crear tablas al iniciar si la BD está accesible
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        print(f"⚠️ AVISO BD: No se pudo conectar a la BD en el arranque ({e}). Las peticiones manejarán la reconexión.")
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API REST asíncrona para el Portal de Reclutamiento e Inteligencia de Candidatos",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configurar middleware CORS (permitir todos los orígenes en dev)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Manejador global de excepciones para evitar bloqueos CORS en errores 500
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": f"Error interno en el servidor: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": "*"}
    )

# Montar routers por dominios de negocio (Contextos Acotados)
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(vacancies_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
async def health_check():
    """Endpoint de verificación de estado del servidor"""
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "version": "1.0.0"
    }

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Bienvenido al Portal de Reclutamiento API",
        "docs": "/docs"
    }
