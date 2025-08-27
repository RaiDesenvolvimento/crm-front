"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useSidebar } from '@/contexts/sidebar-context'
import {
  LayoutDashboard,
  Users,
  Target,
  BarChart3,
  Settings,
  FileText,
  Calendar,
  Phone,
  Trophy,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { name: "Leads", icon: Users, href: "/leads" },
  { name: "Funil", icon: Target, href: "/funnel" },
  { name: "Relatórios", icon: BarChart3, href: "/reports" },
  { name: "Metas", icon: Trophy, href: "/goals" },
  { name: "Atividades", icon: Calendar, href: "/activities" },
  { name: "Calendário", icon: CalendarDays, href: "/calendar" },
  { name: "Chamadas", icon: Phone, href: "/calls" },
  { name: "Documentos", icon: FileText, href: "/documents" },
  { name: "Configurações", icon: Settings, href: "/settings" },
]

type SidebarProps = {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { collapsed, toggleSidebar } = useSidebar()

  return (
    <aside
      className={cn(
        "bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 ease-in-out",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      <div className={cn(
        "border-b border-gray-200 dark:border-gray-700", 
        collapsed ? "p-3" : "p-4"
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">C</span>
            </div>
            {!collapsed && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">CRM</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400">Funil de Vendas</p>
              </div>
            )}
          </div>

          <Button
            size="icon"
            variant="ghost"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
            className="shrink-0 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            title={collapsed ? "Expandir" : "Recolher"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <nav className={cn("flex-1 p-2", collapsed ? "space-y-1" : "p-4 space-y-2")}>
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.name} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full transition-colors",
                  collapsed ? "justify-center px-2" : "justify-start",
                  isActive
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                )}
                title={collapsed ? item.name : undefined}
              >
                <Icon className={cn("h-4 w-4", collapsed ? "" : "mr-3")} />
                {!collapsed && <span>{item.name}</span>}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-200 dark:border-gray-700 p-3">
        <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-start gap-3")}>
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">U</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Usuário</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 truncate">Admin</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}