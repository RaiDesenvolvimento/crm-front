"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

interface SidebarContextType {
  collapsed: boolean
  toggleSidebar: () => void
  setCollapsed: (collapsed: boolean) => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('crm.sidebar.collapsed')
      if (saved !== null) setCollapsed(saved === '1')
    } catch {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('crm.sidebar.collapsed', collapsed ? '1' : '0')
    } catch {}
  }, [collapsed])

  const toggleSidebar = () => {
    setCollapsed(prev => !prev)
  }

  return (
    <SidebarContext.Provider value={{ collapsed, toggleSidebar, setCollapsed }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (context === undefined) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}