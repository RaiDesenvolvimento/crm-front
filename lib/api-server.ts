import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
import { cookies, headers } from 'next/headers'

export const serverApi = axios.create({
  baseURL: process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL,
})

/**
 * Monta o config com Authorization (via cookie 'token') e cabeçalhos úteis.
 */
export async function withServerAuth(
  config: AxiosRequestConfig = {}
): Promise<AxiosRequestConfig> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  const h = await headers()
  const forwardedHost = h.get('host') ?? undefined

  return {
    ...config,
    headers: {
      ...config.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'x-forwarded-host': forwardedHost,
    },
  }
}
