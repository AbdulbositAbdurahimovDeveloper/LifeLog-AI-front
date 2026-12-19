// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useSetCredentials } from '../hooks'
import { credentialsSchema } from '../schemas'

type Values = { email: string; password: string }

export function CredentialsForm() {
  const set = useSetCredentials()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(credentialsSchema) })

  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        setError(null)
        try {
          await set.mutateAsync(v)
        } catch (e) {
          setError(errorMessage(e))
        }
      })}
      noValidate
      className="stack-sm"
    >
      <p className="muted">Email va parol qo'shsangiz, Telegramsiz ham kira olasiz.</p>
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
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={set.isPending}>
        Qo'shish
      </Button>
    </form>
  )
}
