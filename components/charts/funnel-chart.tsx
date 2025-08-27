"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface FunnelChartProps {
  timeRange: string
}

const data = [
  { stage: "Novos", count: 450, percentage: 100 },
  { stage: "Qualificados", count: 320, percentage: 71 },
  { stage: "Proposta", count: 180, percentage: 40 },
  { stage: "Negociação", count: 120, percentage: 27 },
  { stage: "Fechados", count: 85, percentage: 19 },
]

const chartConfig = {
  count: {
    label: "Leads",
    color: "hsl(var(--chart-1))",
  },
}

export function FunnelChart({ timeRange }: FunnelChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Análise do Funil</CardTitle>
        <CardDescription>
          Distribuição de leads por estágio nos últimos{" "}
          {timeRange === "7d" ? "7 dias" : timeRange === "30d" ? "30 dias" : timeRange === "90d" ? "90 dias" : "ano"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="stage" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} cursor={{ fill: "rgba(0, 0, 0, 0.1)" }} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {data.map((item, index) => (
            <div key={index} className="text-center">
              <p className="text-xs text-gray-600">{item.stage}</p>
              <p className="text-sm font-medium">{item.percentage}%</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
