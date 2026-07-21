# 🚀 Portal de Reclutamiento e Inteligencia de Candidatos (IA & NLP)

Sistema completo de reclutamiento inteligente que automatiza la ingesta de currículums en PDF, extrae texto mediante NLP y realiza scoring de compatibilidad con ofertas laborales utilizando embeddings vectoriales (PGVector).

---

## 🛠️ Arquitectura del Monorepo

```text
portal-reclutamiento/
├── apps/
│   ├── frontend/         # React + TypeScript + Vite + Tailwind CSS v4 (Despliegue: Vercel)
│   └── backend/          # FastAPI + SQLAlchemy 2.0 Async + PostgreSQL (Despliegue: Railway)
├── package.json          # Configuración de workspaces (npm)
└── README.md
```

---

## 📜 Comandos de Inicialización Utilizados

### 1. Estructuración del Monorepo
```bash
mkdir -p apps/frontend apps/backend
```

### 2. Frontend (React + TypeScript + Vite + Tailwind CSS v4)
```bash
# Scaffolding de Vite
npx -y create-vite@latest apps/frontend --template react-ts

# Instalación de dependencias core
cd apps/frontend
npm install @tanstack/react-query zustand react-router-dom @supabase/supabase-js lucide-react clsx tailwind-merge framer-motion axios

# Tailwind CSS v4 & dev dependencies
npm install -D tailwindcss @tailwindcss/vite @types/node
```

### 3. Backend (Python + FastAPI + SQLAlchemy 2.0)
```bash
cd apps/backend

# Entorno virtual aislado
python3 -m venv .venv

# Instalación de dependencias
./.venv/bin/pip install --upgrade pip
./.venv/bin/pip install -r requirements.txt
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
- [x] **Paso Inicial / Scaffolding**: Monorepo configurado, diseño futurista en CSS, FastAPI asíncrono con arquitectura en capas.
- [ ] **Fase 1**: Integración de Supabase Auth, sincronización de perfiles y roles (Candidato/Reclutador).
- [ ] **Fase 2**: CRUD de Vacantes y publicación de ofertas.
- [ ] **Fase 3**: Carga de PDFs (CVs) y extracción de texto.
- [ ] **Fase 4**: Motor de scoring con NLP (TF-IDF & Embeddings PGVector).
- [ ] **Fase 5**: Dashboard analítico, refinamiento UI/UX y despliegue.
