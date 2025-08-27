import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createStage, listStages, type CreateStageInput, type StageApi } from './requests'

export function useStages() {
  return useQuery({
    queryKey: ['stages', 'list'],
    queryFn: listStages,
  })
}

export function useCreateStage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateStageInput) => createStage(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stages', 'list'] })
    },
  })
}