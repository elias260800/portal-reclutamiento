import type { ReactNode } from 'react'
import { useAuth } from './useAuth'
import type { UserRole } from '@/lib/types'
import { ShieldAlert, Loader2 } from 'lucide-react'

interface AuthGuardProps {
  children: ReactNode
  allowedRoles?: UserRole[]
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { isAuthenticated, role, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cyber-grid flex items-center justify-center p-4">
        <div className="glass-panel p-8 flex flex-col items-center gap-4 text-center">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-sm font-mono text-slate-400">Verificando seguridad de sesión...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cyber-grid flex items-center justify-center p-4">
        <div className="glass-panel p-8 max-w-md w-full text-center border-rose-500/30">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2">Acceso Restringido</h2>
          <p className="text-sm text-slate-400 mb-6">
            Debes iniciar sesión para acceder a esta área de la plataforma.
          </p>
        </div>
      </div>
    )
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="min-h-screen bg-cyber-grid flex items-center justify-center p-4">
        <div className="glass-panel p-8 max-w-md w-full text-center border-amber-500/30">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2">Permisos Insuficientes</h2>
          <p className="text-sm text-slate-400 mb-4">
            Esta sección requiere rol <span className="font-mono text-amber-300 font-semibold">{allowedRoles.join(' o ')}</span>.
          </p>
          <span className="cyber-badge">Tu rol actual: {role}</span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
