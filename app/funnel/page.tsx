"use client"

import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Search, MessageSquare, User, Calendar, Phone, Mail, DollarSign, Building, X, Edit } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { LeadCard } from "@/components/lead-card"
import { LeadForm, type LeadFormProps } from "@/components/lead-form"
import { STAGE_COLOR } from "@/components/ui/colors"
import { useTheme } from "next-themes"

import { useCreateLead, useLeadById, useMoveLead } from "@/features/leads/hooks"
import type { CreateLeadPayload, SourceName, StageName } from "@/features/leads/types"

import { useCreateStage, useStages } from "@/features/stages/hooks"
import { CommentApi, CreateCommentPayload, CreateReplyPayload, unwrapComment } from "@/features/comments/types"
import { useCreateComment, useReplyComment } from "@/features/comments/hooks"

type StageLeadApi = {
  id: string
  nome: string
  empresa?: string | null
  cargo?: string | null
}

type StageFromApi = {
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
  Lead: StageLeadApi[]
  _count?: { Lead: number }
}

type Priority = "low" | "medium" | "high"

type LeadComment = {
  id: string
  text: string
  content: string
  createdBy: string
  createdByEmail?: string
  createdAt: string
  parentId?: string | null
}

type Lead = {
  id: string
  name: string
  email?: string
  phone?: string
  company: string
  status?: string
  position?: string
  value?: number
  source?: SourceName
  services?: string[]
  observacao?: string
  createdAt?: string
  lastContact?: string
  createdBy?: string
  stage?: StageName | string
  priority?: Priority
  comments?: LeadComment[]
}

type TwColorKey = keyof typeof STAGE_COLOR
const colorKeys = Object.keys(STAGE_COLOR) as TwColorKey[]

const COLOR_LABEL_PT: Partial<Record<keyof typeof STAGE_COLOR, string>> = {
  blue: "Azul",
  green: "Verde",
  amber: "Âmbar",
  red: "Vermelho",
  purple: "Roxo",
  yellow: "Amarelo",
  orange: "Laranja",
  pink: "Rosa",
  gray: "Cinza",
}

export type StageUI = {
  id: string
  name: string
  dotClass: string
  textClass: string
  bgClass: string
  order: number
  totalCount: number
  leads: Lead[]
}

/* ==================== Conversões de cor ==================== */
// Converte tokens da API (BG_BLUE_500 / TEXT_BLUE_700 / BG_BLUE_50) para classes Tailwind
function tokenToTw(token: string): string {
  const s = (token ?? "").toLowerCase()
  if (s.startsWith("bg_")) return ("bg-" + s.slice(3)).replace(/_/g, "-")
  if (s.startsWith("text_")) return ("text-" + s.slice(5)).replace(/_/g, "-")
  return s.replace(/_/g, "-")
}

/* ==================== Helper: mapear Lead API -> Lead UI ==================== */
function mapApiLeadToUI(l: StageLeadApi, stageName: string): Lead {
  return {
    id: l.id,
    name: l.nome,
    company: l.empresa ?? "",
    position: l.cargo ?? "",
    stage: stageName as StageName,
    createdAt: new Date().toISOString(),
    lastContact: new Date().toISOString(),
    priority: "medium",
    services: [],
  }
}

export default function FunnelPage() {
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  /* -------- Stages com leads embutidos -------- */
  const { data: stagesApi, isLoading: isLoadingStages } = useStages()
  const [stages, setStages] = useState<StageUI[]>([])

  useEffect(() => {
    if (!stagesApi) return
    const ui: StageUI[] = (stagesApi as StageFromApi[])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map<StageUI>((s) => ({
        id: s.id,
        name: s.name,
        dotClass: tokenToTw(s.color),
        textClass: tokenToTw(s.textColor),
        bgClass: tokenToTw(s.bgColor),
        order: s.order ?? 0,
        totalCount: s._count?.Lead ?? s.Lead.length,
        leads: (s.Lead ?? []).map((l) => mapApiLeadToUI(l, s.name)),
      }))
    setStages(ui)
  }, [stagesApi])

  // nome do estágio -> id (pra criar payload com stageId)
  const stageIdByName = useMemo(() => {
    const map: Record<string, string> = {}
    for (const s of stages) map[s.name] = s.id
    return map
  }, [stages])

  /* -------- Filtros -------- */
  const [searchTerm, setSearchTerm] = useState("")
  const [sourceFilter, setSourceFilter] = useState<"all" | SourceName>("all")
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all")
  const moveLeadMutation = useMoveLead()
  const prevStagesRef = useRef<StageUI[] | null>(null)
  const [replyText, setReplyText] = useState<Record<string, string>>({})
  const handleReplyChange = (commentId: string, v: string) => setReplyText((p) => ({ ...p, [commentId]: v }))
  const replyCommentMutation = useReplyComment()
  const handleReplySubmit = (parentCommentId: string, leadId: string) => {
    const content = (replyText[parentCommentId] ?? "").trim()
    if (!content || !selectedLead) return

    const tempId = `temp-reply-${Date.now()}`
    const tempReply: LeadComment = {
      id: tempId,
      text: content,
      content,
      createdBy: "Você",
      createdByEmail: undefined,
      createdAt: new Date().toISOString(),
      parentId: parentCommentId,
    }

    setSelectedLead((prev) =>
      prev ? { ...prev, comments: [...(prev.comments ?? []), tempReply] } : prev
    )

    patchLeadInStages(leadId, (l) => ({
      ...l,
      comments: [...(l.comments ?? []), tempReply],
    }))

    setReplyText((p) => ({ ...p, [parentCommentId]: "" }))
    const payload: CreateReplyPayload = {
      leadId,
      parentId: parentCommentId,
      content,
    }

    replyCommentMutation.mutate(payload, {
      onSuccess: (created) => {
        const cm = unwrapComment(created)
        const real: LeadComment = {
          id: cm.id,
          text: cm.content,
          content: cm.content,
          createdBy: cm.createdBy ?? "Sistema",
          createdByEmail: cm.createdByEmail ?? undefined,
          createdAt: cm.createdAt,
          parentId: cm.parentId ?? null,
        }

        setSelectedLead((prev) =>
          prev
            ? {
              ...prev,
              comments: (prev.comments ?? []).map((c) => (c.id === tempId ? real : c)),
            }
            : prev
        )
        patchLeadInStages(leadId, (l) => ({
          ...l,
          comments: (l.comments ?? []).map((c) => (c.id === tempId ? real : c)),
        }))
      },
      onError: () => {
        // Rollback: remove o temp
        setSelectedLead((prev) =>
          prev
            ? {
              ...prev,
              comments: (prev.comments ?? []).filter((c) => c.id !== tempId),
            }
            : prev
        )
        patchLeadInStages(leadId, (l) => ({
          ...l,
          comments: (l.comments ?? []).filter((c) => c.id !== tempId),
        }))
      },
    })
  }

  const passesFilters = (lead: Lead) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      lead.name.toLowerCase().includes(q) ||
      (lead.company ?? "").toLowerCase().includes(q)

    const matchesSource = sourceFilter === "all" || lead.source === sourceFilter
    const matchesPriority = priorityFilter === "all" || (lead.priority ?? "medium") === priorityFilter

    return matchesSearch && matchesSource && matchesPriority
  }

  /* -------- Drag & Drop -------- */
  const [dragged, setDragged] = useState<{ lead: Lead; fromStageId: string } | null>(null)
  const handleDragStart = (lead: Lead, fromStageId: string) => setDragged({ lead, fromStageId })
  const handleDragOver = (e: React.DragEvent) => e.preventDefault()
  const handleDrop = (e: React.DragEvent, targetStageId: string) => {
    e.preventDefault()
    if (!dragged) return

    setStages((prev) => {
      const targetStage = prev.find((s) => s.id === targetStageId)
      const fromStage = prev.find((s) => s.id === dragged.fromStageId)
      if (!targetStage || !fromStage) return prev
      if (targetStage.id === fromStage.id) return prev
      const payload = {
        id: dragged.lead.id,
        fromStageId: fromStage.id,
        toStageId: targetStage.id,
      }
      prevStagesRef.current = prev
      const updated = prev.map((s) => {
        if (s.id === fromStage.id) {
          return { ...s, leads: s.leads.filter((l) => l.id !== dragged.lead.id) }
        }
        if (s.id === targetStage.id) {
          const moved: Lead = { ...dragged.lead, stage: targetStage.name as StageName }
          return { ...s, leads: [moved, ...s.leads] }
        }
        return s
      })
      moveLeadMutation.mutate(payload, {
        onError: () => {
          if (prevStagesRef.current) setStages(prevStagesRef.current)
        },
      })

      return updated
    })

    setDragged(null)
  }

  /* -------- Criar Lead -------- */
  const createLeadMutation = useCreateLead()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

 const handleAddLead: LeadFormProps["onSubmit"] = (data) => {
  const chosenStageName = (data.stage || stages[0]?.name || "Leads") as string;
  const stageId = stageIdByName[chosenStageName] ?? stages[0]?.id;

  const payload: CreateLeadPayload = {
    nome: data.name,
    email: data.email,
    telefone: data.phone,
    empresa: data.company,
    cargo: data.position,
    valorEstimado: data.value,
    origem: data.source,
    servicos: data.services ?? [],
    observacao: data.observacao,
    createdAt: data.createdAt,
    lastContact: data.lastContact,
    stageId,
  };

  createLeadMutation.mutate(payload, {
    onSuccess: () => setIsAddDialogOpen(false),
  });
};

  /* -------- Criar Stage (coluna) -------- */
  const [isAddColumnDialogOpen, setIsAddColumnDialogOpen] = useState(false)
  const [newColumnName, setNewColumnName] = useState("")
  const [selectedColorKey, setSelectedColorKey] = useState<TwColorKey>("blue")
  const createStageMutation = useCreateStage()

  const handleAddColumn = () => {
    const name = newColumnName.trim()
    if (!name) return

    const classes = STAGE_COLOR[selectedColorKey]

    createStageMutation.mutate(
      {
        boardId: "default",
        stages: [
          {
            name,
            color: classes.dot.toUpperCase().replace(/-/g, "_").replace(/^BG-/, "BG_"),
            textColor: classes.text.toUpperCase().replace(/-/g, "_").replace(/^TEXT-/, "TEXT_"),
            bgColor: classes.bg.toUpperCase().replace(/-/g, "_").replace(/^BG-/, "BG_"),
          },
        ],
      },
      {
        onSuccess: () => {
          setNewColumnName("")
          setSelectedColorKey("blue")
          setIsAddColumnDialogOpen(false)
        },
      }
    )
  }

  /* -------- Busca lead por ID (clique no card) -------- */
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null)
  const { data: fetchedLead, isFetching: isFetchingLead, isError: isLeadError } = useLeadById(activeLeadId)

useEffect(() => {
  if (!fetchedLead) return
  const hasComments = fetchedLead.comments && Array.isArray(fetchedLead.comments)
  const uiComments = hasComments
    ? [...fetchedLead.comments]
        .sort((a: CommentApi, b: CommentApi) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        .map((c: CommentApi) => ({
          id: c.id,
          text: c.content,
          content: c.content,
          createdBy: c.createdBy ?? "Sistema",
          createdByEmail: c.createdByEmail ?? undefined,
          createdAt: c.createdAt,
          parentId: c.parentId ?? null,
        }))
    : []

  const mapped: Lead = {
    id: fetchedLead.id,
    name: fetchedLead.nome,
    email: fetchedLead.email ?? undefined,
    phone: fetchedLead.telefone ?? undefined,
    company: fetchedLead.empresa ?? "",
    position: fetchedLead.cargo ?? undefined,
    value: fetchedLead.valorEstimado ?? undefined,
    source: (fetchedLead.origem ?? undefined) as SourceName | undefined,
    services: fetchedLead.servicos ?? [],
    observacao: fetchedLead.observacao ?? undefined,
    createdAt: fetchedLead.createdAt,
    lastContact: fetchedLead.ultimoContato ?? undefined,
    stage: fetchedLead.stage?.name ?? undefined,
    comments: uiComments,
  }

  setSelectedLead(mapped)
  setSelectedServices(mapped.services ?? [])
}, [fetchedLead])

  /* -------- Detalhes / comentários -------- */
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isLeadDetailsOpen, setIsLeadDetailsOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [newComment, setNewComment] = useState("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const availableServices = ["Frete Internacional", "Despacho Aduaneiro", "Frete Nacional", "Armazenagem", "Assessoria"]

  const handleLeadClick = (lead: Lead) => {
    // dispara a busca por ID e abre o modal (sem console.log)
    setActiveLeadId(lead.id)
    setSelectedLead(lead) // mostra dados básicos imediatamente; será atualizado quando a requisição chegar
    setIsLeadDetailsOpen(true)
    setIsEditMode(false)
    setSelectedServices(lead.services || [])
  }

  const patchLeadInStages = (leadId: string, updater: (l: Lead) => Lead) => {
    setStages((prev) =>
      prev.map((st) => ({
        ...st,
        leads: st.leads.map((l) => (l.id === leadId ? updater(l) : l)),
      }))
    )
  }

  const createCommentMutation = useCreateComment()

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedLead) return
    const content = newComment.trim()
    const leadId = selectedLead.id
    const tempId = `temp-${Date.now()}`

    const temp: LeadComment = {
      id: tempId,
      text: content,          // UI
      content,                // <- ADICIONE
      createdBy: "Você",
      createdByEmail: undefined,
      createdAt: new Date().toISOString(),
    }

    patchLeadInStages(leadId, (l) => ({ ...l, comments: [...(l.comments ?? []), temp] }))
    setSelectedLead((prev): Lead | null => (prev ? { ...prev, comments: [...(prev.comments ?? []), temp] } : prev))
    setNewComment("")

    const payload: CreateCommentPayload = { leadId, content }
    createCommentMutation.mutate(payload, {
      onSuccess: (created) => {
        const cm = unwrapComment(created)
        const real: LeadComment = {
          id: cm.id,
          text: cm.content,
          content: cm.content,
          createdBy: cm.createdBy ?? "Sistema",
          createdByEmail: cm.createdByEmail ?? undefined,
          createdAt: cm.createdAt,
          parentId: cm.parentId ?? null,
        }
        patchLeadInStages(leadId, (l) => ({
          ...l,
          comments: (l.comments ?? []).filter((c) => c.id !== tempId).concat(real),
        }))
        setSelectedLead((prev): Lead | null =>
          prev ? { ...prev, comments: (prev.comments ?? []).filter((c) => c.id !== tempId).concat(real) } : prev
        )
      },
      onError: () => {
        patchLeadInStages(leadId, (l) => ({
          ...l,
          comments: (l.comments ?? []).filter((c) => c.id !== tempId),
        }))
        setSelectedLead((prev): Lead | null =>
          prev ? { ...prev, comments: (prev.comments ?? []).filter((c) => c.id !== tempId) } : prev
        )
      },
    })
  }

  const handleServicesUpdate = () => {
    if (!selectedLead) return
    const updatedLead = { ...selectedLead, services: selectedServices }
    patchLeadInStages(selectedLead.id, () => updatedLead)
    setSelectedLead(updatedLead)
  }

  /* -------- Adicionar Card diretamente em uma coluna -------- */
  const [isAddCardDialogOpen, setIsAddCardDialogOpen] = useState(false)
  const [selectedStageForCard, setSelectedStageForCard] = useState<string>("")

  const handleAddCardToStage: LeadFormProps["onSubmit"] = (data) => {
    const stageNameTarget = (selectedStageForCard || data.stage || stages[0]?.name || "Leads") as string
    const stageTarget = stages.find((s) => s.name.toLowerCase() === stageNameTarget.toLowerCase())

    if (!stageTarget) {
      console.error("Estágio não encontrado:", stageNameTarget)
      return
    }

    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      position: data.position,
      value: data.value,
      source: data.source,
      services: data.services ?? [],
      observacao: data.observacao,
      createdAt: data.createdAt || new Date().toISOString(),
      lastContact: data.lastContact || new Date().toISOString(),
      stageId: stageTarget.id,
    }

    createLeadMutation.mutate(payload as any, {
      onSuccess: () => {
        setIsAddCardDialogOpen(false)
        setSelectedStageForCard("")
      },
      onError: (error) => {
        console.error("Erro ao criar lead:", error)
      },
    })
  }

  function initials(name?: string): string {
    if (!name || typeof name !== "string") return "?"
    const cleaned = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .replace(/\s+/g, " ")

    if (!cleaned) return "?"

    const parts = cleaned.split(" ")
    const first = parts[0]?.[0] ?? ""
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : ""
    const letters = (first + last).toUpperCase() || first.toUpperCase()
    return letters || "?"
  }

  /* ==================== UI ==================== */
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          userName="João Silva"
          notificationCount={3}
          isDarkMode={isDark}
          onToggleDarkMode={() => setTheme(isDark ? "light" : "dark")}
        />

        <main className="flex-1 overflow-y-auto p-4">
          <div className="w-full space-y-4">

            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Funil de Vendas</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Visualize e gerencie o progresso dos seus leads</p>
              </div>

              {/* Criar Stage */}
              <Dialog open={isAddColumnDialogOpen} onOpenChange={setIsAddColumnDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-gray-300 text-gray-800 dark:text-gray-100 dark:border-gray-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Coluna
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                  <DialogHeader>
                    <DialogTitle className="text-gray-900 dark:text-gray-100">Criar Nova Coluna</DialogTitle>
                    <DialogDescription className="text-gray-600 dark:text-gray-400">
                      Adicione um novo estágio ao seu funil de vendas
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nome da Coluna</label>
                      <Input
                        placeholder="Ex: Demonstração, Follow-up..."
                        value={newColumnName}
                        onChange={(e) => setNewColumnName(e.target.value)}
                        className="mt-1 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Cor</label>
                      <Select
                        value={selectedColorKey}
                        onValueChange={(value) => setSelectedColorKey(value as TwColorKey)}
                      >
                        <SelectTrigger className="mt-1 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100">
                          <SelectValue placeholder="Selecione uma cor" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                          {colorKeys.map((key) => (
                            <SelectItem key={key} value={key} className="text-gray-900 dark:text-gray-100">
                              <div className="flex items-center gap-2">
                                <span className={`inline-block w-3 h-3 rounded-full ${STAGE_COLOR[key].dot}`} />
                                <span className="capitalize">{COLOR_LABEL_PT[key] ?? String(key)}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="mt-2 flex items-center gap-3">
                        <span className={`inline-block w-5 h-5 rounded ${STAGE_COLOR[selectedColorKey].dot}`} />
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${STAGE_COLOR[selectedColorKey].bg} ${STAGE_COLOR[selectedColorKey].text}`}
                        >
                          Preview
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsAddColumnDialogOpen(false)} className="border-gray-300 dark:border-gray-700">
                        Cancelar
                      </Button>
                      <Button onClick={handleAddColumn} disabled={!newColumnName.trim()} className="bg-blue-600 hover:bg-blue-700 text-white">
                        Criar Coluna
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Criar Lead (geral) */}
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Lead
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                  <DialogHeader>
                    <DialogTitle className="text-gray-900 dark:text-gray-100">Adicionar Novo Lead</DialogTitle>
                    <DialogDescription className="text-gray-600 dark:text-gray-400">
                      Preencha as informações do novo lead
                    </DialogDescription>
                  </DialogHeader>
                  <LeadForm
                    onCancel={() => setIsAddDialogOpen(false)}
                    onSubmit={handleAddLead}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Filtros */}
            <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Buscar leads..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                  <Select value={sourceFilter} onValueChange={(v) => setSourceFilter(v as "all" | SourceName)}>
                    <SelectTrigger className="w-full md:w-48 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100">
                      <SelectValue placeholder="Filtrar por origem" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                      <SelectItem value="all">Todas as origens</SelectItem>
                      {(["Website", "LinkedIn", "Google Ads", "Indicação", "Evento", "Cold Call"] as const).map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as "all" | Priority)}>
                    <SelectTrigger className="w-full md:w-48 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100">
                      <SelectValue placeholder="Filtrar por prioridade" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                      <SelectItem value="all">Todas as prioridades</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="low">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Colunas */}
            <div
              className="grid gap-4 overflow-x-auto"
              style={{ gridTemplateColumns: `repeat(${stages.length || 1}, minmax(300px, 1fr))` }}
            >
              {(isLoadingStages ? [] : stages).map((stage, index) => {
                const stageLeads = stage.leads.filter(passesFilters)
                const firstStage = stages[0]

                return (
                  <div
                    key={stage.id}
                    className={`${stage.bgClass} rounded-lg p-4 min-h-96 border border-gray-200 dark:border-gray-700`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, stage.id)}
                  >
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`font-semibold ${stage.textClass}`}>{stage.name}</h3>
                        <div className="flex items-center gap-2">
                          <Badge className={`${stage.dotClass} ${stage.textClass.replace("text-", "!text-")} bg-opacity-100`}>
                            {stageLeads.length}
                          </Badge>

                          {index > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setStages((prev) => {
                                  if (!firstStage) return prev
                                  const movedLeads = stage.leads.map((l) => ({ ...l, stage: firstStage.name as StageName }))
                                  return prev
                                    .filter((s) => s.id !== stage.id)
                                    .map((s) =>
                                      s.id === firstStage.id
                                        ? { ...s, leads: [...movedLeads, ...s.leads] }
                                        : s
                                    )
                                })
                              }}
                              className="h-6 w-6 p-0 text-gray-500 hover:text-red-500"
                              aria-label={`Remover coluna ${stage.name}`}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-600 dark:text-gray-300"
                        onClick={() => {
                          setSelectedStageForCard(stage.name)
                          setIsAddCardDialogOpen(true)
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Adicionar Card
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {stageLeads.map((lead) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          onDragStart={() => handleDragStart(lead, stage.id)}
                          onClick={() => handleLeadClick(lead)}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            <Dialog open={isLeadDetailsOpen} onOpenChange={setIsLeadDetailsOpen}>
              <DialogContent className="w-[96vw] lg:w-[90vw] max-w-[96vw] lg:max-w-[90vw] h-[90vh] max-h-[90vh] p-0 overflow-hidden bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                {/* HEADER FIXO */}
                <div className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                  <DialogHeader className="px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 flex items-center justify-center font-semibold">
                          {selectedLead?.name ? (selectedLead.name.split(" ").slice(0, 2).map(s => s[0]).join("") || "—") : "—"}
                        </div>
                        <div>
                          <DialogTitle className="text-xl lg:text-2xl text-gray-900 dark:text-gray-100">
                            {selectedLead?.name}
                          </DialogTitle>
                          <DialogDescription className="text-gray-600 dark:text-gray-400">
                            {selectedLead?.position} {selectedLead?.position && selectedLead?.company ? "•" : ""} {selectedLead?.company}
                          </DialogDescription>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge
                          className={
                            (selectedLead?.priority ?? "medium") === "high"
                              ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                              : (selectedLead?.priority ?? "medium") === "medium"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300"
                                : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                          }
                        >
                          {(selectedLead?.priority ?? "medium") === "high"
                            ? "Alta"
                            : (selectedLead?.priority ?? "medium") === "medium"
                              ? "Média"
                              : "Baixa"}
                        </Badge>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditMode(!isEditMode)}
                          className="text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-700"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          {isEditMode ? "Cancelar" : "Editar"}
                        </Button>
                      </div>
                    </div>
                  </DialogHeader>
                </div>

                {/* CORPO */}
                <div className="h-full flex-1 overflow-y-auto">
                  {isFetchingLead && (
                    <div className="px-5 py-2 text-sm text-gray-500 dark:text-gray-400">Carregando dados do lead...</div>
                  )}
                  {isLeadError && (
                    <div className="px-5 py-2 text-sm text-red-600 dark:text-red-400">Erro ao carregar esse lead.</div>
                  )}

                  {selectedLead && (
                    <div className="px-5 pb-6">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* ESQUERDA */}
                        <div className="lg:col-span-5 space-y-6">
                          <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm">
                            <CardContent className="p-5">
                              <h3 className="font-semibold text-lg mb-4 flex items-center text-gray-900 dark:text-gray-100">
                                <User className="w-5 h-5 mr-2" />
                                Informações do Lead
                              </h3>
                              <div className="space-y-3">
                                <div className="text-sm text-gray-700 dark:text-gray-300 flex items-center">
                                  <Mail className="w-4 h-4 mr-2 text-gray-500" />
                                  {selectedLead.email || "—"}
                                </div>
                                <div className="text-sm text-gray-700 dark:text-gray-300 flex items-center">
                                  <Phone className="w-4 h-4 mr-2 text-gray-500" />
                                  {selectedLead.phone || "—"}
                                </div>
                                <div className="text-sm text-gray-700 dark:text-gray-300 flex items-center">
                                  <Building className="w-4 h-4 mr-2 text-gray-500" />
                                  {selectedLead.company}
                                </div>
                                 <div className="text-sm text-gray-700 dark:text-gray-300 flex items-center">
                                  <Building className="w-4 h-4 mr-2 text-gray-500" />
                                  {selectedLead.observacao || "—"}
                                </div>
                                <div className="text-sm text-gray-700 dark:text-gray-300 flex items-center">
                                  <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
                                  <span className="font-semibold">
                                    {typeof selectedLead.value === "number"
                                      ? `R$ ${Number(selectedLead.value).toLocaleString("pt-BR")}`
                                      : "—"}
                                  </span>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Origem</label>
                                  <Badge variant="secondary" className="mt-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                                    {selectedLead.source || "—"}
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm">
                            <CardContent className="p-5">
                              <h3 className="font-semibold text-lg mb-4 flex items-center text-gray-900 dark:text-gray-100">
                                <Calendar className="w-5 h-5 mr-2" />
                                Informações do Sistema
                              </h3>
                              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                                <div>Criado por: {selectedLead.createdBy || "Sistema"}</div>
                                <div>Status do Lead: {selectedLead.status}</div>
                                <div>Data de criação: {selectedLead.createdAt ? new Date(selectedLead.createdAt).toLocaleDateString("pt-BR") : "—"}</div>
                                <div>Último contato: {selectedLead.lastContact ? new Date(selectedLead.lastContact).toLocaleDateString("pt-BR") : "—"}</div>
                                <div>Estágio atual: <Badge className="mt-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">{selectedLead.stage}</Badge></div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm">
                            <CardContent className="p-5">
                              <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-lg flex items-center text-gray-900 dark:text-gray-100">
                                  <Building className="w-5 h-5 mr-2" />
                                  Serviços em Negociação
                                </h3>
                                {isEditMode && (
                                  <Button
                                    size="sm"
                                    onClick={handleServicesUpdate}
                                    disabled={JSON.stringify(selectedServices) === JSON.stringify(selectedLead.services || [])}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                  >
                                    Salvar Serviços
                                  </Button>
                                )}
                              </div>

                              {isEditMode ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {availableServices.map((service) => (
                                    <label key={service} className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
                                      <input
                                        type="checkbox"
                                        checked={selectedServices.includes(service)}
                                        onChange={() =>
                                          setSelectedServices((prev) =>
                                            prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
                                          )
                                        }
                                        className="rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-gray-800"
                                      />
                                      {service}
                                    </label>
                                  ))}
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-2">
                                  {(selectedLead.services ?? []).length > 0 ? (
                                    selectedLead.services!.map((s) => (
                                      <Badge
                                        key={s}
                                        variant="outline"
                                        className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700"
                                      >
                                        {s}
                                      </Badge>
                                    ))
                                  ) : (
                                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">Nenhum serviço selecionado.</p>
                                  )}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </div>

                        {/* DIREITA: Comentários com parentId (threads simples) */}
                        <div className="lg:col-span-7">
                          <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm">
                            <CardContent className="p-5">
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold text-lg flex items-center text-gray-900 dark:text-gray-100">
                                  <MessageSquare className="w-5 h-5 mr-2" /> Comentários
                                </h3>
                                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                                  {(selectedLead?.comments ?? []).length} {(selectedLead?.comments ?? []).length === 1 ? "comentário" : "comentários"}
                                </span>
                              </div>

                              {/* Novo comentário */}
                              <div className="mb-4 rounded-md border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-3">
                                <Textarea
                                  placeholder="Adicionar comentário..."
                                  value={newComment}
                                  onChange={(e) => setNewComment(e.target.value)}
                                  className="mb-2 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100"
                                />
                                <div className="flex items-center gap-2">
                                  <Button
                                    onClick={handleAddComment}
                                    disabled={!newComment.trim()}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                  >
                                    Adicionar Comentário
                                  </Button>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Dica: comentários com respostas aparecem agrupados.
                                  </span>
                                </div>
                              </div>

                              {/* Lista agrupada por parentId (somente Dialog muda) */}
                              {(() => {
                                const all = (selectedLead?.comments ?? []).slice()
                                all.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

                                const byId = new Map(all.map(c => [c.id, c]))
                                const children = new Map<string, typeof all>()
                                for (const c of all) {
                                  if (c.parentId) {
                                    const arr = children.get(c.parentId) ?? []
                                    arr.push(c)
                                    children.set(c.parentId, arr)
                                  }
                                }
                                const roots = all.filter(c => !c.parentId)

                                const renderComment = (c: any, isChild = false) => {
                                  const isReply = !!c.parentId
                                  const parent = isReply ? byId.get(c.parentId) : null
                                  const content = c.content ?? c.text

                                  return (
                                    <div
                                      key={c.id}
                                      className={`rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 ${!isChild ? "shadow-sm hover:shadow transition-shadow" : ""}`}
                                    >
                                      <div className="flex items-start gap-3">
                                        <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 flex items-center justify-center font-semibold">
                                          {initials(c.createdBy)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="truncate">
                                              <span className="font-medium text-gray-900 dark:text-gray-100">{c.createdBy}</span>
                                              {c.createdByEmail && (
                                                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">{c.createdByEmail}</span>
                                              )}
                                            </div>
                                            <time className="text-xs text-gray-500 dark:text-gray-400">
                                              {new Date(c.createdAt).toLocaleString("pt-BR")}
                                            </time>
                                          </div>

                                          {/* Se é resposta, mostra um preview do conteúdo do pai */}
                                          {isReply && parent && (
                                            <div className="mt-2 text-[11px] px-2 py-1 rounded bg-gray-100 dark:bg-gray-900/60 text-gray-600 dark:text-gray-300">
                                              Em resposta a: <span className="italic line-clamp-1">{parent.content ?? (parent as any).text}</span>
                                            </div>
                                          )}

                                          <div className="mt-2 rounded bg-gray-50 dark:bg-gray-900/60 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                                            {content}
                                          </div>

                                          <div className="mt-3">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const has = replyText[c.id] !== undefined
                                                setReplyText((p) => ({ ...p, [c.id]: has ? p[c.id] : "" }))
                                              }}
                                              className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                                            >
                                              Responder
                                            </button>
                                          </div>

                                          {replyText[c.id] !== undefined && (
                                            <div className="mt-3 space-y-2">
                                              <textarea
                                                value={replyText[c.id]}
                                                onChange={(e) => handleReplyChange(c.id, e.target.value)}
                                                placeholder="Escreva uma resposta..."
                                                className="w-full min-h-[70px] rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-950 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                                              />
                                              <div className="flex items-center gap-2">
                                                <button
                                                  type="button"
                                                  onClick={() => handleReplySubmit(c.id, selectedLead!.id)}
                                                  className="text-xs px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white"
                                                >
                                                  Enviar resposta
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setReplyText((p) => {
                                                      const { [c.id]: _, ...rest } = p
                                                      return rest
                                                    })
                                                  }
                                                  className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                                                >
                                                  Cancelar
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  )
                                }

                                return (
                                  <div className="space-y-3">
                                    {roots.length ? (
                                      roots.map(root => {
                                        const replies = (children.get(root.id) ?? []).slice().sort(
                                          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                                        )
                                        const hasReplies = replies.length > 0

                                        return (
                                          <div key={root.id}>
                                            {renderComment(root, false)}

                                            {hasReplies && (
                                              <details className="mt-2 group">
                                                <summary className="cursor-pointer text-xs px-2 py-1 inline-flex items-center gap-2 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                                                  Ver {replies.length} {replies.length === 1 ? "resposta" : "respostas"}
                                                  <span className="ml-1 transition-transform group-open:rotate-180">▾</span>
                                                </summary>
                                                <div className="mt-2 pl-4 border-l border-gray-200 dark:border-gray-700 space-y-2">
                                                  {replies.map(r => renderComment(r, true))}
                                                </div>
                                              </details>
                                            )}
                                          </div>
                                        )
                                      })
                                    ) : (
                                      <p className="text-sm text-gray-600 dark:text-gray-400 italic">Nenhum comentário ainda.</p>
                                    )}
                                  </div>
                                )
                              })()}
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>

          </div>
        </main>
      </div>

      {/* Dialog: Adicionar Card diretamente na coluna */}
      <Dialog open={isAddCardDialogOpen} onOpenChange={setIsAddCardDialogOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-gray-100">
              Adicionar Lead ao Estágio: {selectedStageForCard || (stages[0]?.name ?? "—")}
            </DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Preencha as informações do novo lead
            </DialogDescription>
          </DialogHeader>
          <LeadForm onSubmit={handleAddCardToStage} onCancel={() => setIsAddCardDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
