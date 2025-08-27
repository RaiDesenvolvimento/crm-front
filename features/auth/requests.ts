import { http } from '@/lib/service'

export type LoginInput = {
  email: string
  password: string
}

export type AuthUser = {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN' | string
}

export type LoginResponse = {
  accessToken: string
  user: AuthUser
}

export async function login(input: LoginInput) {
  const { data } = await http.post<LoginResponse>('auth/login', input)
  return data 
}
