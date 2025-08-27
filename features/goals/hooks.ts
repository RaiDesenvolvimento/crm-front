'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listGoals, createGoal } from './requests'
import type { ListGoalsParams, CreateGoalInput } from './types'
import { http } from '@/lib/service'

const goalKeys = {
  all: ['goals'] as const,
  list: (params?: ListGoalsParams) => [...goalKeys.all, 'list', params] as const,
  users: ['users'] as const,
  departments: ['departments'] as const,
}

export function useGoals(params?: ListGoalsParams) {
  return useQuery({
    queryKey: goalKeys.list(params),
    queryFn: () => listGoals(params),
    staleTime: 30_000,
  })
}

export function useCreateGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateGoalInput) => createGoal(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: goalKeys.all }),
  })
}

export function useUsers() {
  return useQuery({
    queryKey: goalKeys.users,
    queryFn: async () => {
      const response = await http.get('users')
      return response.data
    },
    staleTime: 60_000, // 1 minuto
    refetchOnWindowFocus: false,
  })
}

export function useDepartments() {
  return useQuery({
    queryKey: goalKeys.departments,
    queryFn: async () => {
      const response = await http.get('departments/departments')
      return response.data
    },
    staleTime: 60_000, // 1 minuto
    refetchOnWindowFocus: false,
  })
}
