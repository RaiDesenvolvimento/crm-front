"use client"

import type React from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building } from "lucide-react"
import { LeadComment, SourceName, StageName } from "@/features/leads/types"

type Priority = "low" | "medium" | "high"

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

  /** ➕ acrescente estes dois: */
  stageId?: string
  stageName?: string

  priority?: Priority
  comments?: LeadComment[]
}

interface LeadCardProps {
  lead: Lead
  onDragStart: () => void
  onClick: () => void
}

export function LeadCard({ lead, onDragStart, onClick }: LeadCardProps) {

const getPriorityLabel = (priority?: Priority) => {
  switch (priority) {
    case 'high':
      return 'Alta';
    case 'medium':
      return 'Média';
    case 'low':
      return 'Baixa';
    default:
      return 'Não definida'; 
  }
};

  const getPriorityColor = (priority?: Priority) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800'; 
  }
};

  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (onClick && typeof onClick === "function") {
      onClick()
    }
  }

  const handleDragStart = (e: React.DragEvent) => {
    onDragStart()
  }

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow bg-white border border-gray-200"
      draggable
      onDragStart={handleDragStart}
      onClick={handleCardClick}
    >
      <CardContent>
        <div className="space-y-3">
       <div className="flex items-start justify-between">
  <div className="flex-1">
    <h4 className="font-medium text-gray-900 text-sm">{lead.name}</h4>
    <p className="text-xs text-gray-600 font-medium">{lead.position}</p>
  </div>
  <Badge className={getPriorityColor(lead.priority || 'low')}>
    {getPriorityLabel(lead.priority || 'low')}
  </Badge>
</div>

          {/* Company */}
          <div className="flex items-center space-x-2">
            <Building className="w-3 h-3 text-gray-400" />
            <span className="text-lx text-gray-600 font-medium">{lead.company}</span>
          </div>

          {/* Created By */}
          {lead.createdBy && (
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-600">Criado por: {lead.createdBy}</p>
            </div>
          )}

          {/* Comments */}
          {lead.comments && lead.comments.length > 0 && (
            <div className="pt-2 border-t border-gray-100">
              <h5 className="font-medium text-gray-900 text-sm">Comentários</h5>
              {lead.comments.map((comment) => (
                <div key={comment.id} className="flex items-center space-x-2">
                  <span className="text-xs text-gray-600">{comment.text}</span>
                  <span className="text-xs text-gray-400">- {comment.createdBy}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
