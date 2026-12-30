// Created by: Abdulbosit
import { useCallback, useState } from 'react'
import type { TelegramCodeRequest } from './api'

/** Telegram kodi oynasi. sessionStorage'da turadi: odam Telegram'ga o'tganda telefon sahifani qayta yuklashi mumkin. */
export type TelegramCodeState = {
  /** here: bot havolasi orqali; other: botdagi /login buyrug'i orqali. Kodlari bir-birining o'rniga o'tmaydi. */
  way: 'here' | 'other'
  link: {
    requestId: string
    botUrl: string
    /** Havola tugash vaqti (ms) */
    expiresAt: number
    /** Shu havolaning kodiga noto'g'ri urinishlar */
    attempts: number
  } | null
}

const KEY = 'll.telegram-code'

export const newLink = (r: TelegramCodeRequest): TelegramCodeState['link'] => ({
  requestId: r.requestId,
  botUrl: r.botUrl,
  expiresAt: Date.now() + r.expiresIn * 1000,
  attempts: 0,
})

export const clearTelegramCode = (): void => sessionStorage.removeItem(KEY)

export function useTelegramCode() {
  const [state, setState] = useState<TelegramCodeState | null>(() => {
    const saved = sessionStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as TelegramCodeState) : null
  })
  const setTelegramCode = useCallback((next: TelegramCodeState | null) => {
    if (next) sessionStorage.setItem(KEY, JSON.stringify(next))
    else clearTelegramCode()
    setState(next)
  }, [])
  return [state, setTelegramCode] as const
}
