// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useChangePassword } from '../hooks'
import { passwordSchema } from '../schemas'

type Values = { currentPassword: string; newPassword: string }

export function PasswordForm() {
  const change = useChangePassword()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(passwordSchema) })

  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        setError(null)
        try {
          await change.mutateAsync(v)
        } catch (e) {
          setError(errorMessage(e))
        }
      })}
      noValidate
      className="stack-sm"
    >
      <p className="muted">Parol almashgach hamma qurilmadan chiqiladi.</p>
      <Input
        label="Joriy parol"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <Input
        label="Yangi parol"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={change.isPending}>
        Parolni almashtirish
      </Button>
    </form>
  )
}
