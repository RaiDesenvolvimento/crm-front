import { http } from '@/lib/service'
import type { Goal, ListGoalsParams, CreateGoalInput } from './types'

export async function listGoals(params?: ListGoalsParams) {
  const { data } = await http.get<Goal[]>('goals/goals', { params })
  return data
}

export async function createGoal(input: CreateGoalInput) {
  const { data } = await http.post<Goal>('goals/goals', input)
  return data
}
