import type { Vacancy } from '@/lib/types'
import { MapPin, DollarSign, Clock, ChevronRight, Edit3, Trash2 } from 'lucide-react'

interface VacancyCardProps {
  vacancy: Vacancy
  isRecruiterView?: boolean
  onSelect: (vacancy: Vacancy) => void
  onEdit?: (vacancy: Vacancy) => void
  onDelete?: (id: string) => void
}

const employmentLabels: Record<string, string> = {
  tiempo_completo: 'Tiempo Completo',
  medio_tiempo: 'Medio Tiempo',
  contrato: 'Por Contrato',
  remoto: 'Remoto 100%',
}

const statusBadges: Record<string, { label: string; style: string }> = {
  borrador: { label: 'Borrador', style: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  publicada: { label: 'Publicada', style: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  cerrada: { label: 'Cerrada', style: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
}

export function VacancyCard({ vacancy, isRecruiterView = false, onSelect, onEdit, onDelete }: VacancyCardProps) {
  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Salario a convenir'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()} USD`
    if (min) return `Desde $${min.toLocaleString()} USD`
    return `Hasta $${max!.toLocaleString()} USD`
  }

  return (
    <div className="glass-panel p-6 glass-panel-hover flex flex-col justify-between group relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />

      <div>
        {/* Card Header Tags */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="cyber-badge flex items-center gap-1 text-[10px]">
              <Clock className="w-3 h-3" />
              {employmentLabels[vacancy.employment_type] || vacancy.employment_type}
            </span>
            {vacancy.location && (
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-cyan-400" />
                {vacancy.location}
              </span>
            )}
          </div>

          {isRecruiterView && (
            <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${statusBadges[vacancy.status]?.style}`}>
              {statusBadges[vacancy.status]?.label || vacancy.status}
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-cyan-300 transition-colors line-clamp-1">
          {vacancy.title}
        </h3>

        <p className="text-sm text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {vacancy.description}
        </p>
      </div>

      {/* Footer Info & Actions */}
      <div className="border-t border-slate-800/80 pt-4 mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 font-medium">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          {formatSalary(vacancy.salary_min, vacancy.salary_max)}
        </div>

        <div className="flex items-center gap-2">
          {isRecruiterView ? (
            <>
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onEdit(vacancy)
                  }}
                  className="p-2 rounded-lg glass-panel hover:bg-indigo-500/20 text-slate-300 hover:text-indigo-300 transition-all"
                  title="Editar Vacante"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(vacancy.id)
                  }}
                  className="p-2 rounded-lg glass-panel hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-all"
                  title="Eliminar Vacante"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          ) : (
            <button
              onClick={() => onSelect(vacancy)}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 group-hover:translate-x-1 transition-all"
            >
              Ver Detalle
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
