import { useState } from 'react'
import { usePublicVacancies } from '@/services/useVacancies'
import { VacancyCard } from './VacancyCard'
import { VacancyFilterBar } from './VacancyFilterBar'
import { VacancyDetailModal } from './VacancyDetailModal'
import type { Vacancy, EmploymentType } from '@/lib/types'
import { SearchX, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'

export function VacancyListPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [employmentType, setEmploymentType] = useState<EmploymentType | ''>('')
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)

  const { data, isLoading, isError } = usePublicVacancies({
    page,
    size: 6,
    search,
    employmentType: employmentType || undefined,
  })

  const vacancies = data?.items || []
  const totalPages = data?.pages || 0

  const handleResetFilters = () => {
    setSearch('')
    setEmploymentType('')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="cyber-badge mb-3 inline-block">Ofertas de Empleo Disponibles</span>
        <h2 className="text-3xl font-extrabold text-slate-100 mb-2">
          Encuentra tu Próxima <span className="cyber-gradient-text">Oportunidad Tech</span>
        </h2>
        <p className="text-sm text-slate-400">
          Explora vacantes evaluadas con Inteligencia Artificial y matching semántico de competencias.
        </p>
      </div>

      {/* Filter Bar */}
      <VacancyFilterBar
        search={search}
        employmentType={employmentType}
        onSearchChange={(val) => {
          setSearch(val)
          setPage(1)
        }}
        onEmploymentTypeChange={(val) => {
          setEmploymentType(val)
          setPage(1)
        }}
        onReset={handleResetFilters}
      />

      {/* Vacancy Grid */}
      {isLoading ? (
        <div className="glass-panel p-16 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
          <p className="text-sm font-mono text-slate-400">Buscando vacantes disponibles...</p>
        </div>
      ) : isError ? (
        <div className="glass-panel p-8 text-center border-rose-500/30">
          <p className="text-sm text-rose-400">No se pudieron cargar las ofertas de empleo.</p>
        </div>
      ) : vacancies.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <SearchX className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-300 mb-1">No se encontraron vacantes</h3>
          <p className="text-xs text-slate-500 mb-4">Intenta ajustar tus criterios de búsqueda o filtros.</p>
          <button onClick={handleResetFilters} className="cyber-button-primary text-xs py-2 px-4">
            Limpiar Filtros
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vacancies.map((vacancy) => (
              <VacancyCard
                key={vacancy.id}
                vacancy={vacancy}
                onSelect={(v) => setSelectedVacancy(v)}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-6 border-t border-slate-800">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-xl glass-panel disabled:opacity-40 text-slate-300 hover:text-white transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <span className="text-xs font-mono text-slate-400">
                Página <span className="text-cyan-400 font-bold">{page}</span> de {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-xl glass-panel disabled:opacity-40 text-slate-300 hover:text-white transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Vacancy Detail Modal */}
      <VacancyDetailModal
        vacancy={selectedVacancy}
        onClose={() => setSelectedVacancy(null)}
        onApply={(id) => {
          alert(`Postulación enviada para la vacante: ${id}`)
          setSelectedVacancy(null)
        }}
      />
    </div>
  )
}
