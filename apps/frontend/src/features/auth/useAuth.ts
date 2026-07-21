import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api'
import type { UserProfile, UserRole } from '@/lib/types'

export function useAuth() {
  const queryClient = useQueryClient()
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [isAuthInitializing, setIsAuthInitializing] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionToken(session?.access_token || null)
      setIsAuthInitializing(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionToken(session?.access_token || null)
      setIsAuthInitializing(false)
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] })
    })

    return () => subscription.unsubscribe()
  }, [queryClient])

  const { data: profile, isLoading: isProfileLoading, isError } = useQuery<UserProfile>({
    queryKey: ['currentUserProfile', sessionToken],
    queryFn: async () => {
      if (!sessionToken) throw new Error('No session')
      const response = await api.get('/auth/me')
      return response.data
    },
    enabled: !!sessionToken,
    retry: 1,
  })

  const syncProfileMutation = useMutation({
    mutationFn: async ({ email, fullName, role }: { email: string; fullName: string; role: UserRole }) => {
      const response = await api.post('/auth/sync', {
        email,
        full_name: fullName,
        role,
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['currentUserProfile', sessionToken], data)
    },
  })

  const logout = async () => {
    await supabase.auth.signOut()
    setSessionToken(null)
    queryClient.removeQueries({ queryKey: ['currentUserProfile'] })
  }

  return {
    sessionToken,
    profile,
    isAuthenticated: !!sessionToken,
    role: profile?.role || 'candidato',
    isLoading: isAuthInitializing || (!!sessionToken && isProfileLoading),
    isError,
    syncProfile: syncProfileMutation.mutateAsync,
    logout,
  }
}
