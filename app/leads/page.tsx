"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2, Building, Mail, Phone } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { LeadForm } from "@/components/lead-form"
import { useTheme } from "next-themes"
import { useCreateLead, useDeleteLead, useLeads, useUpdateLead } from "@/features/leads/hooks"

/* ===================== Tipos que sua API retorna ===================== */
type ApiStage = {
  id: string
  boardId: string
  name: string
  key: string
  color: string      // ex: "BG_GREEN_500"
  textColor: string  // ex: "TEXT_GREEN_700"
  bgColor: string    // ex: "BG_GREEN_50"
  order: number
  createdAt: string
  updatedAt: string
}

type ApiLead = {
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
  updatedAt: string
  ultimoContato?: string | null
  stageId?: string | null
  stage?: ApiStage | null
}

/* ========= Shape mínimo do Lead "UI" (quando o hook entregar esse formato) ========= */
type LeadUIShape = {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  company?: string | null
  position?: string | null
  value?: number | string | null
  source?: string | null
  services?: string[]
  observacao?: string | null
  createdAt?: string
  lastContact?: string | null
  stage?: string | { name?: string } | null
  stageId?: string | null
}

/* ===================== Type guards ===================== */
function isApiLead(x: any): x is ApiLead {
  return x && typeof x === "object" && "id" in x && "nome" in x
}
function isLeadUI(x: any): x is LeadUIShape {
  return x && typeof x === "object" && "id" in x && "name" in x && !("nome" in x)
}
function isPageLike(x: any): x is { items: unknown } {
  return x && typeof x === "object" && "items" in x
}

/* ===================== Conversores ===================== */
// Converte tokens "BG_GREEN_50" / "TEXT_GREEN_700" => "bg-green-50" / "text-green-700"
function tokenToTw(token?: string | null) {
  const s = (token ?? "").toLowerCase()
  if (!s) return ""
  if (s.startsWith("bg_")) return ("bg-" + s.slice(3)).replace(/_/g, "-")
  if (s.startsWith("text_")) return ("text-" + s.slice(5)).replace(/_/g, "-")
  return s.replace(/_/g, "-")
}
function humanizeOrigem(v?: string | null) {
  if (!v) return "Sem origem"
  const label = v.toLowerCase().replace(/_/g, " ")
  return label.charAt(0).toUpperCase() + label.slice(1)
}
function stageBadgeClasses(stage?: ApiStage | null) {
  const bg = tokenToTw(stage?.bgColor) || "bg-gray-100 dark:bg-gray-800"
  const tx = tokenToTw(stage?.textColor) || "text-gray-800 dark:text-gray-200"
  return `${bg} ${tx} border border-gray-200 dark:border-gray-700`
}

// Mapeia um LeadUI para ApiLead (quando o hook não trouxe no formato da API)
function uiToApi(l: LeadUIShape): ApiLead {
  // não inventamos stage visual aqui; deixamos nulo para cair nos defaults da UI
  const now = new Date().toISOString()
  const valorNum =
    typeof l.value === "number" ? l.value :
    typeof l.value === "string" ? Number(l.value) :
    0
  return {
    id: l.id,
    nome: l.name ?? "",
    email: l.email ?? null,
    telefone: l.phone ?? null,
    empresa: l.company ?? null,
    cargo: l.position ?? null,
    valorEstimado: Number.isFinite(valorNum) ? valorNum : 0,
    origem: l.source ?? null,
    observacao: l.observacao ?? null,
    servicos: l.services ?? [],
    createdAt: l.createdAt ?? now,
    updatedAt: now,
    ultimoContato: l.lastContact ?? null,
    stageId: l.stageId ?? null,
    stage: null,
  }
}

/* Normaliza qualquer retorno do hook para ApiLead[] com segurança de tipos */
function normalizeLeads(data: unknown): ApiLead[] {
  if (!data) return []
  if (Array.isArray(data)) {
    if (data.every(isApiLead)) return data
    if (data.every(isLeadUI)) return (data as LeadUIShape[]).map(uiToApi)
    return []
  }
  if (isPageLike(data)) {
    const items: unknown = (data as any).items
    if (Array.isArray(items)) {
      if (items.every(isApiLead)) return items as ApiLead[]
      if (items.every(isLeadUI)) return (items as LeadUIShape[]).map(uiToApi)
    }
  }
  return []
}

// Mapeia ApiLead -> initialData do LeadForm
function toLeadFormInitial(l: ApiLead) {
  return {
    id: l.id,
    name: l.nome ?? "",
    email: l.email ?? "",
    phone: l.telefone ?? "",
    company: l.empresa ?? "",
    position: l.cargo ?? "",
    value: l.valorEstimado ?? 0,
    stage: l.stage?.name ?? "",   // o form usa NOME; no submit transformamos em stageId
    source: l.origem ?? "",
    services: l.servicos ?? [],
    observacao: l.observacao ?? "",
    createdAt: l.createdAt,
    lastContact: l.ultimoContato ?? undefined,
  }
}

/* ===================== Página ===================== */
export default function LeadsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [stageFilterId, setStageFilterId] = useState<string>("all")   // filtra por stageId
  const [sourceFilter, setSourceFilter] = useState<string>("all")     // filtra por origem crua
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<ApiLead | null>(null)

  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  const { data, isLoading, isError } = useLeads({ page: 1, perPage: 10 })
  const createLeadMutation = useCreateLead()
  const updateLeadMutation = useUpdateLead()
  const deleteLeadMutation = useDeleteLead()

  // ✅ agora SEM erro de tipo:
  const apiLeads: ApiLead[] = useMemo(() => normalizeLeads(data), [data])

  // Estágios dinâmicos a partir do que veio nos leads
  const stageOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>()
    for (const l of apiLeads) {
      if (l.stage?.id) map.set(l.stage.id, { id: l.stage.id, name: l.stage.name })
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  }, [apiLeads])

  // Origens dinâmicas
  const sourceOptions = useMemo(() => {
    const set = new Set<string | null>()
    for (const l of apiLeads) set.add(l.origem ?? null)
    return Array.from(set.values()).sort((a, b) =>
      humanizeOrigem(a).localeCompare(humanizeOrigem(b), "pt-BR")
    )
  }, [apiLeads])

  // Filtro + busca
  const filteredLeads = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    return apiLeads.filter((l) => {
      const matchesSearch =
        (l.nome ?? "").toLowerCase().includes(q) ||
        (l.empresa ?? "").toLowerCase().includes(q) ||
        (l.email ?? "").toLowerCase().includes(q)

      const matchesStage =
        stageFilterId === "all" || (l.stageId ?? l.stage?.id) === stageFilterId

      const matchesSource =
        sourceFilter === "all"
          ? true
          : (sourceFilter === "__NONE__" ? (l.origem == null) : l.origem === sourceFilter)

      return matchesSearch && matchesStage && matchesSource
    })
  }, [apiLeads, searchTerm, stageFilterId, sourceFilter])

  // CREATE -> mapeia dados do form (UI) para payload da API
  const handleAddLead = (form: any) => {
    const foundStage = stageOptions.find((s) => s.name.toLowerCase() === String(form.stage ?? "").toLowerCase())
    const payload = {
      nome: form.name,
      email: form.email,
      telefone: form.phone,
      empresa: form.company,
      cargo: form.position,
      valorEstimado: Number(form.value ?? 0),
      origem: form.source || null,
      observacao: form.observacao ?? null,
      servicos: form.services ?? [],
      createdAt: form.createdAt,
      ultimoContato: form.lastContact ?? null,
      stageId: foundStage?.id ?? null,        // ✅ envia stageId
    }
    createLeadMutation.mutate(payload as any, {
      onSuccess: () => setIsAddDialogOpen(false),
    })
  }

  // UPDATE
  const handleEditLead = (form: any) => {
    if (!editingLead) return
    const foundStage = stageOptions.find((s) => s.name.toLowerCase() === String(form.stage ?? "").toLowerCase())
    const input = {
      nome: form.name,
      email: form.email,
      telefone: form.phone,
      empresa: form.company,
      cargo: form.position,
      valorEstimado: Number(form.value ?? 0),
      origem: form.source || null,
      observacao: form.observacao ?? null,
      servicos: form.services ?? [],
      createdAt: form.createdAt,
      ultimoContato: form.lastContact ?? null,
      stageId: foundStage?.id ?? editingLead.stageId ?? null,
    }
    updateLeadMutation.mutate(
      { id: editingLead.id, input } as any,
      { onSuccess: () => setEditingLead(null) }
    )
  }

  // DELETE
  const handleDeleteLead = (id: string) => {
    deleteLeadMutation.mutate({ id } as any)
  }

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

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Gestão de Leads</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Tudo vindo direto da API (estágios, origens e dados)</p>
              </div>

              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Lead
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl dark:bg-gray-900 dark:text-gray-100">
                  <DialogHeader>
                    <DialogTitle className="dark:text-gray-100">Adicionar Novo Lead</DialogTitle>
                    <DialogDescription className="dark:text-gray-400">
                      Preencha as informações do novo lead
                    </DialogDescription>
                  </DialogHeader>
                  <LeadForm onSubmit={handleAddLead} onCancel={() => setIsAddDialogOpen(false)} />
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
                        placeholder="Buscar por nome, empresa ou email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Estágios dinâmicos (por ID) */}
                  <Select value={stageFilterId} onValueChange={setStageFilterId}>
                    <SelectTrigger className="w-full md:w-56 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100">
                      <SelectValue placeholder="Filtrar por estágio" />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-gray-900 dark:text-gray-100 dark:border-gray-800">
                      <SelectItem value="all">Todos os estágios</SelectItem>
                      {stageOptions.map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Origens dinâmicas */}
                  <Select value={sourceFilter} onValueChange={setSourceFilter}>
                    <SelectTrigger className="w-full md:w-56 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100">
                      <SelectValue placeholder="Filtrar por origem" />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-gray-900 dark:text-gray-100 dark:border-gray-800">
                      <SelectItem value="all">Todas as origens</SelectItem>
                      {sourceOptions.map((o) => (
                        <SelectItem key={o ?? "__NONE__"} value={o ?? "__NONE__"}>
                          {humanizeOrigem(o)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tabela */}
            <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-gray-100">Lista de Leads</CardTitle>
                {isLoading ? (
                  <CardDescription className="text-gray-600 dark:text-gray-400">Carregando...</CardDescription>
                ) : isError ? (
                  <CardDescription className="text-red-600 dark:text-red-400">Erro ao carregar leads</CardDescription>
                ) : (
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {filteredLeads.length} lead(s) encontrado(s)
                  </CardDescription>
                )}
              </CardHeader>

              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 dark:border-gray-800">
                      <TableHead className="text-gray-700 dark:text-gray-300">Nome</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Empresa</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Contato</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Estágio</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Valor</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Origem</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300 min-w-[220px]">Serviços</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Último Contato</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Ações</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {isLoading && (
                      <TableRow>
                        <TableCell colSpan={9} className="text-gray-700 dark:text-gray-300">
                          Carregando...
                        </TableCell>
                      </TableRow>
                    )}

                    {!isLoading && filteredLeads.map((lead) => (
                      <TableRow key={lead.id} className="border-gray-200 dark:border-gray-800">
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{lead.nome}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{lead.cargo ?? "—"}</p>
                          </div>
                        </TableCell>

                        <TableCell className="font-medium text-gray-900 dark:text-gray-100">
                          {lead.empresa ?? "—"}
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm text-gray-900 dark:text-gray-100 flex items-center gap-1">
                              <Mail className="w-4 h-4 text-gray-500" /> {lead.email ?? "—"}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                              <Phone className="w-4 h-4 text-gray-500" /> {lead.telefone ?? "—"}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge className={stageBadgeClasses(lead.stage ?? null)}>
                            {lead.stage?.name ?? "—"}
                          </Badge>
                        </TableCell>

                        <TableCell className="font-medium text-gray-900 dark:text-gray-100">
                          {typeof lead.valorEstimado === "number"
                            ? `R$ ${lead.valorEstimado.toLocaleString("pt-BR")}`
                            : "—"}
                        </TableCell>

                        <TableCell className="text-gray-900 dark:text-gray-100">
                          {humanizeOrigem(lead.origem)}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[280px]">
                            {(lead.servicos ?? []).length > 0 ? (
                              (lead.servicos ?? []).map((service, i) => (
                                <Badge
                                  key={`${lead.id}-srv-${i}`}
                                  variant="secondary"
                                  className="text-xs bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
                                >
                                  {service}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-sm text-gray-500 dark:text-gray-400">Nenhum serviço</span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="text-gray-900 dark:text-gray-100">
                          {lead.ultimoContato ? new Date(lead.ultimoContato).toLocaleDateString("pt-BR") : "Nunca"}
                        </TableCell>

                        <TableCell>
                          <div className="flex space-x-2">
                            <Dialog
                              open={editingLead?.id === lead.id}
                              onOpenChange={(open) => !open && setEditingLead(null)}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
                                  onClick={() => setEditingLead(lead)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl dark:bg-gray-900 dark:text-gray-100">
                                <DialogHeader>
                                  <DialogTitle className="dark:text-gray-100">Editar Lead</DialogTitle>
                                  <DialogDescription className="dark:text-gray-400">
                                    Atualize as informações do lead
                                  </DialogDescription>
                                </DialogHeader>
                                {editingLead && (
                                  <LeadForm
                                    initialData={toLeadFormInitial(editingLead)}
                                    onSubmit={handleEditLead}
                                    onCancel={() => setEditingLead(null)}
                                  />
                                )}
                              </DialogContent>
                            </Dialog>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteLead(lead.id)}
                              disabled={deleteLeadMutation.isPending}
                              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
