// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useLogWeight } from '../hooks'
import { weightSchema } from '../schemas'

export function WeightForm() {
  const log = useLogWeight()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ kg: string }, unknown, { kg: number }>({ resolver: zodResolver(weightSchema) })

  return (
    <form
      noValidate
      className="stack-xs"
      onSubmit={handleSubmit(async (v) => {
        setError(null)
        try {
          await log.mutateAsync(v.kg)
          reset()
        } catch (e) {
          setError(errorMessage(e))
        }
      })}
    >
      <Input
        label="Bugungi vazn (kg)"
        inputMode="decimal"
        placeholder="79,5"
        error={errors.kg?.message}
        {...register('kg')}
      />
      {error && (
        <p role="alert" className="t-caption error-text center-text">
          {error}
        </p>
      )}
      <Button type="submit" loading={log.isPending} block>
        Yozish
      </Button>
    </form>
  )
}
