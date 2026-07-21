# 🚀 Portal de Reclutamiento e Inteligencia de Candidatos (IA & NLP)

Sistema completo de reclutamiento inteligente que automatiza la gestión de vacantes, ingesta de currículums en PDF, extracción de texto mediante NLP y scoring de compatibilidad con ofertas laborales utilizando embeddings vectoriales (PGVector).

---

## ✨ Funcionalidades Existentes en la Aplicación

Actualmente el sistema cuenta con las siguientes funcionalidades implementadas y operativas:

### 🔑 1. Autenticación y Gestión de Usuarios (Supabase Auth & Backend Async)
- **Registro e Inicio de Sesión**: Ingrese mediante correo electrónico y contraseña integrado con Supabase Auth.
- **Gestión de Roles**: Definición de roles de usuario (`candidato` y `reclutador`).
- **Control de Acceso (AuthGuard)**: Protección de rutas y componentes exclusivos para reclutadores o candidatos.
- **Sincronización de Perfil**: Sincronización automática de datos del perfil (`full_name`, `email`, `role`) entre Supabase y la base de datos del backend FastAPI.

### 💼 2. Módulo de Vacantes de Empleo (Fase 2 - CRUD Completo)
#### 🔍 **Catálogo Público de Vacantes (Vista Candidato / General)**
- **Exploración de Vacantes**: Vista en cuadrícula responsiva con paginación de ofertas laborales activas.
- **Filtros Avanzados en Tiempo Real**:
  - Búsqueda por texto (título, descripción o etiquetas tecnológicas).
  - Filtrado por modalidad/tipo de empleo (`Full-time`, `Part-time`, `Contract`, `Freelance`, `Internship`).
  - Reinicio rápido de filtros.
- **Tarjetas de Vacante Informativas**: Muestra tipo de contrato, modalidad (Remoto/Híbrido/Presencial), ubicación, salario mínimo y máximo, etiquetas de tecnologías (tags) y estado.
- **Modal de Detalle**: Visualización completa de descripción, requerimientos y botón de postulación.

#### 📊 **Panel de Control del Reclutador (Dashboard)**
- **Métricas e Indicadores Clave (KPIs)**:
  - Total de vacantes creadas por el reclutador.
  - Cantidad de vacantes activas.
  - Total de postulaciones recibidas.
- **Gestión de Vacantes**: Tabla interactiva con búsqueda interna para administrar ofertas.
- **Creación y Edición de Vacantes**: Formulario modal completo (`VacancyFormModal`) para crear nuevas vacantes o modificar vacantes existentes (título, descripción, tipo de empleo, modalidad, ubicación, rango salarial, tags).
- **Cambio de Estado de Vacante**: Cambio directo de estado (Activa, Pausada, Cerrada).

### ⚡ 3. REST API Backend (FastAPI + SQLAlchemy 2.0 Async + PGVector)
- **Endpoints de Autenticación (`/api/v1/auth`)**: Registro, autenticación y obtención de perfil del usuario logueado.
- **Endpoints CRUD de Vacantes (`/api/v1/vacancies`)**:
  - `GET /api/v1/vacancies/public`: Obtención pública de vacantes con paginación y filtros.
  - `GET /api/v1/vacancies/`: Listado de vacantes para reclutadores.
  - `POST /api/v1/vacancies/`: Creación de vacante.
  - `GET /api/v1/vacancies/{id}`: Detalle de una vacante.
  - `PUT /api/v1/vacancies/{id}`: Edición de vacante.
  - `PATCH /api/v1/vacancies/{id}/status`: Actualización rápida de estado (active, paused, closed).
- **Arquitectura Limpia en Capas**: Estructura modular basada en Contextos Acotados (`Routers` -> `Services` -> `Repositories` -> `Models/Schemas`).
- **Soporte de PGVector**: Infraestructura de base de datos en PostgreSQL con extensión PGVector lista para almacenar y consultar embeddings vectoriales de IA.
- **Documentación Interactiva Swagger & ReDoc**: Accesible en `/docs` y `/redoc`.
- **Endpoint de Health Check**: Endpoint `/health` para monitoreo de disponibilidad del servidor.

### 🎨 4. Interfaz de Usuario y Experiencia de Usuario (UI/UX)
- **Estilo Cyberpunk / Glassmorphism**: Interfaz moderna con efectos de cristal, gradientes cibernéticos y componentes oscuros estilizados con Tailwind CSS v4.
- **Conmutador de Tema (Dark / Light Mode)**: Cambio dinámico de tema visual entre modo oscuro y modo claro con persistencia en el documento.
- **Feedback Visual Animado**: Estados de carga, estados vacíos (empty states), mensajes de error y animaciones fluidas.

---

## 🛠️ Arquitectura del Monorepo

```text
portal-reclutamiento/
├── apps/
│   ├── frontend/         # React + TypeScript + Vite + Tailwind CSS v4 (Despliegue: Vercel)
│   └── backend/          # FastAPI + SQLAlchemy 2.0 Async + PostgreSQL/PGVector (Despliegue: Railway)
├── package.json          # Configuración de workspaces (npm)
└── README.md
```

---

## ⚡ Guía para Levantar el Proyecto Localmente

### Prerrequisitos
- **Node.js**: v18+ 
- **npm**: v9+
- **Python**: 3.9+
- **PostgreSQL / Supabase**: Instancia con extensión `vector` (PGVector) habilitada.

---

### 1. Iniciar Frontend (Vite Dev Server)

Desde la raíz del monorepo:
```bash
npm run dev:frontend
```
O directamente desde `apps/frontend`:
```bash
cd apps/frontend
npm run dev
```
Accede a la interfaz visual en: `http://localhost:5173`

---

### 2. Iniciar Backend (FastAPI Server)

Desde la raíz del monorepo:
```bash
npm run dev:backend
```
O con el entorno virtual desde `apps/backend`:
```bash
cd apps/backend
./.venv/bin/uvicorn app.main:app --reload --port 8000
```
- API REST: `http://localhost:8000`
- Documentación Swagger (Interactive UI): `http://localhost:8000/docs`
- Documentación ReDoc: `http://localhost:8000/redoc`

---

### 3. Variables de Entorno (.env)

Crea un archivo `.env` dentro de `apps/backend/.env`:

```env
PROJECT_NAME="Portal de Reclutamiento e Inteligencia de Candidatos"
DATABASE_URL="postgresql+asyncpg://postgres:tu_password@localhost:5432/portal_reclutamiento"
SUPABASE_URL="https://tu-proyecto.supabase.co"
SUPABASE_ANON_KEY="tu-anon-key"
SUPABASE_JWT_SECRET="tu-jwt-secret"
```

Crea un archivo `.env` dentro de `apps/frontend/.env`:

```env
VITE_SUPABASE_URL="https://tu-proyecto.supabase.co"
VITE_SUPABASE_ANON_KEY="tu-anon-key"
VITE_API_BASE_URL="http://localhost:8000/api/v1"
```

---

## 🧪 Pruebas y Compilación

**Probar compilación de Frontend:**
```bash
npm run build:frontend
```

**Verificar importaciones de Backend:**
```bash
cd apps/backend
./.venv/bin/python -c "from app.main import app; print(app.title)"
```

---

## 📍 Estado del Proyecto
- [x] **Fase 0: Scaffolding e Infraestructura**: Monorepo configurado, diseño Cyberpunk/Glassmorphism en Tailwind CSS v4, FastAPI asíncrono.
- [x] **Fase 1: Autenticación y Perfiles**: Integración de Supabase Auth, sincronización de perfiles y roles (Candidato/Reclutador), AuthGuard.
- [x] **Fase 2: CRUD de Vacantes**: Publicación, edición, filtros en tiempo real, búsqueda y dashboard de reclutador.
- [ ] **Fase 3**: Carga de PDFs (CVs) y extracción de texto de candidatos.
- [ ] **Fase 4**: Motor de scoring con NLP (TF-IDF & Embeddings PGVector).
- [ ] **Fase 5**: Dashboard analítico avanzado, refinamiento UI/UX y despliegue final.
