import type { Vacancy } from '@/lib/types'
import { MapPin, DollarSign, Building2, Send, CheckCircle, X } from 'lucide-react'

interface VacancyDetailModalProps {
  vacancy: Vacancy | null
  onClose: () => void
  onApply?: (vacancyId: string) => void
  isApplied?: boolean
}

export function VacancyDetailModal({ vacancy, onClose, onApply, isApplied = false }: VacancyDetailModalProps) {
  if (!vacancy) return null

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Salario a convenir'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()} USD`
    if (min) return `Desde $${min.toLocaleString()} USD`
    return `Hasta $${max!.toLocaleString()} USD`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="glass-panel p-6 md:p-8 max-w-3xl w-full relative shadow-2xl border-indigo-500/30 my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="cyber-badge text-[10px]">
              {vacancy.employment_type.replace('_', ' ').toUpperCase()}
            </span>
            {vacancy.location && (
              <span className="text-xs font-mono text-cyan-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {vacancy.location}
              </span>
            )}
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 mb-2">
            {vacancy.title}
          </h2>

          <div className="flex items-center gap-4 text-xs font-mono text-emerald-400 font-medium">
            <span className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              {formatSalary(vacancy.salary_min, vacancy.salary_max)}
            </span>
            {vacancy.recruiter && (
              <span className="text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                Publicado por: {vacancy.recruiter.full_name}
              </span>
            )}
          </div>
        </div>

        {/* Description & Requirements */}
        <div className="space-y-6 text-sm leading-relaxed text-slate-300">
          <div>
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold mb-2">
              Descripción del Puesto
            </h4>
            <p className="whitespace-pre-line bg-slate-900/40 p-4 rounded-xl border border-slate-800">
              {vacancy.description}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono text-indigo-400 uppercase tracking-wider font-semibold mb-2">
              Requisitos & Habilidades Clave
            </h4>
            <div className="whitespace-pre-line bg-slate-900/40 p-4 rounded-xl border border-slate-800 font-mono text-xs text-indigo-200">
              {vacancy.requirements}
            </div>
          </div>
        </div>

        {/* CTA Apply Button */}
        <div className="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-500">
            Publicado el {new Date(vacancy.created_at).toLocaleDateString()}
          </span>

          {onApply && (
            <button
              disabled={isApplied}
              onClick={() => onApply(vacancy.id)}
              className={`cyber-button-primary px-6 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                isApplied ? 'opacity-60 cursor-not-allowed bg-emerald-600' : ''
              }`}
            >
              {isApplied ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-300" />
                  Postulación Enviada
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Postularme a esta Vacante
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
