"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Clock } from "lucide-react"

interface PerformanceMetricsProps {
  timeRange: string
}

export function PerformanceMetrics({ timeRange }: PerformanceMetricsProps) {
  const metrics = [
    {
      title: "Tempo Médio no Estágio",
      stages: [
        { name: "Novo → Qualificado", days: 3.2, trend: -0.5 },
        { name: "Qualificado → Proposta", days: 7.8, trend: 1.2 },
        { name: "Proposta → Negociação", days: 5.4, trend: -2.1 },
        { name: "Negociação → Fechado", days: 12.6, trend: -3.8 },
      ],
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance por Estágio</CardTitle>
        <CardDescription>Análise detalhada do tempo de permanência em cada etapa</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {metrics[0].stages.map((stage, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{stage.name}</p>
                  <p className="text-xs text-gray-600">{stage.days} dias em média</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {stage.trend > 0 ? (
                  <TrendingUp className="w-4 h-4 text-red-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-green-500" />
                )}
                <span className={`text-sm ${stage.trend > 0 ? "text-red-500" : "text-green-500"}`}>
                  {Math.abs(stage.trend)}d
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Alertas de Performance</h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Badge variant="destructive" className="text-xs">
                Atenção
              </Badge>
              <span className="text-sm text-gray-600">12 leads há mais de 7 dias em "Proposta"</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                Info
              </Badge>
              <span className="text-sm text-gray-600">Taxa de conversão Novo→Qualificado: 71%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
