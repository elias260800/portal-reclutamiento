import { useState } from 'react'
import { Moon, Sun, Cpu, Zap, Bot, Database, LogIn, LogOut, UserCheck, Briefcase, LayoutDashboard, Search } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { AuthModal } from '@/features/auth/AuthModal'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { VacancyListPage } from '@/features/vacancies/VacancyListPage'
import { RecruiterDashboard } from '@/features/vacancies/RecruiterDashboard'

type ActiveTab = 'vacancies' | 'dashboard'

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [activeTab, setActiveTab] = useState<ActiveTab>('vacancies')
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  
  const { isAuthenticated, profile, role, logout } = useAuth()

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
      <header className="max-w-7xl w-full mx-auto glass-panel p-4 px-6 flex items-center justify-between shadow-lg mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white cyber-gradient-text">
              Portal Reclutamiento AI
            </h1>
            <p className="text-xs text-slate-400 font-mono">v1.0.0 • Fase 2: Vacancies & CRUD Active</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden sm:flex items-center gap-2 glass-panel p-1 border-slate-800">
          <button
            onClick={() => setActiveTab('vacancies')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'vacancies'
                ? 'bg-indigo-600/30 border border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-4 h-4" />
            Explorar Vacantes
          </button>

          {role === 'reclutador' && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-cyan-600/30 border border-cyan-500/50 text-cyan-300 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Panel Reclutador
            </button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {isAuthenticated && profile ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-200">{profile.full_name}</div>
                <div className="text-[10px] font-mono text-cyan-400 capitalize flex items-center justify-end gap-1">
                  {role === 'reclutador' ? <Briefcase className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                  {role}
                </div>
              </div>

              <button
                onClick={logout}
                className="p-2.5 rounded-xl glass-panel glass-panel-hover text-rose-400 hover:text-rose-300 transition-all flex items-center gap-1.5 text-xs font-semibold"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="cyber-button-primary flex items-center gap-2 text-xs py-2 px-4"
            >
              <LogIn className="w-4 h-4" />
              Acceder / Registrarse
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl glass-panel glass-panel-hover text-slate-300 hover:text-white transition-all"
            title={`Cambiar a modo ${theme === 'dark' ? 'claro' : 'oscuro'}`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </div>
      </header>

      {/* Main Workspace View */}
      <main className="max-w-7xl w-full mx-auto flex-1">
        {activeTab === 'vacancies' ? (
          <VacancyListPage />
        ) : (
          <AuthGuard allowedRoles={['reclutador']}>
            <RecruiterDashboard />
          </AuthGuard>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto border-t border-slate-800/60 pt-6 mt-12 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© 2026 Portal de Reclutamiento e Inteligencia de Candidatos.</p>
        <div className="flex items-center gap-6 font-mono">
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-cyan-400" /> React + Vite</span>
          <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-indigo-400" /> FastAPI</span>
          <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-violet-400" /> PGVector</span>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  )
}
