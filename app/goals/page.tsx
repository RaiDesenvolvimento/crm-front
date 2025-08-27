"use client"

import { useMemo, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Calendar, Download, Plus, Target, TrendingUp, ArrowLeft, Filter, AlertTriangle } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { useTheme } from 'next-themes'

import type { Goal } from "@/features/goals/types"
import { useGoals, useCreateGoal, useUsers, useDepartments } from "@/features/goals/hooks"
import { useLeads } from "@/features/leads/hooks"
import { formatDateTime } from "@/lib/utils"

function toArray<T = any>(maybe: unknown): T[] {
  if (Array.isArray(maybe)) return maybe
  if (maybe && Array.isArray((maybe as any).data)) return (maybe as any).data
  if (maybe && Array.isArray((maybe as any).items)) return (maybe as any).items
  return []
}

function uniqBy<T>(arr: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>()
  const out: T[] = []
  for (const item of arr) {
    const k = key(item)
    if (k && !seen.has(k)) {
      seen.add(k)
      out.push(item)
    }
  }
  return out
}

type LeadLite = {
  id: string
  userId?: string | null
  userName?: string | null
  ownerId?: string | null
  ownerName?: string | null
  departmentId?: string | null
  departmentName?: string | null
  stage?: { id?: string; name?: string } | null
}

const goalTypes = [
  { value: "leads", label: "Novos Leads", icon: Target },
  { value: "contacts", label: "Contatos", icon: Target },
  { value: "prospecting", label: "Prospecção Ativa", icon: Target },
  { value: "proposals", label: "Envio de Propostas", icon: Target },
  { value: "deals", label: "Negócios Fechados", icon: Target },
  { value: "DEALS", label: "Negócios Fechados (DEALS)", icon: Target },
] as const

export default function GoalsPage() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  // Avoid hydration mismatch by only rendering UI after component mounts
  useEffect(() => {
    setMounted(true)
  }, [])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [filterType, setFilterType] = useState<"all" | "general" | "user" | "department">("all")
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("")

  function handleBack() {
    if (typeof window !== "undefined") {
      if (window.history.length > 1) {
        window.history.back()
      } else {
        window.location.replace("/dashboard")
      }
    }
  }

  const [newGoal, setNewGoal] = useState({
    name: "",
    type: "leads" as Goal["type"],
    target: "",
    startDate: "",
    endDate: "",
    assignedTo: "general" as Goal["assignedTo"],
    userId: "",
    departmentId: "",
  })

  /** ======= dados reais ======= */
  const { data: goalsRaw, isLoading, isError } = useGoals(
    useMemo(() => {
      return {
        assignedTo: filterType === "all" ? undefined : (filterType as Goal["assignedTo"]),
        userId: filterType === "user" && selectedUser && selectedUser !== "all" ? selectedUser : undefined,
        departmentId:
          filterType === "department" && selectedDepartment && selectedDepartment !== "all"
            ? selectedDepartment
            : undefined,
      }
    }, [filterType, selectedUser, selectedDepartment]),
  )

  // sua função de lead
  const { data: leadsRaw } = useLeads()
  const leads = toArray<LeadLite>(leadsRaw)

  // Fetch users from API
  const { data: usersRaw, isLoading: usersLoading, error: usersError } = useUsers()
  const users = toArray<{ id: string; email: string; name: string; role: string }>(usersRaw?.items || [])

  // Deriva usuários a partir dos leads (tenta vários campos comuns) - fallback
  const usersFromLeads = useMemo(() => {
    const mapped = leads
      .map((l) => {
        const id = (l.userId || l.ownerId || "") ?? ""
        const name = (l.userName || l.ownerName || "") ?? ""
        return id || name ? { id: id || name, name: name || id } : null
      })
      .filter(Boolean) as { id: string; name: string }[]
    return uniqBy(mapped, (u) => u.id)
  }, [leads])

  // Use API users if available, otherwise fallback to users from leads
  const availableUsers = users.length > 0 ? users : usersFromLeads.map(u => ({ id: u.id, name: u.name, email: '', role: '' }))

  // Fetch departments from API
  const { data: departmentsRaw, isLoading: departmentsLoading, error: departmentsError } = useDepartments()
  const departments = toArray<{ id: string; name: string; createdAt: string; updatedAt: string }>(departmentsRaw?.items || [])

  // Deriva "departamentos" a partir dos leads (se não existir, usa stage como fallback) - fallback
  const departmentsFromLeads = useMemo(() => {
    const mapped = leads
      .map((l) => {
        const id = (l.departmentId || l.stage?.id || "") ?? ""
        const name = (l.departmentName || l.stage?.name || "") ?? ""
        return id || name ? { id: id || name, name: name || id } : null
      })
      .filter(Boolean) as { id: string; name: string }[]
    return uniqBy(mapped, (d) => d.id)
  }, [leads])

  // Use API departments if available, otherwise fallback to departments from leads
  const availableDepartments = departments.length > 0 ? departments : departmentsFromLeads.map(d => ({ id: d.id, name: d.name, createdAt: '', updatedAt: '' }))

  // Conserta: garante array antes de usar .some/.map
  const goals = toArray<Goal>(goalsRaw)
  const filteredGoals = goals // já vêm filtradas pelo hook via params acima

  const createMutation = useCreateGoal()

  const handleCreateGoal = async () => {
    console.log("=== DEBUG: Iniciando criação de meta ===")
    console.log("newGoal state:", newGoal)

    if (!newGoal.name || !newGoal.target || !newGoal.startDate || !newGoal.endDate) {
      console.log("=== DEBUG: Validação falhou ===")
      console.log("name:", newGoal.name)
      console.log("target:", newGoal.target)
      console.log("startDate:", newGoal.startDate)
      console.log("endDate:", newGoal.endDate)
      alert("Preencha todos os campos obrigatórios")
      return
    }

    // Validação adicional para metas de usuário específico
    if (newGoal.assignedTo === "user" && !newGoal.userId) {
      console.log("=== DEBUG: Validação de usuário falhou ===")
      console.log("userId:", newGoal.userId)
      alert("Para metas de usuário específico, selecione um usuário")
      return
    }

    const payload = {
      name: newGoal.name,
      type: newGoal.type,
      target: Number(newGoal.target),
      startDate: newGoal.startDate,
      endDate: newGoal.endDate,
      assignedTo: newGoal.assignedTo,
      userId: newGoal.assignedTo === "user" ? newGoal.userId || undefined : undefined,
      departmentId: newGoal.assignedTo === "department" ? newGoal.departmentId || undefined : undefined,
    }

    console.log("=== DEBUG: Payload preparado ===")
    console.log("payload:", payload)

    try {
      console.log("=== DEBUG: Enviando requisição ===")
      await createMutation.mutateAsync(payload)
      console.log("=== DEBUG: Requisição bem-sucedida ===")

      setNewGoal({
        name: "",
        type: "leads",
        target: "",
        startDate: "",
        endDate: "",
        assignedTo: "general",
        userId: "",
        departmentId: "",
      })
      setIsDialogOpen(false)
    } catch (error) {
      console.error("=== DEBUG: Erro na requisição ===")
      console.error("error:", error)
      alert("Erro ao criar meta. Verifique o console para mais detalhes.")
    }
  }

  const getStatusColor = (status: Goal["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "overdue":
        return "bg-red-500"
      default:
        return "bg-blue-500"
    }
  }

  const getStatusText = (status: Goal["status"]) => {
    switch (status) {
      case "completed":
        return "Concluída"
      case "overdue":
        return "Atrasada"
      default:
        return "Ativa"
    }
  }

  const getDaysRemaining = (endDate: string) => {
    if (!endDate) return 0
    const today = new Date()
    const end = new Date(endDate)
    const diffTime = end.getTime() - today.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const isDeadlineNear = (endDate: string, status: Goal["status"]) => {
    if (status === "completed") return false
    const daysRemaining = getDaysRemaining(endDate)
    return daysRemaining <= 5 && daysRemaining >= 0
  }

  const isOverdue = (endDate: string, status: Goal["status"]) => {
    if (status === "completed") return false
    return getDaysRemaining(endDate) < 0
  }

  const conversionAnalysis = useMemo(() => {
    const norm = (s?: string) => (s || "").toLowerCase()
    const counts = leads.reduce(
      (acc, l) => {
        const n = norm(l.stage?.name)
        acc[n] = (acc[n] ?? 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const leadsCount = counts[norm("Leads")] ?? 0
    const contatos = counts[norm("Contatos")] ?? counts[norm("Contato")] ?? 0
    const prospec = counts[norm("Prospecção")] ?? counts[norm("Prospeccao")] ?? 0
    const propostas = counts[norm("Proposta")] ?? counts[norm("Propostas")] ?? 0
    const fechados = counts[norm("Fechado")] ?? counts[norm("Ganho")] ?? 0

    const pct = (num: number, den: number) => (den > 0 ? Math.round((num / den) * 100) : 0)

    return {
      leadsToContacts: pct(contatos, leadsCount),
      contactsToProspecting: pct(prospec, Math.max(contatos, 1)),
      prospectingToProposals: pct(propostas, Math.max(prospec, 1)),
      proposalsToDeals: pct(fechados, Math.max(propostas, 1)),
    }
  }, [leads])

  // Don't render theme-dependent content until component mounts on client
  if (!mounted) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-16 border-b bg-white dark:bg-gray-900"></div>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto space-y-6">
              {/* Skeleton loader for goals content */}
              <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="h-48 bg-gray-200 dark:bg-gray-800 rounded"></div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-16 border-b bg-white dark:bg-gray-900"></div>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto space-y-6">
              <p>Carregando metas...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-16 border-b bg-white dark:bg-gray-900"></div>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto space-y-6">
              <p className="text-red-600 dark:text-red-400">Erro ao carregar metas.</p>
            </div>
          </main>
        </div>
      </div>
    )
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

        <main className="flex-1 overflow-y-auto p-4">
          <div className="mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Button variant="ghost" onClick={handleBack} className="h-9">
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Voltar
                </Button>

                <div>
                  <h1 className="text-3xl font-bold text-foreground">Metas Pessoais</h1>
                  <p className="text-muted-foreground">Defina e acompanhe suas metas de vendas</p>
                </div>
              </div>

              <div className="flex gap-2">
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => alert("Relatório PDF gerado com sucesso!")}>
                  <Download className="w-4 h-4 mr-2" />
                  PDF
                </Button>
                <Button variant="outline" onClick={() => alert("Relatório Excel gerado com sucesso!")}>
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Nova Meta
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md bg-gray-100 dark:bg-gray-800">
                    <DialogHeader>
                      <DialogTitle>Criar Nova Meta</DialogTitle>
                      <DialogDescription>Defina uma nova meta para acompanhar seu desempenho</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Nome da Meta</Label>
                        <Input
                          id="name"
                          value={newGoal.name}
                          onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                          placeholder="Ex: Meta de Leads Janeiro"
                        />
                      </div>

                      <div>
                        <Label htmlFor="type">Tipo de Meta</Label>
                        <Select
                          value={newGoal.type}
                          onValueChange={(value) => setNewGoal({ ...newGoal, type: value as Goal["type"] })}
                        >
                          <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                            {goalTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="assignedTo">Atribuir Para</Label>
                        <Select
                          value={newGoal.assignedTo}
                          onValueChange={(value) =>
                            setNewGoal({ ...newGoal, assignedTo: value as Goal["assignedTo"], userId: "", departmentId: "" })
                          }
                        >
                          <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                            <SelectItem value="general">Geral</SelectItem>
                            <SelectItem value="user">
                              Usuário Específico
                            </SelectItem>
                            <SelectItem value="department" disabled={availableDepartments.length === 0}>
                              Setor Específico {availableDepartments.length === 0 ? "(sem dados)" : ""}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {newGoal.assignedTo === "user" && (
                        <div>
                          <Label htmlFor="userId">Usuário</Label>
                          <Select
                            value={newGoal.userId}
                            onValueChange={(value) => setNewGoal({ ...newGoal, userId: value })}
                          >
                            <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                              <SelectValue placeholder={usersLoading ? "Carregando usuários..." : "Selecione um usuário"} />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                              {availableUsers.map((user) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.name} {user.email && `(${user.email})`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {usersError && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                              Erro ao carregar usuários. Usando dados locais como fallback.
                            </p>
                          )}
                        </div>
                      )}

                                            {newGoal.assignedTo === "department" && (
                        <div>
                          <Label htmlFor="departmentId">Setor</Label>
                          <Select
                            value={newGoal.departmentId}
                            onValueChange={(v) => setNewGoal({ ...newGoal, departmentId: v })}
                          >
                            <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                              <SelectValue
                                placeholder={departmentsLoading ? "Carregando departamentos..." : availableDepartments.length ? "Selecione um setor" : "Nenhum departamento encontrado"}
                              />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                              {availableDepartments.map((dept) => (
                                <SelectItem key={dept.id} value={dept.id}>
                                  {dept.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {departmentsError && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                              Erro ao carregar departamentos. Usando dados locais como fallback.
                            </p>
                          )}
                        </div>
                      )}

                      <div>
                        <Label htmlFor="target">Meta (Quantidade)</Label>
                        <Input
                          id="target"
                          type="number"
                          value={newGoal.target}
                          onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                          placeholder="50"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="startDate">Data Inicial</Label>
                          <Input
                            id="startDate"
                            type="date"
                            value={newGoal.startDate}
                            onChange={(e) => setNewGoal({ ...newGoal, startDate: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="endDate">Data Final</Label>
                          <Input
                            id="endDate"
                            type="date"
                            value={newGoal.endDate}
                            onChange={(e) => setNewGoal({ ...newGoal, endDate: e.target.value })}
                          />
                        </div>
                      </div>
                      <Button onClick={handleCreateGoal} className="w-full" disabled={createMutation.isPending}>
                        {createMutation.isPending ? "Criando..." : "Criar Meta"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Filtros */}
            <Card className="bg-gray-100 dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filtros
                </CardTitle>
                <CardDescription>Filtre as metas por usuário, setor ou visualize todas</CardDescription>
              </CardHeader>
              <CardContent className="bg-gray-100 dark:bg-gray-800">
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <Label htmlFor="filterType">Tipo de Filtro</Label>
                    <Select
                      value={filterType}
                      onValueChange={(value: typeof filterType) => {
                        setFilterType(value)
                        setSelectedUser("")
                        setSelectedDepartment("")
                      }}
                    >
                      <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectItem value="all">Todas as Metas</SelectItem>
                        <SelectItem value="general">Metas Gerais</SelectItem>
                        <SelectItem value="user" disabled={availableUsers.length === 0}>
                          Por Usuário {availableUsers.length === 0 ? "(sem dados)" : ""}
                        </SelectItem>
                        <SelectItem value="department" disabled={availableDepartments.length === 0}>
                          Por Setor {availableDepartments.length === 0 ? "(sem dados)" : ""}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {filterType === "user" && (
                    <div className="flex-1 min-w-[200px]">
                      <Label htmlFor="userFilter">Usuário</Label>
                      <Select value={selectedUser} onValueChange={setSelectedUser}>
                        <SelectTrigger>
                          <SelectValue placeholder={availableUsers.length ? "Todos os usuários" : "Nenhum usuário encontrado"} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos os usuários</SelectItem>
                          {availableUsers.map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {filterType === "department" && (
                    <div className="flex-1 min-w-[200px]">
                      <Label htmlFor="departmentFilter">Setor</Label>
                      <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={availableDepartments.length ? "Todos os setores" : "Nenhum departamento encontrado"}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos os setores</SelectItem>
                          {availableDepartments.map((dept) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Alertas de prazo */}
            {filteredGoals.length > 0 &&
              filteredGoals.some(
                (goal) => isDeadlineNear(goal.endDate, goal.status) || isOverdue(goal.endDate, goal.status),
              ) && (
                <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
                      <AlertTriangle className="w-5 h-5" />
                      Alertas de Prazo
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {filteredGoals.map((goal) => {
                        const daysRemaining = getDaysRemaining(goal.endDate)
                        const nearDeadline = isDeadlineNear(goal.endDate, goal.status)
                        const overdue = isOverdue(goal.endDate, goal.status)
                        if (!nearDeadline && !overdue) return null

                        return (
                          <div
                            key={goal.id}
                            className={`flex items-center justify-between p-3 rounded-lg ${overdue
                                ? "bg-red-100 border border-red-200 dark:bg-red-950/20 dark:border-red-800"
                                : "bg-yellow-100 border border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800"
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <AlertTriangle className={`w-4 h-4 ${overdue ? "text-red-600 dark:text-red-400" : "text-yellow-600 dark:text-yellow-400"}`} />
                              <div>
                                <p className={`font-medium ${overdue ? "text-red-800 dark:text-red-200" : "text-yellow-800 dark:text-yellow-200"}`}>{goal.name}</p>
                                <p className={`text-sm ${overdue ? "text-red-600 dark:text-red-400" : "text-yellow-600 dark:text-yellow-400"}`}>
                                  {overdue ? `Atrasada há ${Math.abs(daysRemaining)} dias` : `${daysRemaining} dias restantes`}
                                  {goal.assignedTo === "user" && (goal as any).userName && ` • ${(goal as any).userName}`}
                                  {goal.assignedTo === "department" &&
                                    (goal as any).departmentName &&
                                    ` • ${(goal as any).departmentName}`}
                                </p>
                              </div>
                            </div>
                            <Badge variant={overdue ? "destructive" : "secondary"}>
                              {overdue ? "Atrasada" : "Prazo próximo"}
                            </Badge>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

            {/* Análise de conversão (dos leads reais) */}
            <Card className="bg-gray-100 dark:bg-gray-800">
              <CardHeader className="bg-gray-100 dark:bg-gray-800">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Análise de Conversão do Pipeline
                </CardTitle>
                <CardDescription>Taxa de conversão entre os estágios do funil (baseada nos leads)</CardDescription>
              </CardHeader>
              <CardContent className="bg-gray-100 dark:bg-gray-800">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{conversionAnalysis.leadsToContacts}%</div>
                    <div className="text-sm text-muted-foreground">Leads → Contatos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{conversionAnalysis.contactsToProspecting}%</div>
                    <div className="text-sm text-muted-foreground">Contatos → Prospecção</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{conversionAnalysis.prospectingToProposals}%</div>
                    <div className="text-sm text-muted-foreground">Prospecção → Propostas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{conversionAnalysis.proposalsToDeals}%</div>
                    <div className="text-sm text-muted-foreground">Propostas → Fechamento</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grid de metas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGoals.map((goal) => {
                const current = Number((goal as any).current ?? 0)
                const target = Math.max(Number((goal as any).target ?? 0), 1)
                const progress = (current / target) * 100

                const goalType = goalTypes.find((t) => t.value === goal.type)
                const Icon = goalType?.icon || Target

                const daysRemaining = getDaysRemaining(goal.endDate)
                const nearDeadline = isDeadlineNear(goal.endDate, goal.status)
                const overdue = isOverdue(goal.endDate, goal.status)

                return (
                  <Card
                    key={goal.id}
                    className={`${overdue
                        ? "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20"
                        : nearDeadline
                          ? "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20"
                          : ""
                      }`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Icon className="w-5 h-5" />
                          {goal.name}
                          {(nearDeadline || overdue) && (
                            <AlertTriangle className={`w-4 h-4 ${overdue ? "text-red-500" : "text-yellow-500"}`} />
                          )}
                        </CardTitle>
                        <Badge className={getStatusColor(goal.status)}>{getStatusText(goal.status)}</Badge>
                      </div>
                      <CardDescription>
                        {goalType?.label} • {formatDateTime(goal.startDate)} até {formatDateTime(goal.endDate)}
                        <div className="mt-1">
                          {goal.assignedTo === "general" && (
                            <Badge variant="outline" className="text-xs">
                              Geral
                            </Badge>
                          )}
                          {goal.assignedTo === "user" && (goal as any).userName && (
                            <Badge variant="outline" className="text-xs">👤 {(goal as any).userName}</Badge>
                          )}
                          {goal.assignedTo === "department" && (goal as any).departmentName && (
                            <Badge variant="outline" className="text-xs">🏢 {(goal as any).departmentName}</Badge>
                          )}
                        </div>
                        {goal.status !== "completed" && (
                          <div
                            className={`mt-1 text-sm font-medium ${overdue
                                ? "text-red-600 dark:text-red-400"
                                : nearDeadline
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-muted-foreground"
                              }`}
                          >
                            {overdue
                              ? `Atrasada há ${Math.abs(daysRemaining)} dias`
                              : daysRemaining === 0
                                ? "Vence hoje!"
                                : daysRemaining === 1
                                  ? "Vence amanhã"
                                  : `${daysRemaining} dias restantes`}
                          </div>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-2xl font-bold">{current}</span>
                          <span className="text-muted-foreground">de {target}</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="text-sm text-muted-foreground">{progress.toFixed(1)}% concluído</div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Metas Ativas</p>
                      <p className="text-2xl font-bold">{filteredGoals.filter((g) => g.status === "active").length}</p>
                    </div>
                    <Target className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Metas Concluídas</p>
                      <p className="text-2xl font-bold">{filteredGoals.filter((g) => g.status === "completed").length}</p>
                    </div>
                    <Badge className="w-8 h-8 bg-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Taxa de Sucesso</p>
                      <p className="text-2xl font-bold">
                        {filteredGoals.length > 0
                          ? (
                            (filteredGoals.filter((g) => g.status === "completed").length / filteredGoals.length) *
                            100
                          ).toFixed(0)
                          : 0}
                        %
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Progresso Médio</p>
                      <p className="text-2xl font-bold">
                        {filteredGoals.length > 0
                          ? (
                            (filteredGoals.reduce((acc, goal) => {
                              const current = Number((goal as any).current ?? 0)
                              const target = Math.max(Number((goal as any).target ?? 0), 1)
                              return acc + current / target
                            }, 0) /
                              filteredGoals.length) *
                            100
                          ).toFixed(0)
                          : 0}
                        %
                      </p>
                    </div>
                    <Calendar className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
