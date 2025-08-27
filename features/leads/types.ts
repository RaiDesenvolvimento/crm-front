// ========================
// 📦 Tipos de domínio (dinâmicos, vindos da API)
// ========================

import { LeadApi } from "./mappers"

// Stage retornado pela sua API
export interface Stage {
  id: string
  boardId: string
  name: string
  key: string
  color: string
  textColor: string
  bgColor: string
  order: number
  createdAt: string
  updatedAt: string
}

// (Opcional) Source/Origem vindo da API, se você também listar "origens" via endpoint.
// Se você ainda não tem endpoint para origem, pode manter só o `type SourceName = string`.
export interface LeadSource {
  id?: string
  name: string
  createdAt?: string
  updatedAt?: string
}

// 🔁 Em vez de union fixo, derive dos objetos (resulta em `string`, mas documenta a origem)
export type StageId = Stage["id"]
export type StageName = Stage["name"]          // dinâmico (string)
export type SourceName = LeadSource["name"] | string // flexível: aceita API ou string livre

// ========================
// 🧩 Tipos de Lead (UI e API)
// ========================

export type LeadComment = {
  id: string
  text: string
  createdBy: string
  createdAt: string
  updatedAt?: string
}

/**
 * ✅ Novo modelo de Lead mostrado na UI.
 *    Evite depender apenas do "nome" do estágio. Guarde o ID (stageId) + o nome para exibição.
 *    O campo `stage` (string) foi mantido como legado para não quebrar telas antigas.
 */
export interface LeadUI {
  id: string
  name: string
  email: string
  phone: string
  company: string
  position: string
  value: number
  createdBy: string

  // 🔥 Preferível usar estes dois:
  stageId: StageId
  stageName: StageName

  // 🟡 Legado (evite usar nas telas novas; mantenho opcional p/ compat):
  /** @deprecated use stageId + stageName */
  stage?: StageName

  source: SourceName
  services: string[]
  createdAt: string
  lastContact: string
  status?: string
  updatedAt?: string
  observacao?: string
  comments?: LeadComment[]
  priority: "low" | "medium" | "high"
}

export type Lead = LeadUI

export type ListLeadsParams = {
  page?: number
  perPage?: number
}

export type ListLeadsResponseUI = {
  items: LeadUI[]
  page?: number
  perPage?: number
  total?: number
}

/**
 * ✅ Dados do formulário (UI) para criar/editar:
 *    Use sempre `stageId` (vem do Select que lista a API).
 *    `stageName` pode ser armazenado para exibir labels sem reconsultar.
 */
export type LeadFormData = {
  name: string
  email: string
  phone: string
  company: string
  position: string
  value: number
  stageId: StageId             // <— trocado de StageName para StageId
  stageName?: StageName        // label opcional para exibir
  source: SourceName
  services: string[]
  status?: string
  observacao?: string
  priority?: "low" | "medium" | "high"
  comments?: LeadComment[]
}

/**
 * 📤 Payload EXATO esperado pela API (campos em PT + stageId)
 */
export type CreateLeadPayload = {
  nome: string
  email: string
  telefone: string
  empresa: string
  cargo: string
  valorEstimado: number
  origem: string
  observacao?: string
  createdAt?: Date | string
  lastContact?: Date | string
  servicos?: string[]
  stageId: StageId
}

export type LeadCreated = {
  id: string
  nome: string
  email: string
}

// ========================
// 🔧 Helpers de mapeamento (opcional, mas recomendado)
// ========================

/**
 * Converte dados do formulário (UI) -> payload da API.
 * Garante que stageId (id vindo do Select) seja enviado, nunca o nome.
 */

export interface MoveLeadPayload {
id: string
fromStageId: string
toStageId: string
}

// Ajuste conforme o que sua API retorna. Vou presumir que devolve o lead atualizado
// e ecoa os IDs de origem/destino.
export interface MoveLeadResponse {
id: string
fromStageId: string
toStageId: string
lead?: LeadApi
}


export interface CreateLeadPayloadCriacao {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  position?: string;
  value?: number;
  source?: string;
  services?: string[];
  observacao?: string;
  createdAt?: Date | string;
  lastContact?: Date | string;
  stageId: string;
}