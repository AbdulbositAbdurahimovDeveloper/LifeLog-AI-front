// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import type { Profile } from '../api'
import { useUpdateProfile } from '../hooks'
import { manualTargetSchema } from '../schemas'

export function NormSection({ profile }: { profile: Profile }) {
  const update = useUpdateProfile()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ manualTarget: number }>({ resolver: zodResolver(manualTargetSchema) })

  const run = async (body: Parameters<typeof update.mutateAsync>[0]) => {
    setError(null)
    try {
      await update.mutateAsync(body)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="stack-sm">
      <p>
        <span className="t-number-xl">{profile.dailyTargetKcal ?? '—'}</span>{' '}
        <span className="muted">
          kcal / kun · {profile.targetManual ? "qo'lda" : 'hisoblangan'}
        </span>
      </p>
      {profile.belowFloor && (
        <p className="t-caption error-text">
          Bu norma xavfsiz chegaradan past. Shifokor bilan maslahatlashing.
        </p>
      )}
      <form
        onSubmit={handleSubmit((v) => run({ manualTarget: v.manualTarget }))}
        noValidate
        className="stack-xs"
      >
        <Input
          label="Normani qo'lda kiritish (kcal)"
          type="number"
          inputMode="numeric"
          error={errors.manualTarget?.message}
          {...register('manualTarget', { valueAsNumber: true })}
        />
        <Button type="submit" variant="secondary" loading={update.isPending}>
          Qo'lda saqlash
        </Button>
      </form>
      {profile.targetManual && (
        <Button variant="text" onClick={() => run({ autoTarget: true })}>
          Avtomatik normaga qaytish
        </Button>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </div>
  )
}
