"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Bell, Zap, Mail, Phone } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { useTheme } from "next-themes"

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    newLeads: true,
    stageChanges: true,
    overdueActivities: true,
    dailyReport: false,
    weeklyReport: true,
  })

  const [automations, setAutomations] = useState({
    autoAssignLeads: true,
    followUpReminders: true,
    staleLeadAlerts: true,
    conversionTracking: true,
  })

  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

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
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Configurações</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Gerencie as configurações do seu CRM</p>
            </div>

            <Tabs defaultValue="general" className="space-y-4">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="general">Geral</TabsTrigger>
                <TabsTrigger value="notifications">Notificações</TabsTrigger>
                <TabsTrigger value="automations">Automações</TabsTrigger>
                <TabsTrigger value="integrations">Integrações</TabsTrigger>
                <TabsTrigger value="security">Segurança</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Configurações Gerais</CardTitle>
                    <CardDescription>Configurações básicas do sistema</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Nome da Empresa</Label>
                        <Input id="company" defaultValue="CRM Pro" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="timezone">Fuso Horário</Label>
                        <Select defaultValue="america/sao_paulo">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="america/sao_paulo">América/São Paulo</SelectItem>
                            <SelectItem value="america/new_york">América/Nova York</SelectItem>
                            <SelectItem value="europe/london">Europa/Londres</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="currency">Moeda</Label>
                        <Select defaultValue="brl">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="brl">Real (BRL)</SelectItem>
                            <SelectItem value="usd">Dólar (USD)</SelectItem>
                            <SelectItem value="eur">Euro (EUR)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="language">Idioma</Label>
                        <Select defaultValue="pt-br">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pt-br">Português (Brasil)</SelectItem>
                            <SelectItem value="en-us">English (US)</SelectItem>
                            <SelectItem value="es-es">Español</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button>Salvar Configurações</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Estágios do Funil</CardTitle>
                    <CardDescription>Personalize os estágios do seu funil de vendas</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {["Novo", "Qualificado", "Proposta", "Negociação", "Fechado"].map((stage, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                            <span className="font-medium">{stage}</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            Editar
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" className="mt-4 bg-transparent">
                      Adicionar Estágio
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="notifications" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Notificações</CardTitle>
                    <CardDescription>Configure quando e como receber notificações</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Novos Leads</Label>
                          <p className="text-sm text-gray-600">Receber notificação quando um novo lead for criado</p>
                        </div>
                        <Switch
                          checked={notifications.newLeads}
                          onCheckedChange={(checked) => setNotifications({ ...notifications, newLeads: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Mudanças de Estágio</Label>
                          <p className="text-sm text-gray-600">Notificar quando leads mudarem de estágio</p>
                        </div>
                        <Switch
                          checked={notifications.stageChanges}
                          onCheckedChange={(checked) => setNotifications({ ...notifications, stageChanges: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Atividades Atrasadas</Label>
                          <p className="text-sm text-gray-600">Alertar sobre atividades em atraso</p>
                        </div>
                        <Switch
                          checked={notifications.overdueActivities}
                          onCheckedChange={(checked) =>
                            setNotifications({ ...notifications, overdueActivities: checked })
                          }
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Relatório Diário</Label>
                          <p className="text-sm text-gray-600">Receber resumo diário por email</p>
                        </div>
                        <Switch
                          checked={notifications.dailyReport}
                          onCheckedChange={(checked) => setNotifications({ ...notifications, dailyReport: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Relatório Semanal</Label>
                          <p className="text-sm text-gray-600">Receber resumo semanal por email</p>
                        </div>
                        <Switch
                          checked={notifications.weeklyReport}
                          onCheckedChange={(checked) => setNotifications({ ...notifications, weeklyReport: checked })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="automations" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Automações</CardTitle>
                    <CardDescription>Configure automações para otimizar seu fluxo de trabalho</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Atribuição Automática de Leads</Label>
                          <p className="text-sm text-gray-600">Distribuir novos leads automaticamente entre a equipe</p>
                        </div>
                        <Switch
                          checked={automations.autoAssignLeads}
                          onCheckedChange={(checked) => setAutomations({ ...automations, autoAssignLeads: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Lembretes de Follow-up</Label>
                          <p className="text-sm text-gray-600">Criar lembretes automáticos para acompanhamento</p>
                        </div>
                        <Switch
                          checked={automations.followUpReminders}
                          onCheckedChange={(checked) => setAutomations({ ...automations, followUpReminders: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Alertas de Leads Inativos</Label>
                          <p className="text-sm text-gray-600">Notificar sobre leads sem atividade recente</p>
                        </div>
                        <Switch
                          checked={automations.staleLeadAlerts}
                          onCheckedChange={(checked) => setAutomations({ ...automations, staleLeadAlerts: checked })}
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Rastreamento de Conversão</Label>
                          <p className="text-sm text-gray-600">Acompanhar automaticamente métricas de conversão</p>
                        </div>
                        <Switch
                          checked={automations.conversionTracking}
                          onCheckedChange={(checked) => setAutomations({ ...automations, conversionTracking: checked })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="integrations" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Integrações</CardTitle>
                    <CardDescription>Conecte seu CRM com outras ferramentas</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { name: "Gmail", description: "Sincronizar emails", icon: Mail, status: "connected" },
                        { name: "WhatsApp", description: "Mensagens diretas", icon: Phone, status: "available" },
                        { name: "Slack", description: "Notificações da equipe", icon: Bell, status: "available" },
                        { name: "Zapier", description: "Automações avançadas", icon: Zap, status: "available" },
                      ].map((integration, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <integration.icon className="w-8 h-8 text-gray-600" />
                            <div>
                              <p className="font-medium">{integration.name}</p>
                              <p className="text-sm text-gray-600">{integration.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={integration.status === "connected" ? "default" : "secondary"}>
                              {integration.status === "connected" ? "Conectado" : "Disponível"}
                            </Badge>
                            <Button variant="outline" size="sm">
                              {integration.status === "connected" ? "Configurar" : "Conectar"}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Segurança</CardTitle>
                    <CardDescription>Configurações de segurança e privacidade</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="current-password">Senha Atual</Label>
                        <Input id="current-password" type="password" className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="new-password">Nova Senha</Label>
                        <Input id="new-password" type="password" className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
                        <Input id="confirm-password" type="password" className="mt-1" />
                      </div>
                      <Button>Alterar Senha</Button>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Autenticação de Dois Fatores</h4>
                      <p className="text-sm text-gray-600">Adicione uma camada extra de segurança à sua conta</p>
                      <Button variant="outline">Configurar 2FA</Button>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Sessões Ativas</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium">Chrome - Windows</p>
                            <p className="text-xs text-gray-600">Última atividade: agora</p>
                          </div>
                          <Badge variant="secondary">Atual</Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium">Safari - iPhone</p>
                            <p className="text-xs text-gray-600">Última atividade: 2 horas atrás</p>
                          </div>
                          <Button variant="ghost" size="sm">
                            Encerrar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
