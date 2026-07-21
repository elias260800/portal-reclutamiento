import { useState } from 'react'
import { Sparkles, Moon, Sun, Cpu, ShieldCheck, Zap, Bot, Database } from 'lucide-react'

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    if (nextTheme === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
  }

  return (
    <div className="min-h-screen bg-cyber-grid flex flex-col justify-between p-4 md:p-8 transition-colors duration-300">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto glass-panel p-4 px-6 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white cyber-gradient-text">
              Portal Reclutamiento AI
            </h1>
            <p className="text-xs text-slate-400 font-mono">v1.0.0-phase0 • Scaffolding Active</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="cyber-badge flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            System Ready
          </span>
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl glass-panel glass-panel-hover text-slate-300 hover:text-white transition-all"
            title={`Cambiar a modo ${theme === 'dark' ? 'claro' : 'oscuro'}`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* Main Content Hero */}
      <main className="max-w-7xl w-full mx-auto my-12 flex-1 flex flex-col justify-center items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border-indigo-500/30 text-indigo-300 text-sm mb-6 animate-bounce">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Inteligencia de Candidatos & Scoring Semántico
        </div>

        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight mb-6">
          Evaluación de Talento Potenciada por <span className="cyber-gradient-text">Vectores & NLP</span>
        </h2>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Plataforma de reclutamiento automatizado. Ingesta de PDFs, parsing de CVs, embeddings semánticos en PGVector y clasificación inteligente de candidatos.
        </p>

        {/* Feature Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl text-left">
          <div className="glass-panel p-6 glass-panel-hover flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">FastAPI Async Engine</h3>
              <p className="text-sm text-slate-400">
                Backend modular en Python con SQLAlchemy 2.0 async, Pydantic v2 y arquitectura por contextos acotados.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-mono text-cyan-400 border-t border-slate-800 pt-3">
              <span>Port: 8000</span>
              <span className="text-emerald-400 font-semibold">Configured</span>
            </div>
          </div>

          <div className="glass-panel p-6 glass-panel-hover flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">Supabase Auth & RBAC</h3>
              <p className="text-sm text-slate-400">
                Gestión de sesiones JWT y control de acceso basado en roles para Candidatos y Reclutadores.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-mono text-indigo-400 border-t border-slate-800 pt-3">
              <span>Security</span>
              <span className="text-emerald-400 font-semibold">Configured</span>
            </div>
          </div>

          <div className="glass-panel p-6 glass-panel-hover flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">PGVector & Embeddings</h3>
              <p className="text-sm text-slate-400">
                Búsqueda vectorial en PostgreSQL, matching con sentence-transformers y scoring semántico.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-mono text-violet-400 border-t border-slate-800 pt-3">
              <span>Vector DB</span>
              <span className="text-amber-400 font-semibold">Pending Phase 4</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto border-t border-slate-800/60 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© 2026 Portal de Reclutamiento e Inteligencia de Candidatos.</p>
        <div className="flex items-center gap-6 font-mono">
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-cyan-400" /> React + Vite</span>
          <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-indigo-400" /> FastAPI</span>
          <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-violet-400" /> PGVector</span>
        </div>
      </footer>
    </div>
  )
}
