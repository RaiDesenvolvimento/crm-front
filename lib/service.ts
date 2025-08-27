'use client'

import axios, { AxiosError } from 'axios'
import Cookies from 'js-cookie'

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? '/api',
  withCredentials: true,
})

http.interceptors.request.use((config) => {
  const token = Cookies.get('token') 
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status
    if (status === 401 && typeof window !== 'undefined') {
      const here = window.location.pathname + window.location.search
      if (!here.startsWith('/login')) {
        Cookies.remove('token')
        const next = here !== '/' ? `?next=${encodeURIComponent(here)}` : ''
        window.location.href = `/login${next}`
      }
    }
    return Promise.reject(error)
  },
)

export function parseAxiosError(err: unknown) {
  const e = err as AxiosError<{ message?: string; error?: string }>
  const status = e.response?.status
  const msg = e.response?.data?.message || e.response?.data?.error || e.message
  return { status, message: msg || 'Erro inesperado' }
}
