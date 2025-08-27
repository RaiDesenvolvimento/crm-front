"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, EyeOff, Mail, Lock } from "lucide-react"
import Cookies from "js-cookie"
import { login } from "@/features/auth/requests"
import { parseAxiosError } from "@/lib/service"
import { useTheme } from "next-themes"

const DASHBOARD_PATH = "/dashboard"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const router = useRouter()
  const searchParams = useSearchParams()

  useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) {
    return <div className="min-h-screen bg-white dark:bg-gray-900" />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      if (!email || !password) throw new Error("Por favor, preencha todos os campos")
      if (!email.includes("@")) throw new Error("Por favor, insira um email válido")

      const { accessToken } = await login({ email, password })
      Cookies.set("token", accessToken, { expires: 7, sameSite: "lax" })

      const next = searchParams.get("next")
      router.replace(next || DASHBOARD_PATH)
    } catch (err) {
      const parsed = parseAxiosError(err)
      setError(parsed.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/fundo2.jpg')`,
        }}
      />

      <div className="absolute inset-0 bg-black/60 dark:bg-black/75" />

      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-transparent to-indigo-900/20" />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-12 items-center">
          <div className="hidden lg:flex flex-col items-center justify-center space-y-10 p-12">
            <div className="text-center space-y-8">
              <div className="flex items-center justify-center w-40 h-40 rounded-full shadow-2xl shadow-blue-500/30 ring-4 ring-white/30 backdrop-blur-sm transform hover:scale-105 transition-all duration-500 relative overflow-hidden bg-white">
                <img
                  src="/company-logo-placeholder.png"
                  alt="Logo da Empresa"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="space-y-6">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-indigo-100 bg-clip-text text-transparent leading-tight drop-shadow-lg">
                  MoseSystema CRM
                </h1>
                <p className="text-xl text-white/90 max-w-lg leading-relaxed font-medium drop-shadow-md">
                  Gerencie seus clientes e vendas de forma inteligente e eficiente
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 w-full max-w-lg">
              <div
                className="
                bg-white/80 dark:bg-white/10 backdrop-blur-lg rounded-2xl p-8 
                shadow-xl shadow-black/20
                border border-white/30 dark:border-white/20
                hover:bg-white/90 dark:hover:bg-white/15 transition-all duration-300
                hover:shadow-2xl hover:shadow-black/30
              "
              >
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Gestão Completa</h3>
                <p className="text-gray-700 dark:text-gray-200 text-base leading-relaxed">
                  Controle total sobre leads, clientes e oportunidades de venda
                </p>
              </div>
              <div
                className="
                bg-white/80 dark:bg-white/10 backdrop-blur-lg rounded-2xl p-8 
                shadow-xl shadow-black/20
                border border-white/30 dark:border-white/20
                hover:bg-white/90 dark:hover:bg-white/15 transition-all duration-300
                hover:shadow-2xl hover:shadow-black/30
              "
              >
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Relatórios Avançados</h3>
                <p className="text-gray-700 dark:text-gray-200 text-base leading-relaxed">
                  Análises detalhadas para otimizar suas estratégias de vendas
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <Card
              className="
              w-full max-w-lg shadow-2xl shadow-black/20
              border-0 bg-white/20 dark:bg-gray-900/20 backdrop-blur-xl
              ring-1 ring-white/30 dark:ring-gray-700/30
            "
            >
              <CardHeader className="space-y-2 text-center pb-10 pt-10">
                <div className="flex lg:hidden items-center justify-center w-24 h-24 rounded-full shadow-xl mx-auto mb-6 ring-2 ring-white/20 relative overflow-hidden bg-white">
                  <img
                    src="/company-logo-placeholder.png"
                    alt="Logo da Empresa"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <CardTitle className="text-4xl font-bold text-white dark:text-white tracking-tight drop-shadow-lg">
                  Bem-vindo
                </CardTitle>
                <CardDescription className="text-white/90 dark:text-white/90 text-lg font-medium drop-shadow-md">
                  Faça login para acessar seu CRM
                </CardDescription>
              </CardHeader>

              <CardContent className="px-10 pb-10">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-3">
                    <Label
                      htmlFor="email"
                      className="text-base font-semibold text-white dark:text-white drop-shadow-sm"
                    >
                      Email
                    </Label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-400 w-5 h-5 transition-colors" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="
                          pl-12 h-14 text-base border-white/30 dark:border-white/30 
                          bg-white/20 dark:bg-white/10 text-white dark:text-white
                          placeholder:text-white/60 backdrop-blur-sm
                          focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400/50
                          transition-all duration-200 rounded-xl
                        "
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label
                      htmlFor="password"
                      className="text-base font-semibold text-white dark:text-white drop-shadow-sm"
                    >
                      Senha
                    </Label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-400 w-5 h-5 transition-colors" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Sua senha"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="
                          pl-12 pr-12 h-14 text-base border-white/30 dark:border-white/30 
                          bg-white/20 dark:bg-white/10 text-white dark:text-white
                          placeholder:text-white/60 backdrop-blur-sm
                          focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400/50
                          transition-all duration-200 rounded-xl
                        "
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="
                          absolute right-4 top-1/2 -translate-y-1/2 
                          text-white/70 hover:text-white
                          transition-colors duration-200 p-1 rounded-md
                          hover:bg-white/10
                        "
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div
                      className="
                      bg-red-500/20 border border-red-400/30 backdrop-blur-sm
                      text-red-100 px-6 py-4 rounded-xl text-base
                      shadow-sm
                    "
                    >
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="
                      w-full h-14 text-base font-semibold rounded-xl
                      bg-gradient-to-r from-blue-600 to-indigo-600 
                      hover:from-blue-700 hover:to-indigo-700 
                      text-white shadow-lg shadow-blue-500/25
                      hover:shadow-xl hover:shadow-blue-500/30
                      transition-all duration-200 hover:scale-[1.02]
                      disabled:hover:scale-100 disabled:opacity-70
                    "
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Entrando...</span>
                      </div>
                    ) : (
                      "Entrar"
                    )}
                  </Button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      className="
                        text-base text-blue-300 hover:text-blue-200 dark:text-blue-300 dark:hover:text-blue-200
                        font-medium hover:underline transition-colors duration-200 drop-shadow-sm
                      "
                    >
                      Esqueceu sua senha?
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
