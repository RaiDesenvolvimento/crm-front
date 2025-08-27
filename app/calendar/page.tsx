"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  CalendarIcon,
  Clock,
  Plus,
  Bell,
  CheckCircle,
  AlertTriangle,
  User,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import {
  format,
  isToday,
  isTomorrow,
  isPast,
  differenceInDays,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns"
import { ptBR } from "date-fns/locale"

interface Task {
  id: string
  title: string
  description: string
  date: string
  time: string
  priority: "baixa" | "media" | "alta"
  status: "pendente" | "concluida" | "atrasada"
  type: "reuniao" | "ligacao" | "email" | "proposta" | "follow-up" | "outros"
  assignedTo: string
  leadName?: string
  createdBy: string
  createdAt: string
}

const mockTasks: Task[] = [
  {
    id: "1",
    title: "Reunião com João Silva",
    description: "Apresentar proposta comercial para novo cliente",
    date: "2024-01-15",
    time: "14:00",
    priority: "alta",
    status: "pendente",
    type: "reuniao",
    assignedTo: "Carlos Santos",
    leadName: "João Silva",
    createdBy: "Admin",
    createdAt: "2024-01-10T10:00:00Z",
  },
  {
    id: "2",
    title: "Follow-up Maria Costa",
    description: "Verificar interesse na proposta enviada",
    date: "2024-01-14",
    time: "10:30",
    priority: "media",
    status: "atrasada",
    type: "ligacao",
    assignedTo: "Ana Lima",
    leadName: "Maria Costa",
    createdBy: "Carlos Santos",
    createdAt: "2024-01-12T15:30:00Z",
  },
  {
    id: "3",
    title: "Enviar proposta técnica",
    description: "Elaborar e enviar proposta detalhada",
    date: "2024-01-16",
    time: "09:00",
    priority: "alta",
    status: "pendente",
    type: "proposta",
    assignedTo: "Pedro Oliveira",
    leadName: "Tech Solutions",
    createdBy: "Ana Lima",
    createdAt: "2024-01-13T11:20:00Z",
  },
]

export default function CalendarPage() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks)
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(mockTasks)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>("todos")
  const [filterPriority, setFilterPriority] = useState<string>("todos")
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    description: "",
    date: "",
    time: "",
    priority: "media",
    type: "outros",
    assignedTo: "",
    leadName: "",
  })

  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar")

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      const taskDate = parseISO(`${task.date}T${task.time}`)
      return isSameDay(taskDate, date)
    })
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(direction === "prev" ? subMonths(currentDate, 1) : addMonths(currentDate, 1))
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setNewTask({
      ...newTask,
      date: format(date, "yyyy-MM-dd"),
    })
    setIsDialogOpen(true)
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)

  // Preencher dias para completar a grade (42 dias = 6 semanas)
  const startDate = new Date(monthStart)
  startDate.setDate(startDate.getDate() - monthStart.getDay())

  const endDate = new Date(monthEnd)
  const remainingDays = 42 - (monthEnd.getDate() + monthStart.getDay())
  endDate.setDate(endDate.getDate() + remainingDays)

  const allCalendarDays = eachDayOfInterval({ start: startDate, end: endDate })

  const getTaskAlerts = () => {
    const today = new Date()
    return tasks.filter((task) => {
      const taskDate = parseISO(`${task.date}T${task.time}`)
      const daysDiff = differenceInDays(taskDate, today)
      return (daysDiff <= 1 && daysDiff >= 0 && task.status === "pendente") || task.status === "atrasada"
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "alta":
        return "bg-red-100 text-red-800 border-red-200"
      case "media":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "baixa":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "concluida":
        return "bg-green-100 text-green-800 border-green-200"
      case "atrasada":
        return "bg-red-100 text-red-800 border-red-200"
      case "pendente":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleCreateTask = () => {
    if (!newTask.title || !newTask.date || !newTask.time) return

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title!,
      description: newTask.description || "",
      date: newTask.date!,
      time: newTask.time!,
      priority: newTask.priority as "baixa" | "media" | "alta",
      status: "pendente",
      type: newTask.type as Task["type"],
      assignedTo: newTask.assignedTo || "Usuário Atual",
      leadName: newTask.leadName,
      createdBy: "Usuário Atual",
      createdAt: new Date().toISOString(),
    }

    setTasks([...tasks, task])
    setNewTask({
      title: "",
      description: "",
      date: "",
      time: "",
      priority: "media",
      type: "outros",
      assignedTo: "",
      leadName: "",
    })
    setIsDialogOpen(false)
  }

  const handleCompleteTask = (taskId: string) => {
    setTasks(tasks.map((task) => (task.id === taskId ? { ...task, status: "concluida" } : task)))
  }

  // Filtrar tarefas
  useEffect(() => {
    let filtered = tasks

    if (filterStatus !== "todos") {
      filtered = filtered.filter((task) => task.status === filterStatus)
    }

    if (filterPriority !== "todos") {
      filtered = filtered.filter((task) => task.priority === filterPriority)
    }

    setFilteredTasks(filtered)
  }, [tasks, filterStatus, filterPriority])

  // Atualizar status das tarefas atrasadas
  useEffect(() => {
    const updateOverdueTasks = () => {
      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          const taskDate = parseISO(`${task.date}T${task.time}`)
          if (isPast(taskDate) && task.status === "pendente") {
            return { ...task, status: "atrasada" }
          }
          return task
        }),
      )
    }

    updateOverdueTasks()
    const interval = setInterval(updateOverdueTasks, 60000) // Verificar a cada minuto

    return () => clearInterval(interval)
  }, [])

  const alerts = getTaskAlerts()

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendário de Tarefas</h1>
          <p className="text-gray-600">Gerencie suas tarefas e compromissos</p>
        </div>
        <div className="flex gap-2">
          <Button variant={viewMode === "calendar" ? "default" : "outline"} onClick={() => setViewMode("calendar")}>
            <CalendarIcon className="w-4 h-4 mr-2" />
            Calendário
          </Button>
          <Button variant={viewMode === "list" ? "default" : "outline"} onClick={() => setViewMode("list")}>
            Lista
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Nova Tarefa
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Criar Nova Tarefa</DialogTitle>
                <DialogDescription>
                  {selectedDate
                    ? `Tarefa para ${format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}`
                    : "Adicione uma nova tarefa ao seu calendário"}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Digite o título da tarefa"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Descreva a tarefa"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Data *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newTask.date}
                      onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Horário *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newTask.time}
                      onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Prioridade</Label>
                    <Select
                      value={newTask.priority}
                      onValueChange={(value) => setNewTask({ ...newTask, priority: value as Task["priority"] })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baixa">Baixa</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Tipo</Label>
                    <Select value={newTask.type} onValueChange={(value) => setNewTask({ ...newTask, type: value as Task["type"] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reuniao">Reunião</SelectItem>
                        <SelectItem value="ligacao">Ligação</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="proposta">Proposta</SelectItem>
                        <SelectItem value="follow-up">Follow-up</SelectItem>
                        <SelectItem value="outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="assignedTo">Responsável</Label>
                  <Input
                    id="assignedTo"
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    placeholder="Nome do responsável"
                  />
                </div>
                <div>
                  <Label htmlFor="leadName">Lead Relacionado</Label>
                  <Input
                    id="leadName"
                    value={newTask.leadName}
                    onChange={(e) => setNewTask({ ...newTask, leadName: e.target.value })}
                    placeholder="Nome do lead (opcional)"
                  />
                </div>
                <Button onClick={handleCreateTask} className="w-full">
                  Criar Tarefa
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <Bell className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Atenção!</strong> Você tem {alerts.length} tarefa(s) que precisam de atenção:
            <ul className="mt-2 space-y-1">
              {alerts.slice(0, 3).map((task) => (
                <li key={task.id} className="text-sm">
                  • {task.title} - {task.status === "atrasada" ? "Atrasada" : "Vence hoje/amanhã"}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {viewMode === "calendar" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{format(currentDate, "MMMM yyyy", { locale: ptBR })}</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                  Hoje
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigateMonth("next")}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Cabeçalho dos dias da semana */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            {/* Grade do calendário */}
            <div className="grid grid-cols-7 gap-1">
              {allCalendarDays.map((day) => {
                const dayTasks = getTasksForDate(day)
                const isCurrentMonth = isSameMonth(day, currentDate)
                const isTodayDay = isToday(day)
                const hasOverdueTasks = dayTasks.some((task) => task.status === "atrasada")
                const hasHighPriorityTasks = dayTasks.some((task) => task.priority === "alta")

                return (
                  <div
                    key={day.toISOString()}
                    className={`
                      min-h-[100px] p-2 border rounded-lg cursor-pointer transition-colors
                      ${isCurrentMonth ? "bg-white hover:bg-gray-50" : "bg-gray-50 text-gray-400"}
                      ${isTodayDay ? "border-blue-500 bg-blue-50" : "border-gray-200"}
                      ${hasOverdueTasks ? "border-red-300 bg-red-50" : ""}
                    `}
                    onClick={() => handleDateClick(day)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-medium ${isTodayDay ? "text-blue-600" : ""}`}>
                        {format(day, "d")}
                      </span>
                      {dayTasks.length > 0 && (
                        <div className="flex gap-1">
                          {hasOverdueTasks && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                          {hasHighPriorityTasks && <div className="w-2 h-2 bg-orange-500 rounded-full"></div>}
                          {dayTasks.length > 2 && <span className="text-xs text-gray-500">+{dayTasks.length - 2}</span>}
                        </div>
                      )}
                    </div>

                    {/* Tarefas do dia */}
                    <div className="space-y-1">
                      {dayTasks.slice(0, 2).map((task) => (
                        <div
                          key={task.id}
                          className={`
                            text-xs p-1 rounded truncate
                            ${
                              task.status === "atrasada"
                                ? "bg-red-100 text-red-800"
                                : task.priority === "alta"
                                  ? "bg-orange-100 text-orange-800"
                                  : task.priority === "media"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-green-100 text-green-800"
                            }
                          `}
                          title={`${task.title} - ${task.time}`}
                        >
                          {task.time} {task.title}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Visualização em Lista */}
      {viewMode === "list" && (
        <>
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtros
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div>
                  <Label>Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="concluida">Concluída</SelectItem>
                      <SelectItem value="atrasada">Atrasada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Prioridade</Label>
                  <Select value={filterPriority} onValueChange={setFilterPriority}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todas</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="baixa">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Tarefas */}
          <div className="grid gap-4">
            {filteredTasks.map((task) => {
              const taskDate = parseISO(`${task.date}T${task.time}`)
              const isTaskToday = isToday(taskDate)
              const isTaskTomorrow = isTomorrow(taskDate)
              const isOverdue = isPast(taskDate) && task.status === "pendente"

              return (
                <Card
                  key={task.id}
                  className={`${isOverdue ? "border-red-300 bg-red-50" : isTaskToday ? "border-blue-300 bg-blue-50" : ""}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{task.title}</h3>
                          <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                          <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                          {isTaskToday && <Badge className="bg-blue-100 text-blue-800">Hoje</Badge>}
                          {isTaskTomorrow && <Badge className="bg-purple-100 text-purple-800">Amanhã</Badge>}
                          {isOverdue && (
                            <Badge className="bg-red-100 text-red-800">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Atrasada
                            </Badge>
                          )}
                        </div>

                        {task.description && <p className="text-gray-600 mb-3">{task.description}</p>}

                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="w-4 h-4" />
                            {format(taskDate, "dd/MM/yyyy", { locale: ptBR })}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {task.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {task.assignedTo}
                          </div>
                          {task.leadName && (
                            <div className="flex items-center gap-1">
                              <span>Lead: {task.leadName}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {task.status === "pendente" && (
                          <Button
                            size="sm"
                            onClick={() => handleCompleteTask(task.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Concluir
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {filteredTasks.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma tarefa encontrada</h3>
                <p className="text-gray-600">Crie uma nova tarefa ou ajuste os filtros</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
