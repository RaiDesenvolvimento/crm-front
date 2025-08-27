import { CreateLeadUIInput } from "./requests"
import type {
  LeadUI,
  SourceName,
  LeadComment,
  CreateLeadPayload,
  Stage,
} from "./types"

/* ======================================================================
   Tipos de payload da API (flexíveis o suficiente p/ id OU nome)
   ====================================================================== */

export type LeadApi = {
  id: string
  nome: string
  email: string
  telefone: string
  empresa: string
  cargo: string
  valorEstimado?: number

  // O backend pode mandar "id" ou "nome" do estágio, por isso cobrimos ambos
  stageId?: string
  estagioId?: string
  estagio?: string

  origem?: string // origem como string (id/nome/código), deixamos dinâmico

  observacao?: string
  servicos?: string[]
  comentarios?: CommentApi[]

  createdAt: string
  updatedAt?: string
  status?: string
  ultimoContato?: string

  createdBy?: string
  priority?: "low" | "medium" | "high" | string
}

export interface CommentApi {
  id: string
  texto: string
  criadoPor: string
  criadoEm: string
  atualizadoEm?: string
}

/* ======================================================================
   Helpers
   ====================================================================== */

function ensureDateString(...candidates: Array<string | undefined>): string {
  for (const c of candidates) if (typeof c === "string" && c.trim()) return c
  return new Date().toISOString()
}

function commentApiToUI(comment: CommentApi): LeadComment {
  return {
    id: comment.id,
    text: comment.texto,
    createdBy: comment.criadoPor,
    createdAt: comment.criadoEm,
    updatedAt: comment.atualizadoEm,
  }
}

function isPriority(x: any): x is "low" | "medium" | "high" {
  return x === "low" || x === "medium" || x === "high"
}

/** Normaliza um possível nome/ID de estágio para um ID válido da lista. */
function normalizeStageId(
  candidate: string | undefined,
  stages: Stage[]
): string {
  const c = (candidate ?? "").trim()
  if (!c) return ""

  // já é ID?
  if (stages.some((s) => s.id === c)) return c

  // é nome?
  const byName = stages.find((s) => s.name.toLowerCase() === c.toLowerCase())
  return byName?.id ?? ""
}

/** Resolve estágio para {id, name} a partir do LeadApi + lista de estágios. */
function resolveStageFromApi(
  lead: LeadApi,
  stages: Stage[],
  fallbackStageId?: string
): { stageId: string; stageName: string } {
  if (!stages?.length) {
    return { stageId: "", stageName: "" }
  }

  // candidatos possíveis vindos da API
  const candidates = [
    lead.stageId,
    lead.estagioId,
    lead.estagio, // pode vir nome
  ].filter(Boolean) as string[]

  for (const c of candidates) {
    const id = normalizeStageId(c, stages)
    if (id) {
      const st = stages.find((s) => s.id === id)!
      return { stageId: st.id, stageName: st.name }
    }
  }

  // fallback
  const fbId = fallbackStageId || stages[0].id
  const fb = stages.find((s) => s.id === fbId)
  return fb ? { stageId: fb.id, stageName: fb.name } : { stageId: "", stageName: "" }
}

/* ======================================================================
   Mapeadores principais
   ====================================================================== */

/**
 * ✅ API -> UI
 * - Sem mapeamentos fixos de estágio/origem.
 * - Resolve stageId + stageName com base na lista vinda da API.
 * - Mantém `stage` (nome) como legado (para telas antigas), mas favorece stageId/stageName.
 */
export function apiLeadToUI(
  i: LeadApi,
  deps?: { stages?: Stage[]; fallbackStageId?: string }
): LeadUI {
  const stages = deps?.stages ?? []
  const { stageId, stageName } = resolveStageFromApi(i, stages, deps?.fallbackStageId)

  return {
    id: i.id,
    name: i.nome,
    email: i.email,
    phone: i.telefone,
    company: i.empresa,
    position: i.cargo,
    value: i.valorEstimado ?? 0,

    // 🔥 novos campos dinâmicos
    stageId,
    stageName,

    // 🟡 legado (nome do estágio) — útil se alguma tela antiga ainda usa
    stage: stageName,

    // origem (sem tabela fixa)
    source: (i.origem ?? "Website") as SourceName,

    services: i.servicos ?? [],
    comments: (i.comentarios ?? []).map(commentApiToUI),

    createdAt: i.createdAt,
    lastContact: ensureDateString(i.ultimoContato, i.updatedAt, i.createdAt),
    status: i.status,
    updatedAt: i.updatedAt,
    observacao: i.observacao,

    createdBy: i.createdBy ?? "Sistema",
    priority: isPriority(i.priority) ? i.priority : "medium",
  }
}

/**
 * ✅ UI -> API
 * - Aceita `CreateLeadUIInput` no formato atual da sua UI.
 * - Garante enviar SEMPRE um stageId válido (buscando nos estágios se necessário).
 * - Se a UI já tiver `stageId`, usa direto; se tiver só `stage` (nome), converte p/ id.
 */
export function uiToApi(
  input: CreateLeadUIInput,
  deps?: { stages?: Stage[]; fallbackStageId?: string }
): CreateLeadPayload {
  const stages = deps?.stages ?? []

  // tolerante: algumas UIs antigas podem ter "stage" (nome) ao invés de "stageId"
  const rawStageId = (input as any).stageId as string | undefined
  const rawStageName = (input as any).stage as string | undefined

  let stageId = rawStageId || normalizeStageId(rawStageName, stages)
  if (!stageId && stages.length) {
    stageId = deps?.fallbackStageId || stages[0].id // último recurso
  }

  return {
    nome: input.name,
    email: input.email,
    telefone: input.phone,
    empresa: input.company,
    cargo: input.position,
    valorEstimado: input.value ?? 0,
    origem: String(input.source),
    observacao: input.observacao || undefined,
    servicos: input.services && input.services.length ? input.services : undefined,
    stageId, // ✅ sempre ID
  }
}

/**
 * Validador simples para payload da API.
 */
export function isApiPayload(x: unknown): x is CreateLeadPayload {
  if (!x || typeof x !== "object") return false
  const o = x as Record<string, unknown>
  return (
    typeof o["nome"] === "string" &&
    typeof o["empresa"] === "string" &&
    typeof o["valorEstimado"] === "number" &&
    typeof o["stageId"] === "string"
  )
}
