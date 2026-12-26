// Created by: Abdulbosit
import { useCallback, useState } from 'react'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'

/** Kod kutilayotgan email. sessionStorage'da turadi (sahifa yangilansa oyna qoladi); parol bu yerga yozilmaydi. */
export type PendingVerification = {
  email: string
  /** Kod tugash vaqti (ms); 0 bo'lsa kod yuborilmagan */
  expiresAt: number
  /** Shu vaqtgacha (ms) qayta yuborish nofaol */
  resendAt: number
  /** Joriy kodga noto'g'ri urinishlar */
  attempts: number
  error?: string
}

// login: ro'yxatdan o'tish va kirish; credentials: Xavfsizlik sahifasida parol qo'yish; reset: parolni tiklash
const KEYS = { login: 'll.verify', credentials: 'll.verify.credentials', reset: 'll.reset' }

// /auth/verify-email/resend muddatni qaytarmaydi
const CODE_TTL_SECONDS = 300
const RESEND_COOLDOWN_SECONDS = 60

const after = (seconds: number): number => Date.now() + seconds * 1000

export const codeSent = (email: string, expiresIn = CODE_TTL_SECONDS): PendingVerification => ({
  email,
  expiresAt: after(expiresIn),
  resendAt: after(RESEND_COOLDOWN_SECONDS),
  attempts: 0,
})

export const codeNotSent = (email: string, e: unknown): PendingVerification => ({
  email,
  expiresAt: 0,
  resendAt: e instanceof ApiError && e.retryAfter ? after(e.retryAfter) : 0,
  attempts: 0,
  error: errorMessage(e),
})

export function clearPendingVerifications(): void {
  for (const key of Object.values(KEYS)) sessionStorage.removeItem(key)
}

export function usePendingVerification(flow: keyof typeof KEYS) {
  const key = KEYS[flow]
  const [pending, setState] = useState<PendingVerification | null>(() => {
    const saved = sessionStorage.getItem(key)
    return saved ? (JSON.parse(saved) as PendingVerification) : null
  })
  const setPending = useCallback(
    (p: PendingVerification | null) => {
      if (p) sessionStorage.setItem(key, JSON.stringify(p))
      else sessionStorage.removeItem(key)
      setState(p)
    },
    [key],
  )
  return [pending, setPending] as const
}
