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
  hasPassword: boolean
  /** Serverda bu odamning push tokeni yo'q yoki eskirgan */
  pushTokenRequired?: boolean
  plan: string
  planExpiresAt: string | null
  dailyTokenLimit: number
  usedToday: number
}

/** `verificationRequired: false` faqat /me/credentials da: parol darhol o'rnatildi. */
export type Verification = { verificationRequired: boolean; expiresIn: number }

export type TelegramAuthData = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

/** Bot havolasi: odam shu havoladan botni ochib Start bosadi va kod oladi. */
export type TelegramCodeRequest = { requestId: string; botUrl: string; expiresIn: number }

export const authApi = {
  login: (email: string, password: string) =>
    api<TokenDTO>('/auth/login', { method: 'POST', json: { email, password }, auth: false }),
  register: (email: string, password: string, firstName?: string) =>
    api<Verification>('/auth/register', {
      method: 'POST',
      json: { email, password, firstName: firstName || undefined },
      auth: false,
    }),
  verifyEmail: (email: string, code: string) =>
    api<TokenDTO>('/auth/verify-email', { method: 'POST', json: { email, code }, auth: false }),
  verifyEmailLink: (token: string) =>
    api<TokenDTO>('/auth/verify-email/link', { method: 'POST', json: { token }, auth: false }),
  resendCode: (email: string) =>
    api<null>('/auth/verify-email/resend', { method: 'POST', json: { email }, auth: false }),
  forgotPassword: (email: string) =>
    api<{ expiresIn: number }>('/auth/password/forgot', {
      method: 'POST',
      json: { email },
      auth: false,
    }),
  resetPassword: (email: string, code: string, newPassword: string) =>
    api<TokenDTO>('/auth/password/reset', {
      method: 'POST',
      json: { email, code, newPassword },
      auth: false,
    }),
  telegram: (data: TelegramAuthData) =>
    api<TokenDTO>('/auth/telegram', { method: 'POST', json: data, auth: false }),
  telegramWebApp: (initData: string) =>
    api<TokenDTO>('/auth/telegram-webapp', { method: 'POST', json: { initData }, auth: false }),
  telegramCode: () =>
    api<TelegramCodeRequest>('/auth/telegram-code', { method: 'POST', auth: false }),
  verifyTelegramCode: (requestId: string, code: string) =>
    api<TokenDTO>('/auth/telegram-code/verify', {
      method: 'POST',
      json: { requestId, code },
      auth: false,
    }),
  loginTelegramCode: (code: string) =>
    api<TokenDTO>('/auth/telegram-code/login', { method: 'POST', json: { code }, auth: false }),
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
