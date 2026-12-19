// Created by: Abdulbosit
import { useEffect, useRef } from 'react'
import type { TelegramAuthData } from '../api'
import { isMiniApp } from '../telegramWebApp'

// Mini App ichida widget ishlamaydi (u yerda initData orqali avtomatik kiriladi)
const BOT = isMiniApp() ? undefined : (import.meta.env.VITE_TELEGRAM_BOT as string | undefined)

type Props = { onAuth: (data: TelegramAuthData) => void }

/** Telegram Login Widget. VITE_TELEGRAM_BOT bo'sh bo'lsa hech narsa ko'rsatilmaydi. */
export function TelegramButton({ onAuth }: Props) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = box.current
    if (!BOT || !host) return
    ;(window as unknown as { onTelegramAuth?: (u: TelegramAuthData) => void }).onTelegramAuth =
      onAuth
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.dataset.telegramLogin = BOT
    script.dataset.size = 'large'
    script.dataset.radius = '22'
    script.dataset.requestAccess = 'write'
    script.dataset.onauth = 'onTelegramAuth(user)'
    host.append(script)
    return () => host.replaceChildren()
  }, [onAuth])

  return BOT ? <div ref={box} className="center-row" /> : null
}
