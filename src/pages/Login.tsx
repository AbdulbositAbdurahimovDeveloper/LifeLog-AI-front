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
  const { loginTelegram, loginGoogle } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [tgError, setTgError] = useState<string | null>(null)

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
        <EmailForm key={mode} mode={mode} />
        {(HAS_TELEGRAM || HAS_GOOGLE) && (
          <div className={s.or} role="separator">
            <span className="t-caption muted">yoki</span>
          </div>
        )}
        <div className={s.social}>
          <GoogleButton
            onCredential={onGoogle}
            text={mode === 'login' ? 'signin_with' : 'continue_with'}
          />
          <TelegramButton onAuth={onTelegram} />
        </div>
        {tgError && (
          <p role="alert" className="t-caption error-text center-text">
            {tgError}
          </p>
        )}
      </Card>
      <Button variant="text" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? "Akkauntingiz yo'qmi? Ro'yxatdan o'ting" : 'Akkauntingiz bormi? Kiring'}
      </Button>
    </main>
  )
}
