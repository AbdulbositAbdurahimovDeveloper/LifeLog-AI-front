// Created by: Abdulbosit
import { createContext } from 'react'
import type { Me, TelegramAuthData } from './api'

export type AuthValue = {
  /** `offline`: seans saqlangan, lekin serverga ulanib bo'lmadi */
  status: 'loading' | 'authed' | 'guest' | 'offline'
  me: Me | null
  /** Mini App avto-kirishi muvaffaqiyatsiz bo'lsa sababi (login sahifasida ko'rsatiladi) */
  autoLoginError: string | null
  login: (email: string, password: string) => Promise<void>
  verifyEmail: (email: string, code: string) => Promise<void>
  verifyEmailLink: (token: string) => Promise<void>
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>
  loginTelegram: (data: TelegramAuthData) => Promise<void>
  /** Bot havolasi orqali kelgan kod (so'rovga bog'langan) */
  verifyTelegramCode: (requestId: string, code: string) => Promise<void>
  /** Botdagi /login buyrug'i bergan kod */
  loginTelegramCode: (code: string) => Promise<void>
  loginGoogle: (idToken: string) => Promise<void>
  logout: () => Promise<void>
  reloadMe: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)
