from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.domains.auth.router import router as auth_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API REST asíncrona para el Portal de Reclutamiento e Inteligencia de Candidatos",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configurar middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Montar routers por dominios de negocio (Contextos Acotados)
app.include_router(auth_router, prefix=settings.API_V1_STR)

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
