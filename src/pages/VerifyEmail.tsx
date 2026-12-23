// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { authApi, useAuth } from '@/features/auth'
import { VerifyCode } from '@/features/auth/components/VerifyCode'
import { codeSent, usePendingVerification } from '@/features/auth/pendingVerification'
import { emailSchema } from '@/features/auth/schemas'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, Input, Skeleton } from '@/shared/ui'
import { AuthPage } from './AuthPage'
import s from './Login.module.css'

const LINK_INVALID = 'Havola eskirgan yoki ishlatilgan'

// Token bir martalik: StrictMode yoki qayta render effektni takrorlasa ham so'rov bitta ketadi
let sent: { token: string; result: Promise<void> } | null = null

function verifyOnce(token: string, verify: (token: string) => Promise<void>): Promise<void> {
  if (sent?.token !== token) sent = { token, result: verify(token) }
  return sent.result
}

/** Xatdagi havola (/verify-email?token=...): parolsiz kiritadi. */
export function VerifyEmailPage() {
  const { status, verifyEmail, verifyEmailLink } = useAuth()
  const navigate = useNavigate()
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token'))
  const [error, setError] = useState(token ? null : LINK_INVALID)
  const [pending, setPending] = usePendingVerification('login')
  // Tokensiz ochilgan va kod kutilyapti: kod oynasi ochiq turganda sahifa yangilangan
  const [codeOpen, setCodeOpen] = useState(!token && pending !== null)
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ resolver: zodResolver(emailSchema) })

  useEffect(() => {
    if (window.location.search) void navigate('/verify-email', { replace: true })
  }, [navigate])

  useEffect(() => {
    // Eski seans tiklanib bo'lsin: kech kelgan javobi yangi tokenlar ustiga yozilmasin
    if (!token || status === 'loading') return
    let cancelled = false
    verifyOnce(token, verifyEmailLink).then(
      () => {
        if (!cancelled) void navigate('/today', { replace: true })
      },
      (e) => {
        if (cancelled) return
        const invalid = e instanceof ApiError && e.code === 'VERIFICATION_CODE_INVALID'
        setError(invalid ? LINK_INVALID : errorMessage(e))
      },
    )
    return () => {
      cancelled = true
    }
  }, [token, status, verifyEmailLink, navigate])

  if (codeOpen && pending) {
    return (
      <AuthPage title="Emailni tasdiqlang">
        <Card className={s.card}>
          <VerifyCode
            pending={pending}
            onChange={setPending}
            onVerify={async (code) => {
              await verifyEmail(pending.email, code)
              void navigate('/today', { replace: true })
            }}
            onResend={async () => {
              await authApi.resendCode(pending.email)
              setPending(codeSent(pending.email))
            }}
            onBack={() => {
              setPending(null)
              setCodeOpen(false)
            }}
          />
        </Card>
      </AuthPage>
    )
  }

  if (!error) {
    return (
      <AuthPage title="Email tasdiqlanmoqda...">
        <Card className={s.card} aria-busy>
          <Skeleton height={64} />
        </Card>
      </AuthPage>
    )
  }

  return (
    <AuthPage title="Email tasdiqlanmadi">
      <Card className={s.card}>
        <p role="alert" className="error-text center-text">
          {error}
        </p>
        <form
          noValidate
          className="stack-sm"
          onSubmit={handleSubmit(async ({ email }) => {
            try {
              await authApi.resendCode(email)
              setPending(codeSent(email))
              setCodeOpen(true)
            } catch (e) {
              setFieldError('email', { message: errorMessage(e) })
            }
          })}
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" variant="secondary" loading={isSubmitting} block>
            Yangi kod so'rash
          </Button>
        </form>
        <Button block onClick={() => void navigate('/login', { replace: true })}>
          Kirish
        </Button>
      </Card>
    </AuthPage>
  )
}
