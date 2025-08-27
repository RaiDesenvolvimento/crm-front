"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface Activity {
  type: "call" | "email" | "meeting" | "task" | "note"
  title: string
  description: string
  leadName: string
  leadCompany: string
  dueDate: string
  status: "pending" | "completed" | "overdue"
  priority: "low" | "medium" | "high"
}

interface ActivityFormProps {
  onSubmit: (data: Activity) => void
  onCancel: () => void
}

export function ActivityForm({ onSubmit, onCancel }: ActivityFormProps) {
  const [formData, setFormData] = useState<Activity>({
    type: "call",
    title: "",
    description: "",
    leadName: "",
    leadCompany: "",
    dueDate: "",
    status: "pending",
    priority: "medium",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (field: keyof Activity, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Tipo</Label>
          <Select value={formData.type} onValueChange={(value) => handleChange("type", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="call">Ligação</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="meeting">Reunião</SelectItem>
              <SelectItem value="task">Tarefa</SelectItem>
              <SelectItem value="note">Anotação</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Prioridade</Label>
          <Select value={formData.priority} onValueChange={(value) => handleChange("priority", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Baixa</SelectItem>
              <SelectItem value="medium">Média</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="title">Título</Label>
          <Input id="title" value={formData.title} onChange={(e) => handleChange("title", e.target.value)} required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="leadName">Nome do Lead</Label>
          <Input
            id="leadName"
            value={formData.leadName}
            onChange={(e) => handleChange("leadName", e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="leadCompany">Empresa</Label>
          <Input
            id="leadCompany"
            value={formData.leadCompany}
            onChange={(e) => handleChange("leadCompany", e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dueDate">Data de Vencimento</Label>
          <Input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => handleChange("dueDate", e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="completed">Concluída</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Descrição</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={3}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          Criar Atividade
        </Button>
      </div>
    </form>
  )
}
