// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { authApi } from '../api'
import { useAuth } from '../hooks'
import { codeSent, usePendingVerification } from '../pendingVerification'
import { emailSchema, resetSchema } from '../schemas'

type Props = {
  /** Berilsa email o'zgartirilmaydi (Xavfsizlik sahifasi) */
  email?: string
  onBack: () => void
}

/** Parolni tiklash: email → xatdagi kod va yangi parol. Muvaffaqiyatda yangi seans ochiladi. */
export function ResetPassword({ email, onBack }: Props) {
  const { resetPassword } = useAuth()
  const [pending, setPending] = usePendingVerification('reset')
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const emailForm = useForm<{ email: string }>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email },
  })
  const resetForm = useForm<{ code: string; password: string }>({
    resolver: zodResolver(resetSchema),
  })

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const run = async (action: () => Promise<void>) => {
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  // Akkaunt bor-yo'qligidan qat'i nazar javob bir xil; qayta yuborish ham shu so'rov
  const send = (to: string) =>
    run(async () => {
      const { expiresIn } = await authApi.forgotPassword(to)
      setNow(Date.now())
      setPending(codeSent(to, expiresIn))
      resetForm.resetField('code')
    })

  const back = () => {
    setPending(null)
    onBack()
  }

  const cooldown = pending ? Math.ceil((pending.resendAt - now) / 1000) : 0
  const errorText = error && (
    <p role="alert" className="t-caption error-text center-text">
      {error}
    </p>
  )

  return (
    <div className="stack-sm">
      {!pending ? (
        <form
          key={pending ? 'reset' : 'email'}
          noValidate
          className="stack-sm"
          onSubmit={emailForm.handleSubmit((v) => send(v.email))}
        >
          <p className="muted">Emailingizga yangi parol qo'yish uchun kod yuboramiz.</p>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            readOnly={email !== undefined}
            error={emailForm.formState.errors.email?.message}
            {...emailForm.register('email')}
          />
          {errorText}
          <Button type="submit" loading={emailForm.formState.isSubmitting} block>
            Kod yuborish
          </Button>
        </form>
      ) : (
        <form
          key={pending ? 'reset' : 'email'}
          noValidate
          className="stack-sm"
          onSubmit={resetForm.handleSubmit((v) =>
            run(async () => {
              await resetPassword(pending.email, v.code, v.password)
              setPending(null)
              onBack()
            }),
          )}
        >
          <p className="muted">
            {pending.email} ro'yxatda bo'lsa, unga kod yuborildi. Kod 5 daqiqa amal qiladi.
          </p>
          <Input
            label="Kod"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            error={resetForm.formState.errors.code?.message}
            {...resetForm.register('code')}
          />
          <Input
            label="Yangi parol"
            type="password"
            autoComplete="new-password"
            error={resetForm.formState.errors.password?.message}
            {...resetForm.register('password')}
          />
          {errorText}
          <Button type="submit" loading={resetForm.formState.isSubmitting} block>
            Parolni saqlash
          </Button>
          <Button
            variant="secondary"
            className="num"
            disabled={cooldown > 0 || resetForm.formState.isSubmitting}
            onClick={() => void send(pending.email)}
            block
          >
            Kodni qayta yuborish{cooldown > 0 && ` (${cooldown}s)`}
          </Button>
        </form>
      )}
      <Button variant="text" onClick={back}>
        Orqaga
      </Button>
    </div>
  )
}
