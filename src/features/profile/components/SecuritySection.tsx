// Created by: Abdulbosit
import { useState } from 'react'
import { authApi, useAuth } from '@/features/auth'
import { TelegramButton } from '@/features/auth/components/TelegramButton'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card } from '@/shared/ui'
import { useLinkTelegram } from '../hooks'
import { CredentialsForm } from './CredentialsForm'
import { PasswordForm } from './PasswordForm'

/** Xavfsizlik bo'limi: email va parol, Telegram ulash, barcha qurilmalardan chiqish. */
export function SecuritySection() {
  const { me, logout } = useAuth()
  const link = useLinkTelegram()
  const [error, setError] = useState<string | null>(null)
  if (!me) return null

  return (
    <div className="stack-sm">
      <Card className="stack-sm">
        <h2 className="t-tagline">{me.email ? 'Parolni almashtirish' : 'Email va parol'}</h2>
        {me.email && <p className="muted">Email: {me.email}</p>}
        {me.email ? <PasswordForm /> : <CredentialsForm />}
      </Card>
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
