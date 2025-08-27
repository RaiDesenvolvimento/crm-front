"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, TrendingUp, TrendingDown, Users, DollarSign, Target, BarChart3, Activity } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { FunnelChart } from "@/components/charts/funnel-chart"
import { ConversionChart } from "@/components/charts/conversion-chart"
import { SourceChart } from "@/components/charts/source-chart"
import { RevenueChart } from "@/components/charts/revenue-chart"
import { PerformanceMetrics } from "@/components/performance-metrics"
import { useTheme } from "next-themes"

export default function ReportsPage() {
  const [timeRange, setTimeRange] = useState("30d")
    const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  // Mock data for metrics
  const metrics = {
    totalLeads: { current: 1234, previous: 1156, change: 6.7 },
    conversionRate: { current: 23.5, previous: 21.2, change: 10.8 },
    avgDealSize: { current: 15420, previous: 14200, change: 8.6 },
    salesCycle: { current: 28, previous: 32, change: -12.5 },
    revenue: { current: 245000, previous: 198000, change: 23.7 },
    closedDeals: { current: 45, previous: 38, change: 18.4 },
  }

  const getChangeIcon = (change: number) => {
    return change > 0 ? (
      <TrendingUp className="w-4 h-4 text-green-600" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-600" />
    )
  }

  const getChangeColor = (change: number) => {
    return change > 0 ? "text-green-600" : "text-red-600"
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
      <Header
          userName="João Silva"
          notificationCount={3}
          isDarkMode={isDark}
          onToggleDarkMode={() => setTheme(isDark ? "light" : "dark")}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Relatórios e Métricas</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Análise detalhada do desempenho do seu funil de vendas</p>
              </div>
              <div className="flex items-center space-x-4">
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-48">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Últimos 7 dias</SelectItem>
                    <SelectItem value="30d">Últimos 30 dias</SelectItem>
                    <SelectItem value="90d">Últimos 90 dias</SelectItem>
                    <SelectItem value="1y">Último ano</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">Exportar Relatório</Button>
              </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
                  <Users className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.totalLeads.current.toLocaleString()}</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.totalLeads.change)}
                    <span className={getChangeColor(metrics.totalLeads.change)}>
                      {Math.abs(metrics.totalLeads.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
                  <Target className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.conversionRate.current}%</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.conversionRate.change)}
                    <span className={getChangeColor(metrics.conversionRate.change)}>
                      {Math.abs(metrics.conversionRate.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {metrics.avgDealSize.current.toLocaleString()}</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.avgDealSize.change)}
                    <span className={getChangeColor(metrics.avgDealSize.change)}>
                      {Math.abs(metrics.avgDealSize.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ciclo de Vendas</CardTitle>
                  <Activity className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.salesCycle.current} dias</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.salesCycle.change)}
                    <span className={getChangeColor(metrics.salesCycle.change)}>
                      {Math.abs(metrics.salesCycle.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {metrics.revenue.current.toLocaleString()}</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.revenue.change)}
                    <span className={getChangeColor(metrics.revenue.change)}>
                      {Math.abs(metrics.revenue.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Negócios Fechados</CardTitle>
                  <BarChart3 className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.closedDeals.current}</div>
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                    {getChangeIcon(metrics.closedDeals.change)}
                    <span className={getChangeColor(metrics.closedDeals.change)}>
                      {Math.abs(metrics.closedDeals.change)}% vs período anterior
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <Tabs defaultValue="funnel" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="funnel">Funil de Vendas</TabsTrigger>
                <TabsTrigger value="conversion">Conversão</TabsTrigger>
                <TabsTrigger value="sources">Origens</TabsTrigger>
                <TabsTrigger value="revenue">Receita</TabsTrigger>
              </TabsList>

              <TabsContent value="funnel" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <FunnelChart timeRange={timeRange} />
                  <PerformanceMetrics timeRange={timeRange} />
                </div>
              </TabsContent>

              <TabsContent value="conversion" className="space-y-4">
                <ConversionChart timeRange={timeRange} />
              </TabsContent>

              <TabsContent value="sources" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SourceChart timeRange={timeRange} />
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance por Origem</CardTitle>
                      <CardDescription>Análise detalhada de cada canal</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          { source: "Website", leads: 456, conversion: 28.5, revenue: 125000 },
                          { source: "LinkedIn", leads: 234, conversion: 35.2, revenue: 89000 },
                          { source: "Google Ads", leads: 189, conversion: 22.1, revenue: 67000 },
                          { source: "Indicação", leads: 145, conversion: 42.8, revenue: 98000 },
                          { source: "Evento", leads: 98, conversion: 31.6, revenue: 45000 },
                        ].map((item, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{item.source}</p>
                              <p className="text-sm text-gray-600">{item.leads} leads</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">{item.conversion}%</p>
                              <p className="text-sm text-gray-600">R$ {item.revenue.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="revenue" className="space-y-4">
                <RevenueChart timeRange={timeRange} />
              </TabsContent>
            </Tabs>

            {/* Additional Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Insights e Recomendações</CardTitle>
                  <CardDescription>Análise automática do desempenho</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Taxa de conversão em alta</p>
                        <p className="text-sm text-gray-600">
                          Sua taxa de conversão aumentou 10.8% no período. Continue focando nos leads qualificados.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Ciclo de vendas melhorou</p>
                        <p className="text-sm text-gray-600">
                          O ciclo médio de vendas diminuiu 4 dias. Otimize ainda mais o processo de negociação.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">LinkedIn performando bem</p>
                        <p className="text-sm text-gray-600">
                          Leads do LinkedIn têm 35.2% de conversão. Considere aumentar investimento neste canal.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Metas vs Realizado</CardTitle>
                  <CardDescription>Acompanhamento de objetivos</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Leads do Mês</span>
                        <span className="text-sm text-gray-600">1,234 / 1,500</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: "82%" }}></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">82% da meta</p>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Receita do Mês</span>
                        <span className="text-sm text-gray-600">R$ 245k / R$ 300k</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: "82%" }}></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">82% da meta</p>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Negócios Fechados</span>
                        <span className="text-sm text-gray-600">45 / 50</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: "90%" }}></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">90% da meta</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
