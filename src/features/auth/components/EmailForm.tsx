// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useAuth } from '../hooks'
import { loginSchema, registerSchema, type RegisterValues } from '../schemas'

export function EmailForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register: signUp } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema),
  })

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null)
    try {
      if (mode === 'login') await login(v.email, v.password)
      else await signUp(v.email, v.password, v.firstName)
    } catch (e) {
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
      <Button type="submit" loading={isSubmitting} block>
        {mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
      </Button>
    </form>
  )
}
