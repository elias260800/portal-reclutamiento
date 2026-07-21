import { useState } from 'react'
import { useRecruiterVacancies, useCreateVacancy, useUpdateVacancy, useDeleteVacancy } from '@/services/useVacancies'
import { VacancyCard } from './VacancyCard'
import { VacancyFormModal } from './VacancyFormModal'
import type { Vacancy, VacancyCreateInput, VacancyStatus } from '@/lib/types'
import { Plus, Briefcase, FileText, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

export function RecruiterDashboard() {
  const [statusFilter, setStatusFilter] = useState<VacancyStatus | undefined>(undefined)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null)

  const { data, isLoading, isError } = useRecruiterVacancies(statusFilter)
  const createMutation = useCreateVacancy()
  const updateMutation = useUpdateVacancy()
  const deleteMutation = useDeleteVacancy()

  const handleFormSubmit = async (formData: VacancyCreateInput) => {
    if (editingVacancy) {
      await updateMutation.mutateAsync({ id: editingVacancy.id, data: formData })
    } else {
      await createMutation.mutateAsync(formData)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta oferta laboral?')) {
      await deleteMutation.mutateAsync(id)
    }
  }

  const vacancies = data?.items || []

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 border-cyan-500/30">
        <div>
          <span className="cyber-badge mb-2 inline-block">Panel de Reclutamiento</span>
          <h2 className="text-2xl font-bold text-slate-100">Gestión de Vacantes</h2>
          <p className="text-xs text-slate-400">Crea, edita y administra tus ofertas laborales publicadas</p>
        </div>

        <button
          onClick={() => {
            setEditingVacancy(null)
            setIsFormOpen(true)
          }}
          className="cyber-button-primary flex items-center gap-2 text-xs py-2.5 px-4 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Publicar Nueva Vacante
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => setStatusFilter(undefined)}
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === undefined
              ? 'bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-500/20'
              : 'glass-panel hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Todas tus Ofertas</span>
            <Briefcase className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-100 mt-1">{data?.total || 0}</div>
        </button>

        <button
          onClick={() => setStatusFilter('publicada')}
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'publicada'
              ? 'bg-emerald-600/20 border-emerald-500 shadow-lg shadow-emerald-500/20'
              : 'glass-panel hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Publicadas Activas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-300 mt-1">
            {vacancies.filter((v) => v.status === 'publicada').length}
          </div>
        </button>

        <button
          onClick={() => setStatusFilter('borrador')}
          className={`p-4 rounded-xl border text-left transition-all ${
            statusFilter === 'borrador'
              ? 'bg-amber-600/20 border-amber-500 shadow-lg shadow-amber-500/20'
              : 'glass-panel hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">En Borrador</span>
            <FileText className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-300 mt-1">
            {vacancies.filter((v) => v.status === 'borrador').length}
          </div>
        </button>
      </div>

      {/* Content Grid */}
      {isLoading ? (
        <div className="glass-panel p-12 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
          <p className="text-sm font-mono text-slate-400">Cargando tus vacantes...</p>
        </div>
      ) : isError ? (
        <div className="glass-panel p-8 text-center border-rose-500/30">
          <XCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
          <p className="text-sm text-slate-300">Error al cargar las ofertas de trabajo.</p>
        </div>
      ) : vacancies.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-300 mb-1">No tienes vacantes {statusFilter || ''}</h3>
          <p className="text-xs text-slate-500 mb-4">Comienza publicando tu primera oferta de empleo para recibir candidatos.</p>
          <button
            onClick={() => {
              setEditingVacancy(null)
              setIsFormOpen(true)
            }}
            className="cyber-button-primary text-xs py-2 px-4"
          >
            Publicar Vacante
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vacancies.map((vacancy) => (
            <VacancyCard
              key={vacancy.id}
              vacancy={vacancy}
              isRecruiterView={true}
              onSelect={() => {}}
              onEdit={(v) => {
                setEditingVacancy(v)
                setIsFormOpen(true)
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal Formulario */}
      <VacancyFormModal
        isOpen={isFormOpen}
        vacancyToEdit={editingVacancy}
        onClose={() => {
          setIsFormOpen(false)
          setEditingVacancy(null)
        }}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}
