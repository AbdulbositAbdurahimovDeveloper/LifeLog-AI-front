// Created by: Abdulbosit
import { useState } from 'react'
import { authApi, useAuth } from '@/features/auth'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { TelegramButton } from '@/features/auth/components/TelegramButton'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card } from '@/shared/ui'
import { useLinkGoogle, useLinkTelegram } from '../hooks'
import { CredentialsForm } from './CredentialsForm'
import { PasswordForm } from './PasswordForm'

const HAS_GOOGLE = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

/** Xavfsizlik bo'limi: email va parol, Telegram ulash, barcha qurilmalardan chiqish. */
export function SecuritySection() {
  const { me, logout } = useAuth()
  const link = useLinkTelegram()
  const linkGoogle = useLinkGoogle()
  const [error, setError] = useState<string | null>(null)
  if (!me) return null

  return (
    <div className="stack-sm">
      <Card className="stack-sm">
        <h2 className="t-tagline">{me.email ? 'Parolni almashtirish' : 'Email va parol'}</h2>
        {me.email && <p className="muted">Email: {me.email}</p>}
        {me.email ? <PasswordForm /> : <CredentialsForm />}
      </Card>
      {HAS_GOOGLE && (
        <Card className="stack-sm">
          <h2 className="t-tagline">Google</h2>
          {me.googleLinked ? (
            <p className="muted">Google ulangan ✓</p>
          ) : (
            <>
              <p className="muted">Google'ni ulang: keyin u orqali ham kira olasiz.</p>
              <GoogleButton
                text="continue_with"
                onCredential={(t) =>
                  linkGoogle.mutate(t, { onError: (e) => setError(errorMessage(e)) })
                }
              />
            </>
          )}
        </Card>
      )}
      {!me.telegramLinked && (
        <Card className="stack-sm">
          <h2 className="t-tagline">Telegram</h2>
          <p className="muted">Telegram'ni ulang: bot va sayt ma'lumoti bitta bo'ladi.</p>
          <TelegramButton
            onAuth={(d) => link.mutate(d, { onError: (e) => setError(errorMessage(e)) })}
          />
          {error && (
            <p role="alert" className="t-caption error-text">
              {error}
            </p>
          )}
        </Card>
      )}
      <Card className="stack-sm">
        <h2 className="t-tagline">Qurilmalar</h2>
        <p className="muted">Hisobingiz ochiq bo'lgan hamma qurilmadan chiqiladi.</p>
        <Button
          variant="danger"
          onClick={() =>
            void authApi
              .logoutAll()
              .catch(() => undefined)
              .then(() => logout())
          }
        >
          Hamma qurilmadan chiqish
        </Button>
      </Card>
    </div>
  )
}
