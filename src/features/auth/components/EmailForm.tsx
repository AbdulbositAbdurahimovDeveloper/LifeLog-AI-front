// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { authApi } from '../api'
import { useAuth } from '../hooks'
import { codeNotSent, codeSent, type PendingVerification } from '../pendingVerification'
import { loginSchema, registerSchema, type RegisterValues } from '../schemas'

type Props = {
  mode: 'login' | 'register'
  defaultEmail: string
  /** Email tasdiqlanishi kerak: kod oynasi ochiladi */
  onVerify: (p: PendingVerification) => void
  /** Email band: shu email bilan kirishga o'tish */
  onGoToLogin: (email: string) => void
}

export function EmailForm({ mode, defaultEmail, onVerify, onGoToLogin }: Props) {
  const { login } = useAuth()
  const [takenEmail, setTakenEmail] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema),
    defaultValues: { email: defaultEmail },
  })

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null)
    setTakenEmail(null)
    try {
      if (mode === 'login') await login(v.email, v.password)
      else {
        const { expiresIn } = await authApi.register(v.email, v.password, v.firstName)
        onVerify(codeSent(v.email, expiresIn))
      }
    } catch (e) {
      const code = e instanceof ApiError ? e.code : ''
      if (code === 'EMAIL_NOT_VERIFIED') {
        onVerify(
          await authApi.resendCode(v.email).then(
            () => codeSent(v.email),
            (err) => codeNotSent(v.email, err),
          ),
        )
        return
      }
      // Akkaunt ochilgan, faqat xat ketmagan
      if (code === 'MAIL_SEND_FAILED') return onVerify(codeNotSent(v.email, e))
      if (code === 'EMAIL_TAKEN') setTakenEmail(v.email)
      if (e instanceof ApiError && e.fieldErrors.length > 0) {
        for (const f of e.fieldErrors) {
          if (f.field === 'email' || f.field === 'password' || f.field === 'firstName') {
            setError(f.field, { message: f.message })
          }
        }
      } else setFormError(errorMessage(e))
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="stack-sm">
      {mode === 'register' && (
        <Input
          label="Ism (ixtiyoriy)"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
      )}
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Parol"
        type="password"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        error={errors.password?.message}
        {...register('password')}
      />
      {formError && (
        <p role="alert" className="t-caption error-text center-text">
          {formError}
        </p>
      )}
      {takenEmail && (
        <Button variant="secondary" onClick={() => onGoToLogin(takenEmail)}>
          Shu email bilan kirish
        </Button>
      )}
      <Button type="submit" loading={isSubmitting} block>
        {mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
      </Button>
    </form>
  )
}
