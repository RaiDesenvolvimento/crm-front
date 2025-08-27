import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { listLeads, createLead, updateLead, patchLead, deleteLead, LeadByIdResponse, fetchLeadById, moveLead } from './requests'
import { MoveLeadPayload, MoveLeadResponse } from './types'

/** Lista paginada de leads */
export function useLeads(params?: Parameters<typeof listLeads>[0]) {
  return useQuery<Awaited<ReturnType<typeof listLeads>>>({
    queryKey: ['leads', 'list', params],
    queryFn: () => listLeads(params),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

/** Criar lead */
export function useCreateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createLead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads', 'list'] }),
  })
}

/** Atualizar lead (PUT) */
export function useUpdateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof updateLead>[1] }) =>
      updateLead(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads', 'list'] }),
  })
}

/** Atualização parcial (PATCH) — opcional */
export function usePatchLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof patchLead>[1] }) =>
      patchLead(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads', 'list'] }),
  })
}

/** Excluir lead */
export function useDeleteLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string }) => deleteLead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads', 'list'] }),
  })
}

export type UseLeadByIdOptions = Omit<
UseQueryOptions<LeadByIdResponse, unknown, LeadByIdResponse, ["lead", string]>,
"queryKey" | "queryFn" | "enabled"
>


export function useLeadById(id: string | null, options?: UseLeadByIdOptions) {
return useQuery({
queryKey: ["lead", id ?? ""],
queryFn: () => {
if (!id) throw new Error("id ausente")
return fetchLeadById(id)
},
enabled: !!id, // só busca quando tiver id
staleTime: 60 * 1000,
...options,
})
}

export type UseMoveLeadOptions = Omit<
UseMutationOptions<MoveLeadResponse, unknown, MoveLeadPayload>,
"mutationFn" | "mutationKey"
>
  

export function useMoveLead(options?: UseMoveLeadOptions) {
return useMutation<MoveLeadResponse, unknown, MoveLeadPayload>({
mutationKey: ["lead", "move"],
mutationFn: moveLead,
...options,
})
}