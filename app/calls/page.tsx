"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Phone, PhoneCall, PhoneIncoming, PhoneOutgoing, Plus, Search, Filter, Clock, User } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { useTheme } from 'next-themes'

export default function CallsPage() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-16 border-b bg-white dark:bg-gray-900"></div>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto space-y-6">
              {/* Skeleton loader for calls content */}
              <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="h-48 bg-gray-200 dark:bg-gray-800 rounded"></div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    )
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

        <main className="flex-1 overflow-y-auto p-4">
          <div className="mx-auto space-y-6">
            {/* Header da página */}
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Chamadas</h1>
                <p className="text-muted-foreground">Gerencie e acompanhe todas as suas chamadas</p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline">
                  <Calendar className="w-4 h-4 mr-2" />
                  Agendar
                </Button>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Chamada
                </Button>
              </div>
            </div>

            {/* Estatísticas rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total de Chamadas</p>
                      <p className="text-2xl font-bold">156</p>
                    </div>
                    <Phone className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Chamadas Recebidas</p>
                      <p className="text-2xl font-bold">89</p>
                    </div>
                    <PhoneIncoming className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Chamadas Realizadas</p>
                      <p className="text-2xl font-bold">67</p>
                    </div>
                    <PhoneOutgoing className="w-8 h-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-100 dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Tempo Médio</p>
                      <p className="text-2xl font-bold">4.2m</p>
                    </div>
                    <Clock className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filtros e busca */}
            <Card className="bg-gray-100 dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filtros e Busca
                </CardTitle>
                <CardDescription>Filtre e encontre chamadas específicas</CardDescription>
              </CardHeader>
              <CardContent className="bg-gray-100 dark:bg-gray-800">
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <Label htmlFor="search">Buscar</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Buscar por nome, número ou assunto..."
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-[200px]">
                    <Label htmlFor="status">Status</Label>
                    <Select>
                      <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectValue placeholder="Todos os status" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="completed">Concluídas</SelectItem>
                        <SelectItem value="missed">Perdidas</SelectItem>
                        <SelectItem value="scheduled">Agendadas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1 min-w-[200px]">
                    <Label htmlFor="type">Tipo</Label>
                    <Select>
                      <SelectTrigger className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectValue placeholder="Todos os tipos" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="incoming">Recebidas</SelectItem>
                        <SelectItem value="outgoing">Realizadas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lista de chamadas */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-foreground">Chamadas Recentes</h2>
                <Button variant="outline" size="sm">
                  Ver Todas
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Chamada 1 */}
                <Card className="bg-gray-100 dark:bg-gray-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PhoneIncoming className="w-4 h-4 text-green-500" />
                        <Badge variant="secondary">Recebida</Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">Hoje, 14:30</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">João Silva</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">+55 (11) 99999-9999</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Discussão sobre proposta comercial</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>4 min 32 seg</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Chamada 2 */}
                <Card className="bg-gray-100 dark:bg-gray-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PhoneOutgoing className="w-4 h-4 text-orange-500" />
                        <Badge variant="secondary">Realizada</Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">Hoje, 11:15</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Maria Santos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">+55 (11) 88888-8888</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Follow-up de vendas</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>6 min 15 seg</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Chamada 3 */}
                <Card className="bg-gray-100 dark:bg-gray-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PhoneCall className="w-4 h-4 text-red-500" />
                        <Badge variant="destructive">Perdida</Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">Ontem, 16:45</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Carlos Oliveira</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">+55 (11) 77777-7777</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Não atendeu</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>0 min 0 seg</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Chamadas agendadas */}
            <Card className="bg-gray-100 dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Chamadas Agendadas
                </CardTitle>
                <CardDescription>Próximas chamadas programadas</CardDescription>
              </CardHeader>
              <CardContent className="bg-gray-100 dark:bg-gray-800">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Reunião com equipe de vendas</p>
                        <p className="text-sm text-muted-foreground">Amanhã, 09:00 - 10:00</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Iniciar
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Follow-up cliente ABC</p>
                        <p className="text-sm text-muted-foreground">Quinta-feira, 14:30 - 15:00</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Editar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}