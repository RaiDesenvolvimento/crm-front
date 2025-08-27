"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { SourceName, Stage } from "@/features/leads/types"
import { useStages } from "@/features/stages/hooks"

type Priority = "low" | "medium" | "high"

type LeadBase = {
  name: string
  email: string
  phone: string
  company: string
  position: string
  value: number
  source: SourceName
  createdAt?: string
  stage?: string   // exibimos nome; o page.tsx resolve o ID
  lastContact?: string
  services?: string[]
  observacao?: string
}

export interface LeadFormProps {
  initialData?: Partial<LeadBase>
  onSubmit: (data: LeadBase & { priority?: Priority }) => void
  onCancel: () => void
}

const servicesOptions = [
  "Frete Internacional",
  "Despacho Aduaneiro",
  "Armazenagem",
  "Transporte Rodoviário",
  "Seguro",
] as const

const sourceOptions = ["Website", "LinkedIn", "Google Ads", "Indicação", "Evento", "Cold Call"] as const

export function LeadForm({
  initialData,
  onSubmit,
  onCancel,
}: LeadFormProps) {
  // ====== ESTÁGIOS (direto da base) ======
  const { data: stagesApi, isLoading: isLoadingStages } = useStages()
  const stages: Stage[] = stagesApi ?? []
  const hasStages = stages.length > 0

  // ====== FORM DATA ======
  const [formData, setFormData] = useState<LeadBase>({
    name: initialData?.name ?? "",
    email: initialData?.email ?? "",
    phone: initialData?.phone ?? "",
    company: initialData?.company ?? "",
    position: initialData?.position ?? "",
    stage: initialData?.stage ?? "",
    value: typeof initialData?.value === "number" ? initialData.value : 0,
    source: (initialData?.source as SourceName) ?? ("Website" as SourceName),
    services: initialData?.services ?? [],
    observacao: initialData?.observacao ?? "",
  })

  const [errors, setErrors] = useState<Partial<Record<keyof LeadBase, string>>>({})

  useEffect(() => {
    // ao carregar estágios, se o form veio vazio de estágio, preenche com o primeiro
    if (hasStages && !formData.stage) {
      setFormData(prev => ({ ...prev, stage: stages[0].name }))
    }
  }, [hasStages, stages, formData.stage])

  const validateForm = () => {
    const newErrors: Partial<Record<keyof LeadBase, string>> = {}
    if (!formData.name.trim()) newErrors.name = "Nome é obrigatório"
    if (!formData.company.trim()) newErrors.company = "Empresa é obrigatória"
    if (formData.value < 0) newErrors.value = "Valor deve ser positivo"
    if (!formData.stage?.trim() && !isLoadingStages) newErrors.stage = "Selecione um estágio"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    onSubmit(formData)
  }

  const handleChange = <K extends keyof LeadBase>(field: K, value: LeadBase[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const toggleService = (service: string) => {
    const current = formData.services || []
    const next = current.includes(service)
      ? current.filter((s) => s !== service)
      : [...current, service]
    handleChange("services", next)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className={errors.name ? "border-red-500" : ""}
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            className={errors.email ? "border-red-500" : ""}
          />
          {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Telefone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            placeholder="(11) 99999-9999"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="company">Empresa *</Label>
          <Input
            id="company"
            value={formData.company}
            onChange={(e) => handleChange("company", e.target.value)}
            className={errors.company ? "border-red-500" : ""}
          />
          {errors.company && <p className="text-sm text-red-500">{errors.company}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="position">Cargo</Label>
          <Input
            id="position"
            value={formData.position}
            onChange={(e) => handleChange("position", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="value">Valor Estimado (R$)</Label>
          <Input
            id="value"
            type="number"
            min="0"
            value={Number.isFinite(formData.value) ? formData.value : 0}
            onChange={(e) => {
              const raw = e.target.value
              const parsed = raw === "" ? 0 : Number.parseFloat(raw)
              handleChange("value", Number.isFinite(parsed) ? (parsed as number) : 0)
            }}
            className={errors.value ? "border-red-500" : ""}
          />
          {errors.value && <p className="text-sm text-red-500">{errors.value}</p>}
        </div>

        {/* Estágio (exibimos nomes; o page resolve stageId) */}
        <div className="space-y-2">
          <Label htmlFor="stage">Estágio</Label>
          <Select
            value={formData.stage ?? ""}
            onValueChange={(value) => handleChange("stage", value)}
            disabled={isLoadingStages}
          >
            <SelectTrigger id="stage">
              <SelectValue
                placeholder={
                  isLoadingStages ? "Carregando estágios..." : "Selecione o estágio"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {stages.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.stage && <p className="text-sm text-red-500">{errors.stage}</p>}
        </div>

        {/* Origem */}
        <div className="space-y-2">
          <Label htmlFor="source">Origem</Label>
          <Select
            value={formData.source as unknown as string}
            onValueChange={(value) => handleChange("source", value as unknown as SourceName)}
          >
            <SelectTrigger id="source">
              <SelectValue placeholder="Selecione a origem" />
            </SelectTrigger>
            <SelectContent>
              {sourceOptions.map((source) => (
                <SelectItem key={source} value={source}>
                  {source}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Observação */}
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="observacao">Observação</Label>
          <Textarea
            id="observacao"
            value={formData.observacao ?? ""}
            onChange={(e) => handleChange("observacao", e.target.value)}
            placeholder="Primeiro contato, detalhes, etc."
          />
        </div>

        {/* Serviços */}
        <div className="md:col-span-2 space-y-2">
          <Label>Serviços de Interesse</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {servicesOptions.map((service) => (
              <div key={service} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={`service-${service}`}
                  checked={formData.services?.includes(service) || false}
                  onChange={() => toggleService(service)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor={`service-${service}`} className="text-sm">
                  {service}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {initialData ? "Atualizar" : "Adicionar"} Lead
        </Button>
      </div>
    </form>
  )
}
