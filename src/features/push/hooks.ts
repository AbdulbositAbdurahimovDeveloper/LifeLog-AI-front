// Created by: Abdulbosit
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import { isMiniApp } from '@/features/auth/telegramWebApp'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import {
  disablePush,
  enablePush,
  isPushEnabled,
  isPushSupported,
  PUSH_CONFIGURED,
  resendPushToken,
  startPush,
} from './messaging'

/** `ios`: iPhone/iPad'da sayt hali bosh ekranga qo'shilmagan, push faqat o'sha yerda ishlaydi. */
export type PushStatus = 'hidden' | 'ios' | 'denied' | 'on' | 'off'

export const PUSH_DENIED =
  'Brauzeringiz bu saytga bildirishnoma yuborishni taqiqlagan. Manzil qatorining chap tomonidagi belgini bosib, bildirishnomalarga ruxsat bering va sahifani yangilang.'
const DISMISSED =
  "Ruxsat berilmadi. Yana bosib, brauzer so'roviga «Ruxsat berish» deb javob bering."
const FAILED = "Bajarib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring."

// iPadOS o'zini Mac deb tanitadi, lekin Mac'da sensorli ekran yo'q
const isIos = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const isInstalled = (): boolean => window.matchMedia('(display-mode: standalone)').matches

function pushStatus(supported: boolean | undefined): PushStatus {
  if (!PUSH_CONFIGURED || supported === undefined) return 'hidden'
  if (!supported) return isIos() && !isInstalled() && !isMiniApp() ? 'ios' : 'hidden'
  if (Notification.permission === 'denied') return 'denied'
  return isPushEnabled() ? 'on' : 'off'
}

/** Shu qurilmadagi push holati va yoqish/o'chirish. */
export function usePush() {
  const { data: supported } = useQuery({
    queryKey: ['push-supported'],
    queryFn: isPushSupported,
    enabled: PUSH_CONFIGURED,
    staleTime: Infinity,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /** `true`: amal bajarildi. */
  const run = async (action: () => Promise<boolean | void>): Promise<boolean> => {
    setError(null)
    setBusy(true)
    try {
      if ((await action()) !== false) return true
      setError(Notification.permission === 'denied' ? PUSH_DENIED : DISMISSED)
    } catch (e) {
      setError(e instanceof ApiError ? errorMessage(e) : FAILED)
    } finally {
      setBusy(false)
    }
    return false
  }

  return {
    status: pushStatus(supported),
    busy,
    error,
    enable: () => run(enablePush),
    disable: () => run(disablePush),
  }
}

/** Sayt ochilganda: server so'rasa tokenni jimgina yuboradi va ochiq saytga keladigan xabarlarni tinglaydi. */
export function usePushSync() {
  const tokenRequired = useAuth().me?.pushTokenRequired === true
  useEffect(() => {
    if (!isPushEnabled()) return
    // Muvaffaqiyatsiz bo'lsa keyingi ochilishda yana urinamiz
    void (tokenRequired ? resendPushToken() : startPush()).catch(() => undefined)
  }, [tokenRequired])
}
