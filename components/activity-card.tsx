"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Phone, Mail, Calendar, CheckCircle, MessageSquare, Clock, Building, User } from "lucide-react"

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

interface ActivityCardProps {
  activity: Activity
  onComplete: () => void
}

export function ActivityCard({ activity, onComplete }: ActivityCardProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "call":
        return Phone
      case "email":
        return Mail
      case "meeting":
        return Calendar
      case "task":
        return CheckCircle
      case "note":
        return MessageSquare
      default:
        return Clock
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-blue-100 text-blue-800"
      case "overdue":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "call":
        return "Ligação"
      case "email":
        return "Email"
      case "meeting":
        return "Reunião"
      case "task":
        return "Tarefa"
      case "note":
        return "Anotação"
      default:
        return type
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Concluída"
      case "pending":
        return "Pendente"
      case "overdue":
        return "Atrasada"
      default:
        return status
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "Alta"
      case "medium":
        return "Média"
      case "low":
        return "Baixa"
      default:
        return priority
    }
  }

  const Icon = getActivityIcon(activity.type)
  const isOverdue = new Date(activity.dueDate) < new Date() && activity.status === "pending"

  return (
    <Card className={`${isOverdue ? "border-red-200 bg-red-50" : "bg-white"}`}>
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <Icon className="w-5 h-5 text-gray-600" />
              <div>
                <h4 className="font-medium text-gray-900">{activity.title}</h4>
                <p className="text-sm text-gray-600">{getTypeLabel(activity.type)}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Badge className={getPriorityColor(activity.priority)}>{getPriorityLabel(activity.priority)}</Badge>
              <Badge className={getStatusColor(activity.status)}>{getStatusLabel(activity.status)}</Badge>
            </div>
          </div>

          {/* Description */}
          {activity.description && <p className="text-sm text-gray-600">{activity.description}</p>}

          {/* Lead Info */}
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span>{activity.leadName}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Building className="w-4 h-4" />
              <span>{activity.leadCompany}</span>
            </div>
          </div>

          {/* Due Date */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Vencimento: {new Date(activity.dueDate).toLocaleDateString("pt-BR")}</span>
            </div>
            {activity.status === "pending" && (
              <Button size="sm" onClick={onComplete} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 mr-1" />
                Concluir
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
