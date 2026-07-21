import { useState, useEffect } from 'react'
import type { Vacancy, VacancyCreateInput, EmploymentType, VacancyStatus } from '@/lib/types'
import { Briefcase, Loader2, Save, X } from 'lucide-react'

interface VacancyFormModalProps {
  isOpen: boolean
  vacancyToEdit?: Vacancy | null
  onClose: () => void
  onSubmit: (data: VacancyCreateInput) => Promise<void>
}

export function VacancyFormModal({ isOpen, vacancyToEdit, onClose, onSubmit }: VacancyFormModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [requirements, setRequirements] = useState('')
  const [location, setLocation] = useState('Remoto')
  const [salaryMin, setSalaryMin] = useState<number | ''>('')
  const [salaryMax, setSalaryMax] = useState<number | ''>('')
  const [employmentType, setEmploymentType] = useState<EmploymentType>('tiempo_completo')
  const [status, setStatus] = useState<VacancyStatus>('publicada')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (vacancyToEdit) {
      setTitle(vacancyToEdit.title)
      setDescription(vacancyToEdit.description)
      setRequirements(vacancyToEdit.requirements)
      setLocation(vacancyToEdit.location || 'Remoto')
      setSalaryMin(vacancyToEdit.salary_min || '')
      setSalaryMax(vacancyToEdit.salary_max || '')
      setEmploymentType(vacancyToEdit.employment_type)
      setStatus(vacancyToEdit.status)
    } else {
      setTitle('')
      setDescription('')
      setRequirements('')
      setLocation('Remoto')
      setSalaryMin('')
      setSalaryMax('')
      setEmploymentType('tiempo_completo')
      setStatus('publicada')
    }
  }, [vacancyToEdit, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await onSubmit({
        title,
        description,
        requirements,
        location: location || undefined,
        salary_min: salaryMin !== '' ? Number(salaryMin) : undefined,
        salary_max: salaryMax !== '' ? Number(salaryMax) : undefined,
        employment_type: employmentType,
        status,
      })
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="glass-panel p-6 md:p-8 max-w-2xl w-full relative shadow-2xl border-cyan-500/30 my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-100">
              {vacancyToEdit ? 'Editar Vacante Laboral' : 'Crear Nueva Vacante'}
            </h3>
            <p className="text-xs text-slate-400">Publica ofertas laborales con análisis semántico</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Título del Puesto *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Senior Python & FastAPI Developer"
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Ubicación
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej. Remoto, Santiago, etc."
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Tipo de Jornada
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                <option value="tiempo_completo">Tiempo Completo</option>
                <option value="medio_tiempo">Medio Tiempo</option>
                <option value="contrato">Por Contrato</option>
                <option value="remoto">Remoto 100%</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Estado
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VacancyStatus)}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                <option value="publicada">Publicada</option>
                <option value="borrador">Borrador</option>
                <option value="cerrada">Cerrada</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Salario Mínimo (USD)
              </label>
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value ? Number(e.target.value) : '')}
                placeholder="Ej. 3000"
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Salario Máximo (USD)
              </label>
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value ? Number(e.target.value) : '')}
                placeholder="Ej. 5000"
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Descripción del Puesto *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe las responsabilidades principales del rol..."
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Requisitos & Habilidades Clave *
            </label>
            <textarea
              required
              rows={3}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Ej. Python, FastAPI, PostgreSQL, PGVector, Docker, React, TypeScript..."
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl glass-panel text-xs font-semibold text-slate-400 hover:text-slate-200"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="cyber-button-primary px-6 py-2.5 text-xs font-semibold flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {vacancyToEdit ? 'Guardar Cambios' : 'Publicar Vacante'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
