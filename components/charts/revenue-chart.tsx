"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface RevenueChartProps {
  timeRange: string
}

const data = [
  { month: "Jan", revenue: 125000, target: 150000 },
  { month: "Fev", revenue: 142000, target: 150000 },
  { month: "Mar", revenue: 138000, target: 160000 },
  { month: "Abr", revenue: 165000, target: 160000 },
  { month: "Mai", revenue: 178000, target: 170000 },
  { month: "Jun", revenue: 195000, target: 180000 },
]

const chartConfig = {
  revenue: {
    label: "Receita Realizada",
    color: "hsl(var(--chart-1))",
  },
  target: {
    label: "Meta",
    color: "hsl(var(--chart-2))",
  },
}

export function RevenueChart({ timeRange }: RevenueChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução da Receita</CardTitle>
        <CardDescription>Comparação entre receita realizada e metas mensais</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
              />
              <ChartTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-medium">{label}</p>
                        {payload.map((entry, index) => (
                          <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: R$ {entry.value?.toLocaleString("pt-BR")}
                          </p>
                        ))}
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area
                type="monotone"
                dataKey="target"
                stackId="1"
                stroke="var(--color-target)"
                fill="var(--color-target)"
                fillOpacity={0.3}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stackId="2"
                stroke="var(--color-revenue)"
                fill="var(--color-revenue)"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
