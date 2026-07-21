import type { EmploymentType } from '@/lib/types'
import { Search, Filter, X } from 'lucide-react'

interface VacancyFilterBarProps {
  search: string
  employmentType: EmploymentType | ''
  onSearchChange: (value: string) => void
  onEmploymentTypeChange: (value: EmploymentType | '') => void
  onReset: () => void
}

export function VacancyFilterBar({
  search,
  employmentType,
  onSearchChange,
  onEmploymentTypeChange,
  onReset,
}: VacancyFilterBarProps) {
  const hasActiveFilters = search !== '' || employmentType !== ''

  return (
    <div className="glass-panel p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between border-slate-800">
      {/* Search Input */}
      <div className="relative w-full md:max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por título, palabra clave o ubicación..."
          className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
        />
      </div>

      {/* Filters Dropdown & Reset */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-400 shrink-0" />
          <select
            value={employmentType}
            onChange={(e) => onEmploymentTypeChange(e.target.value as EmploymentType | '')}
            className="bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-all cursor-pointer"
          >
            <option value="">Todas las jornadas</option>
            <option value="tiempo_completo">Tiempo Completo</option>
            <option value="medio_tiempo">Medio Tiempo</option>
            <option value="contrato">Por Contrato</option>
            <option value="remoto">Remoto 100%</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="p-2.5 rounded-xl glass-panel text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-all flex items-center gap-1 text-xs"
            title="Limpiar Filtros"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
        )}
      </div>
    </div>
  )
}
