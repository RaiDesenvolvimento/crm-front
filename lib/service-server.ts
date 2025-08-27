import 'server-only'

import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
import { cookies, headers } from 'next/headers'

export const httpServer = axios.create({
  baseURL: process.env.INTERNAL_API_URL ?? 'http://localhost:3333/',
})

export async function withServerAuth(config: AxiosRequestConfig = {}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const h = await headers()
  const host = h.get('host') ?? undefined

  return {
    ...config,
    headers: {
      ...config.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'x-forwarded-host': host,
    },
  }
}
