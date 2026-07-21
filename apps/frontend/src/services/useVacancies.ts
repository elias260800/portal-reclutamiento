import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Vacancy, VacancyListResponse, VacancyCreateInput, VacancyUpdateInput, EmploymentType, VacancyStatus } from '@/lib/types'

interface ListParams {
  page?: number
  size?: number
  search?: string
  employmentType?: EmploymentType
}

export function usePublicVacancies(params: ListParams = {}) {
  const { page = 1, size = 10, search = '', employmentType } = params

  return useQuery<VacancyListResponse>({
    queryKey: ['publicVacancies', { page, size, search, employmentType }],
    queryFn: async () => {
      const response = await api.get('/vacancies', {
        params: {
          page,
          size,
          ...(search ? { search } : {}),
          ...(employmentType ? { employment_type: employmentType } : {}),
        },
      })
      return response.data
    },
  })
}

export function useRecruiterVacancies(statusFilter?: VacancyStatus) {
  return useQuery<VacancyListResponse>({
    queryKey: ['recruiterVacancies', statusFilter],
    queryFn: async () => {
      const response = await api.get('/vacancies/recruiter/me', {
        params: statusFilter ? { status_filter: statusFilter } : {},
      })
      return response.data
    },
  })
}

export function useVacancy(id: string | null) {
  return useQuery<Vacancy>({
    queryKey: ['vacancy', id],
    queryFn: async () => {
      if (!id) throw new Error('ID requerido')
      const response = await api.get(`/vacancies/${id}`)
      return response.data
    },
    enabled: !!id,
  })
}

export function useCreateVacancy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: VacancyCreateInput) => {
      const response = await api.post('/vacancies', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicVacancies'] })
      queryClient.invalidateQueries({ queryKey: ['recruiterVacancies'] })
    },
  })
}

export function useUpdateVacancy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: VacancyUpdateInput }) => {
      const response = await api.patch(`/vacancies/${id}`, data)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['vacancy', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['publicVacancies'] })
      queryClient.invalidateQueries({ queryKey: ['recruiterVacancies'] })
    },
  })
}

export function useDeleteVacancy() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/vacancies/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicVacancies'] })
      queryClient.invalidateQueries({ queryKey: ['recruiterVacancies'] })
    },
  })
}
