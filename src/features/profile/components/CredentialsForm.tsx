// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { credentialsSchema } from '../schemas'

type Values = { email: string; password: string }

type Props = {
  /** Akkauntdagi email: bo'lsa o'zgartirib bo'lmaydi */
  email: string | null
  onSubmit: (email: string, password: string) => Promise<void>
  /** Parol avval o'rnatilgan ekan */
  onAlreadySet: (message: string) => void
}

export function CredentialsForm({ email, onSubmit, onAlreadySet }: Props) {
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: email ?? '' },
  })

  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        setError(null)
        try {
          await onSubmit(v.email, v.password)
        } catch (e) {
          if (e instanceof ApiError && e.code === 'CREDENTIALS_ALREADY_SET')
            return onAlreadySet(errorMessage(e))
          if (e instanceof ApiError && e.fieldErrors.length > 0) {
            for (const f of e.fieldErrors)
              if (f.field === 'email' || f.field === 'password')
                setFieldError(f.field, { message: f.message })
          } else setError(errorMessage(e))
        }
      })}
      noValidate
      className="stack-sm"
    >
      <p className="muted">
        {email
          ? "Parol o'rnatsangiz, email va parol bilan ham kira olasiz."
          : "Email va parol qo'shsangiz, Telegramsiz ham kira olasiz."}
      </p>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        readOnly={email !== null}
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Parol"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={isSubmitting}>
        {email ? "Parolni o'rnatish" : "Qo'shish"}
      </Button>
    </form>
  )
}
