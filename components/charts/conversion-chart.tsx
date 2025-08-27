"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface ConversionChartProps {
  timeRange: string
}

const data = [
  { period: "Jan", conversion: 18.5, leads: 420 },
  { period: "Fev", conversion: 22.1, leads: 380 },
  { period: "Mar", conversion: 19.8, leads: 450 },
  { period: "Abr", conversion: 25.3, leads: 390 },
  { period: "Mai", conversion: 23.7, leads: 480 },
  { period: "Jun", conversion: 28.2, leads: 520 },
]

const chartConfig = {
  conversion: {
    label: "Taxa de Conversão (%)",
    color: "hsl(var(--chart-1))",
  },
  leads: {
    label: "Total de Leads",
    color: "hsl(var(--chart-2))",
  },
}

export function ConversionChart({ timeRange }: ConversionChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução da Taxa de Conversão</CardTitle>
        <CardDescription>Acompanhamento mensal da performance de conversão</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="period" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="conversion"
                stroke="var(--color-conversion)"
                strokeWidth={3}
                dot={{ fill: "var(--color-conversion)", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
