'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, Target, TrendingUp, DollarSign } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { useTheme } from 'next-themes'
import { useEffect, useState } from "react"

export default function Dashboard() {
    const [mounted, setMounted] = useState(false)
    const { theme, setTheme } = useTheme()
    const isDark = theme === "dark"
    
    // Avoid hydration mismatch by only rendering UI after component mounts
    useEffect(() => {
        setMounted(true)
    }, [])
    
    // Don't render theme-dependent content until component mounts on client
    if (!mounted) {
        return (
            <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="h-16 border-b bg-white dark:bg-gray-900"></div>
                    <main className="flex-1 overflow-y-auto p-6">
                        <div className="mx-auto space-y-6">
                            {/* Skeleton loader for dashboard content */}
                            <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map((item) => (
                                    <div key={item} className="h-32 bg-gray-200 dark:bg-gray-800 rounded"></div>
                                ))}
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-gray-800 rounded"></div>
                                <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded"></div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        )
    }

    const stats = [
        {
            title: "Total de Leads",
            value: "1,234",
            change: "+12%",
            icon: Users,
            color: "text-blue-600",
        },
        {
            title: "Taxa de Conversão",
            value: "23.5%",
            change: "+2.1%",
            icon: Target,
            color: "text-green-600",
        },
        {
            title: "Vendas do Mês",
            value: "R$ 45.2k",
            change: "+8.3%",
            icon: DollarSign,
            color: "text-emerald-600",
        },
        {
            title: "Crescimento",
            value: "18.2%",
            change: "+4.2%",
            icon: TrendingUp,
            color: "text-purple-600",
        },
    ]

    const recentLeads = [
        { name: "João Silva", company: "Tech Corp", stage: "Qualificado", value: "R$ 15.000" },
        { name: "Maria Santos", company: "Digital Plus", stage: "Proposta", value: "R$ 8.500" },
        { name: "Pedro Costa", company: "Inovação Ltd", stage: "Negociação", value: "R$ 22.000" },
        { name: "Ana Oliveira", company: "StartUp XYZ", stage: "Novo", value: "R$ 5.200" },
    ]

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
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard CRM</h1>
                                <p className="text-gray-600 dark:text-gray-400 mt-1">Gerencie seu funil de vendas e acompanhe o desempenho</p>
                            </div>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Plus className="w-4 h-4 mr-2" />
                                Novo Lead
                            </Button>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {stats.map((stat, index) => {
                                const Icon = stat.icon
                                return (
                                    <Card key={index} className="bg-white dark:bg-gray-800">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.title}</CardTitle>
                                            <Icon className={`w-4 h-4 ${stat.color}`} />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                                            <p className="text-xs text-green-600 dark:text-green-400 mt-1">{stat.change} em relação ao mês anterior</p>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Sales Funnel Preview */}
                            <Card className="lg:col-span-2 bg-white dark:bg-gray-800">
                                <CardHeader>
                                    <CardTitle className="text-xl text-gray-900 dark:text-white">Funil de Vendas</CardTitle>
                                    <CardDescription className="dark:text-gray-400">Visualização dos leads por estágio</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {[
                                            { stage: "Novos Leads", count: 45, color: "bg-blue-500" },
                                            { stage: "Qualificados", count: 32, color: "bg-yellow-500" },
                                            { stage: "Proposta", count: 18, color: "bg-orange-500" },
                                            { stage: "Negociação", count: 12, color: "bg-red-500" },
                                            { stage: "Fechados", count: 8, color: "bg-green-500" },
                                        ].map((item, index) => (
                                            <div key={index} className="flex items-center space-x-4">
                                                <div className="w-24 text-sm font-medium text-gray-700 dark:text-gray-300">{item.stage}</div>
                                                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                                                    <div
                                                        className={`${item.color} h-6 rounded-full flex items-center justify-end pr-3`}
                                                        style={{ width: `${(item.count / 45) * 100}%` }}
                                                    >
                                                        <span className="text-white text-xs font-medium">{item.count}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Leads */}
                            <Card className="bg-white dark:bg-gray-800">
                                <CardHeader>
                                    <CardTitle className="text-xl text-gray-900 dark:text-white">Leads Recentes</CardTitle>
                                    <CardDescription className="dark:text-gray-400">Últimas atualizações</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {recentLeads.map((lead, index) => (
                                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900 dark:text-white">{lead.name}</p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">{lead.company}</p>
                                                </div>
                                                <div className="text-right">
                                                    <Badge variant="secondary" className="mb-1">
                                                        {lead.stage}
                                                    </Badge>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{lead.value}</p>
                                                </div>
                                            </div>
                                        ))}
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