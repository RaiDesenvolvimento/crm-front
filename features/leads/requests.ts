// requests.ts

import { http } from "@/lib/service"
import type {
  CreateLeadPayload,
  Lead,
  LeadCreated,
  ListLeadsParams,
  ListLeadsResponseUI,
  MoveLeadPayload,
  MoveLeadResponse,
  SourceName,
  Stage,
} from "./types"
import type { LeadApi } from "./mappers"
import { apiLeadToUI, isApiPayload, uiToApi } from "./mappers"
import { CommentApi } from "../comments/types"

export type LeadsFormat = "api" | "ui"

/* =========================
 * AUX: buscar estágios na API
 * ========================= */
async function fetchStages(): Promise<Stage[]> {
  try {
    const { data } = await http.get<Stage[]>("/stages")
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export interface LeadRetorno {
id: string
nome: string
email?: string | null
telefone?: string | null
empresa?: string | null
cargo?: string | null
valorEstimado?: number | null
origem?: string | null
observacao?: string | null
servicos: string[]
createdAt: string
comments: CommentApi[]
updatedAt: string
ultimoContato?: string | null
stageId?: string | null
stage?: { id: string; name: string } | null
}

export type LeadByIdResponse = LeadRetorno
/* =========================
 * LISTAGEM
 * ========================= */
type ListLeadsResponseApi = {
  items: LeadApi[]
  page?: number
  perPage?: number
  total?: number
}

export async function listLeads(
  params?: ListLeadsParams,
  format: LeadsFormat = "api"
): Promise<ListLeadsResponseApi | ListLeadsResponseUI> {
  const { data } = await http.get<ListLeadsResponseApi>("/leads", {
    params: { page: 1, perPage: 10, ...params },
  })

  if (format === "api") {
    // ✅ entrega exatamente como a API respondeu
    return data
  }

  // format === "ui"
  const stages = await fetchStages() // precisa ter id/name
  return {
    items: (data.items ?? []).map(i => apiLeadToUI(i, { stages })),
    page: data.page,
    perPage: data.perPage,
    total: data.total,
  }
}

/* =========================
 * TIPOS UI → API (CREATE/UPDATE)
 * ========================= */

// 📌 Novo: UI envia sempre stageId (nome só para exibir opcional)
export type CreateLeadUIInput = {
  name: string
  email: string
  phone: string
  company: string
  position: string
  value: number
  stageId: string               // ← obrigatório para criar
  stageName?: string            // opcional (label para UI)
  source: SourceName
  services?: string[]
  observacao?: string
  createdAt?: string
  lastContact?: string
}

// Atualização parcial: todos opcionais
export type UpdateLeadUIInput = Partial<{
  name: string
  email: string
  phone: string
  company: string
  position: string
  value: number
  source: SourceName
  services: string[]
  observacao: string
  lastContact: string
  status: string
  stageId: string               // ← se atualizar estágio, envie o id
  stageName: string             // opcional, só label
}>

/* =========================
 * FORMATO API (PUT/PATCH)
 * ========================= */
// A API deve aceitar campos em PT-BR + stageId
type UpdateLeadApiInput = Partial<{
  nome: string
  email: string
  telefone: string
  empresa: string
  cargo: string
  valorEstimado: number
  origem: string
  servicos: string[]
  observacao: string
  ultimoContato: string
  status: string
  stageId: string
}>

/* =========================
 * CRIAR LEAD (POST /leads)
 * ========================= */
export async function createLead(input: CreateLeadUIInput): Promise<LeadCreated>
export async function createLead(input: CreateLeadPayload): Promise<LeadCreated>
export async function createLead(
  input: CreateLeadUIInput | CreateLeadPayload
): Promise<LeadCreated> {
  let payload: CreateLeadPayload

  if (isApiPayload(input)) {
    payload = input
  } else {
    const ui = input as CreateLeadUIInput

    if (!ui.stageId || ui.stageId.trim() === "") {
      const stages = await fetchStages()
      payload = uiToApi(ui, { stages })
    } else {
      payload = uiToApi(ui)
    }
  }

  const { data } = await http.post<LeadCreated>("/leads", payload)
  return data
}

/* =========================
 * ATUALIZAR LEAD (PUT /leads/:id)
 * ========================= */
export async function updateLead(id: string, input: UpdateLeadUIInput): Promise<Lead> {
  // Monta payload parcial em formato de API
  const out: UpdateLeadApiInput = {}

  if (input.name !== undefined) out.nome = input.name
  if (input.email !== undefined) out.email = input.email
  if (input.phone !== undefined) out.telefone = input.phone
  if (input.company !== undefined) out.empresa = input.company
  if (input.position !== undefined) out.cargo = input.position
  if (input.value !== undefined) out.valorEstimado = input.value
  if (input.source !== undefined) out.origem = String(input.source)
  if (input.services !== undefined) out.servicos = input.services
  if (input.observacao !== undefined) out.observacao = input.observacao
  if (input.lastContact !== undefined) out.ultimoContato = input.lastContact
  if (input.status !== undefined) out.status = input.status

  // Estágio: preferir stageId; se vier só o nome (stageName), resolve via API
  if (input.stageId && input.stageId.trim() !== "") {
    out.stageId = input.stageId
  } else if (input.stageName && input.stageName.trim() !== "") {
    const stages = await fetchStages()
    const found = stages.find(
      (s) => s.name.toLowerCase() === input.stageName!.toLowerCase()
    )
    if (found) out.stageId = found.id
  }

  const [res, stages] = await Promise.all([
    http.put<LeadApi>(`/leads/${id}`, out),
    fetchStages(),
  ])

  return apiLeadToUI(res.data, { stages })
}

/* =========================
 * ATUALIZAÇÃO PARCIAL (PATCH /leads/:id)
 * ========================= */
export async function patchLead(id: string, input: UpdateLeadUIInput): Promise<Lead> {
  const out: UpdateLeadApiInput = {}

  if (input.name !== undefined) out.nome = input.name
  if (input.email !== undefined) out.email = input.email
  if (input.phone !== undefined) out.telefone = input.phone
  if (input.company !== undefined) out.empresa = input.company
  if (input.position !== undefined) out.cargo = input.position
  if (input.value !== undefined) out.valorEstimado = input.value
  if (input.source !== undefined) out.origem = String(input.source)
  if (input.services !== undefined) out.servicos = input.services
  if (input.observacao !== undefined) out.observacao = input.observacao
  if (input.lastContact !== undefined) out.ultimoContato = input.lastContact
  if (input.status !== undefined) out.status = input.status

  if (input.stageId && input.stageId.trim() !== "") {
    out.stageId = input.stageId
  } else if (input.stageName && input.stageName.trim() !== "") {
    const stages = await fetchStages()
    const found = stages.find(
      (s) => s.name.toLowerCase() === input.stageName!.toLowerCase()
    )
    if (found) out.stageId = found.id
  }

  const [res, stages] = await Promise.all([
    http.patch<LeadApi>(`/leads/${id}`, out),
    fetchStages(),
  ])

  return apiLeadToUI(res.data, { stages })
}

/* =========================
 * REMOVER LEAD
 * ========================= */
export async function deleteLead(id: string): Promise<void> {
  await http.delete(`/leads/${id}`)
}


export async function fetchLeadById(id: string): Promise<LeadByIdResponse> {
const { data } = await http.get(`/leads/${id}`)
return data
}

export async function moveLead(payload: MoveLeadPayload): Promise<MoveLeadResponse> {
const { data } = await http.post("/leads/move", payload)
return data
}