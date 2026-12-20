// Created by: Abdulbosit
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmailForm } from '@/features/auth/components/EmailForm'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { TelegramButton } from '@/features/auth/components/TelegramButton'
import { isMiniApp } from '@/features/auth/telegramWebApp'
import { useAuth, type TelegramAuthData } from '@/features/auth'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, ThemeToggle } from '@/shared/ui'
import s from './Login.module.css'

const HAS_TELEGRAM = Boolean(import.meta.env.VITE_TELEGRAM_BOT) && !isMiniApp()
const HAS_GOOGLE = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

export function LoginPage() {
  const { loginTelegram, loginGoogle, autoLoginError } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [tgError, setTgError] = useState<string | null>(null)
  const shownError = tgError ?? autoLoginError

  const onTelegram = useCallback(
    (d: TelegramAuthData) => loginTelegram(d).catch((e) => setTgError(errorMessage(e))),
    [loginTelegram],
  )

  const onGoogle = useCallback(
    (token: string) => loginGoogle(token).catch((e) => setTgError(errorMessage(e))),
    [loginGoogle],
  )

  return (
    <main className={s.page}>
      <ThemeToggle className={s.theme} />
      <Link to="/" className={`${s.brand} t-headline`}>
        <span className={s.dot} aria-hidden />
        LifeLogAI
      </Link>
      <h1 className="t-large-title">{mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}</h1>
      <Card className={s.card}>
        {(HAS_TELEGRAM || HAS_GOOGLE) && (
          <>
            <div className={s.social}>
              <GoogleButton onCredential={onGoogle} variant="icon" />
              {HAS_TELEGRAM && (
                <div className={s.tg} title="Telegram orqali kirish">
                  <svg viewBox="0 0 24 24" className={s.tgIcon} aria-hidden>
                    <path
                      fill="currentColor"
                      d="M9.78 15.18 9.6 19.3c.4 0 .57-.17.78-.38l1.87-1.8 3.88 2.84c.71.4 1.22.19 1.41-.65l2.55-11.96c.23-1.05-.38-1.46-1.07-1.2L3.04 11.9c-1.03.4-1.01.98-.18 1.24l3.85 1.2 8.94-5.64c.42-.27.8-.12.49.15"
                    />
                  </svg>
                  <TelegramButton onAuth={onTelegram} />
                </div>
              )}
            </div>
            <div className={s.or} role="separator">
              <span className="t-caption muted">yoki email bilan</span>
            </div>
          </>
        )}
        <EmailForm key={mode} mode={mode} />
        {shownError && (
          <p role="alert" className="t-caption error-text center-text">
            {shownError}
          </p>
        )}
      </Card>
      <Button variant="text" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? "Akkauntingiz yo'qmi? Ro'yxatdan o'ting" : 'Akkauntingiz bormi? Kiring'}
      </Button>
    </main>
  )
}
