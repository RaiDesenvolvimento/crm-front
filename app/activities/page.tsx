"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Calendar, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { ActivityForm } from "@/components/activity-form"
import { ActivityCard } from "@/components/activity-card"
import { useTheme } from "next-themes"

interface Activity {
  id: string
  type: "call" | "email" | "meeting" | "task" | "note"
  title: string
  description: string
  leadName: string
  leadCompany: string
  dueDate: string
  status: "pending" | "completed" | "overdue"
  priority: "low" | "medium" | "high"
  createdAt: string
}

const mockActivities: Activity[] = [
  {
    id: "1",
    type: "call",
    title: "Ligação de follow-up",
    description: "Acompanhar proposta enviada na semana passada",
    leadName: "João Silva",
    leadCompany: "Tech Corp",
    dueDate: "2024-01-25",
    status: "pending",
    priority: "high",
    createdAt: "2024-01-20",
  },
  {
    id: "2",
    type: "email",
    title: "Enviar material complementar",
    description: "Enviar case studies e referências técnicas",
    leadName: "Maria Santos",
    leadCompany: "Digital Plus",
    dueDate: "2024-01-24",
    status: "completed",
    priority: "medium",
    createdAt: "2024-01-18",
  },
  {
    id: "3",
    type: "meeting",
    title: "Reunião de apresentação",
    description: "Apresentar solução completa para o cliente",
    leadName: "Pedro Costa",
    leadCompany: "Inovação Ltd",
    dueDate: "2024-01-26",
    status: "pending",
    priority: "high",
    createdAt: "2024-01-19",
  },
  {
    id: "4",
    type: "task",
    title: "Preparar proposta comercial",
    description: "Elaborar proposta detalhada com precificação",
    leadName: "Ana Oliveira",
    leadCompany: "StartUp XYZ",
    dueDate: "2024-01-23",
    status: "overdue",
    priority: "high",
    createdAt: "2024-01-15",
  },
]

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.leadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.leadCompany.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || activity.type === typeFilter
    const matchesStatus = statusFilter === "all" || activity.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })


  const handleAddActivity = (activityData: Omit<Activity, "id" | "createdAt">) => {
    const newActivity: Activity = {
      ...activityData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split("T")[0],
    }
    setActivities([...activities, newActivity])
    setIsAddDialogOpen(false)
  }

  const handleCompleteActivity = (id: string) => {
    setActivities(
      activities.map((activity) => (activity.id === id ? { ...activity, status: "completed" as const } : activity)),
    )
  }

  const pendingCount = activities.filter((a) => a.status === "pending").length
  const overdueCount = activities.filter((a) => a.status === "overdue").length
  const completedCount = activities.filter((a) => a.status === "completed").length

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
            {/* Header Section */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Atividades</h1>
                <p className="text-gray-600 mt-1">Gerencie suas tarefas e interações com leads</p>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Atividade
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Adicionar Nova Atividade</DialogTitle>
                    <DialogDescription>Crie uma nova tarefa ou agende uma interação</DialogDescription>
                  </DialogHeader>
                  <ActivityForm onSubmit={handleAddActivity} onCancel={() => setIsAddDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pendentes</p>
                      <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Atrasadas</p>
                      <p className="text-2xl font-bold text-gray-900">{overdueCount}</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Concluídas</p>
                      <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-2xl font-bold text-gray-900">{activities.length}</p>
                    </div>
                    <Calendar className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Buscar atividades..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Filtrar por tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os tipos</SelectItem>
                      <SelectItem value="call">Ligações</SelectItem>
                      <SelectItem value="email">Emails</SelectItem>
                      <SelectItem value="meeting">Reuniões</SelectItem>
                      <SelectItem value="task">Tarefas</SelectItem>
                      <SelectItem value="note">Anotações</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Filtrar por status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os status</SelectItem>
                      <SelectItem value="pending">Pendentes</SelectItem>
                      <SelectItem value="completed">Concluídas</SelectItem>
                      <SelectItem value="overdue">Atrasadas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Activities List */}
            <Tabs defaultValue="list" className="space-y-4">
              <TabsList>
                <TabsTrigger value="list">Lista</TabsTrigger>
                <TabsTrigger value="calendar">Calendário</TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredActivities.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      onComplete={() => handleCompleteActivity(activity.id)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="calendar" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Calendário de Atividades</CardTitle>
                    <CardDescription>Visualização em calendário das suas atividades</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-7 gap-2 mb-4">
                      {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                        <div key={day} className="text-center text-sm font-medium text-gray-600 p-2">
                          {day}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {Array.from({ length: 35 }, (_, i) => {
                        const day = i - 6 + new Date().getDate()
                        const hasActivity = day > 0 && day <= 31 && Math.random() > 0.7
                        return (
                          <div
                            key={i}
                            className={`aspect-square p-2 border rounded-lg ${
                              day > 0 && day <= 31 ? "bg-white" : "bg-gray-50"
                            } ${hasActivity ? "border-blue-500" : "border-gray-200"}`}
                          >
                            {day > 0 && day <= 31 && <div className="text-sm text-gray-900">{day}</div>}
                            {hasActivity && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1"></div>}
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
