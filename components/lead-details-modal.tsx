"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Phone, Mail, Building, Calendar, AlertCircle, User, MessageSquare, Edit, Send } from "lucide-react"

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  company: string
  position: string
  stage: string
  value: number
  source: string
  createdAt: string
  lastContact: string
  priority: "low" | "medium" | "high"
  createdBy?: string
  comments?: Array<{
    id: string
    text: string
    createdBy: string
    createdAt: string
  }>
}

interface LeadDetailsModalProps {
  lead: Lead | null
  isOpen: boolean
  onClose: () => void
  onEdit: (lead: Lead) => void
}

export function LeadDetailsModal({ lead, isOpen, onClose, onEdit }: LeadDetailsModalProps) {
  const [newComment, setNewComment] = useState("")
  const [comments, setComments] = useState(lead?.comments || [])

  if (!lead) return null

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

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "Alta"
      case "medium":
        return "Média"
      case "low":
        return "Baixa"
      default:
        return "Média"
    }
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return

    const comment = {
      id: Date.now().toString(),
      text: newComment,
      createdBy: "Usuário Atual", // Em produção, pegar do contexto de autenticação
      createdAt: new Date().toISOString(),
    }

    setComments([...comments, comment])
    setNewComment("")
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const daysSinceLastContact = Math.floor(
    (new Date().getTime() - new Date(lead.lastContact).getTime()) / (1000 * 3600 * 24),
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Detalhes do Lead</span>
            <Button onClick={() => onEdit(lead)} size="sm">
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-6">
            {/* Informações Principais */}
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{lead.name}</h3>
                  <p className="text-gray-600">{lead.position}</p>
                </div>
                <Badge className={getPriorityColor(lead.priority)}>{getPriorityLabel(lead.priority)}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{lead.company}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{lead.email}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{lead.phone}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-500">Valor do Negócio</span>
                    <p className="text-lg font-semibold text-green-600">R$ {lead.value.toLocaleString("pt-BR")}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Estágio</span>
                    <p className="text-sm font-medium">{lead.stage}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Origem</span>
                    <Badge variant="secondary">{lead.source}</Badge>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Informações de Criação e Contato */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium">Criado por</span>
                </div>
                <p className="text-sm text-gray-600">{lead.createdBy || "Sistema"}</p>
                <p className="text-xs text-gray-500">{formatDate(lead.createdAt)}</p>
              </div>

              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium">Último Contato</span>
                </div>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-600">
                    {daysSinceLastContact === 0 ? "Hoje" : `${daysSinceLastContact} dias atrás`}
                  </p>
                  {daysSinceLastContact > 7 && <AlertCircle className="w-4 h-4 text-orange-500" />}
                </div>
              </div>
            </div>

            <Separator />

            {/* Ações Rápidas */}
            <div className="flex space-x-2">
              <Button size="sm" className="flex-1">
                <Phone className="w-4 h-4 mr-2" />
                Ligar
              </Button>
              <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                <Mail className="w-4 h-4 mr-2" />
                Enviar Email
              </Button>
            </div>

            <Separator />

            {/* Sistema de Comentários */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-gray-400" />
                <h4 className="font-medium">Comentários</h4>
              </div>

              {/* Lista de Comentários */}
              <div className="space-y-3 max-h-40 overflow-y-auto">
                {comments.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Nenhum comentário ainda</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">{comment.createdBy}</span>
                        <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Adicionar Novo Comentário */}
              <div className="space-y-2">
                <Textarea
                  placeholder="Adicione um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button onClick={handleAddComment} size="sm" className="w-full">
                  <Send className="w-4 h-4 mr-2" />
                  Adicionar Comentário
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
