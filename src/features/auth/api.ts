// Created by: Abdulbosit
import { api } from '@/shared/api/client'
import type { Role, TokenDTO } from '@/shared/api/types'

export type Me = {
  id: number
  role: Role
  firstName: string | null
  email: string | null
  telegramLinked: boolean
  googleLinked: boolean
  plan: string
  planExpiresAt: string | null
  dailyTokenLimit: number
  usedToday: number
}

export type TelegramAuthData = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

export const authApi = {
  login: (email: string, password: string) =>
    api<TokenDTO>('/auth/login', { method: 'POST', json: { email, password }, auth: false }),
  register: (email: string, password: string, firstName?: string) =>
    api<TokenDTO>('/auth/register', {
      method: 'POST',
      json: { email, password, firstName: firstName || undefined },
      auth: false,
    }),
  telegram: (data: TelegramAuthData) =>
    api<TokenDTO>('/auth/telegram', { method: 'POST', json: data, auth: false }),
  telegramWebApp: (initData: string) =>
    api<TokenDTO>('/auth/telegram-webapp', { method: 'POST', json: { initData }, auth: false }),
  google: (idToken: string) =>
    api<TokenDTO>('/auth/google', { method: 'POST', json: { idToken }, auth: false }),
  logout: (refreshToken: string) =>
    api<void>('/auth/logout', { method: 'POST', json: { refreshToken }, auth: false }),
  logoutAll: () => api<void>('/auth/logout-all', { method: 'POST' }),
  linkGoogle: (idToken: string) =>
    api<void>('/auth/link-google', { method: 'POST', json: { idToken } }),
  linkTelegram: (data: TelegramAuthData) =>
    api<void>('/auth/link-telegram', { method: 'POST', json: data }),
  me: () => api<Me>('/me'),
}
