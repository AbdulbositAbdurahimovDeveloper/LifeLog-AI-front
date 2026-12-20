// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import type { Profile, ProfilePatch } from '../api'
import { useUpdateProfile } from '../hooks'
import { ACTIVITY_LABEL, bodySchema, GOAL_LABEL, SEX_LABEL, type BodyValues } from '../schemas'
import { ChipGroup } from './ChipGroup'

type Props = {
  profile: Profile
  onSaved?: () => void
  /** Berilmasa foydalanuvchining o'z profili yangilanadi; admin boshqa odam uchun o'z saqlashini beradi. */
  save?: (body: ProfilePatch) => Promise<unknown>
  pending?: boolean
}

export function BodyForm({ profile, onSaved, save, pending }: Props) {
  const update = useUpdateProfile()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BodyValues>({
    resolver: zodResolver(bodySchema),
    defaultValues: {
      sex: profile.sex ?? undefined,
      age: profile.age ?? undefined,
      heightCm: profile.heightCm ?? undefined,
      weightKg: profile.weightKg ?? undefined,
      activity: profile.activity ?? undefined,
      goal: profile.goal ?? undefined,
    },
  })

  const onSubmit = handleSubmit(async (v) => {
    setError(null)
    setSaved(false)
    try {
      if (save) await save(v)
      else {
        const tz = profile.onboardingCompleted
          ? {}
          : { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }
        await update.mutateAsync({ ...v, ...tz })
      }
      setSaved(true)
      onSaved?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="stack">
      <Controller
        control={control}
        name="sex"
        render={({ field }) => (
          <ChipGroup
            label="Jins"
            options={SEX_LABEL}
            value={field.value}
            onChange={field.onChange}
            error={errors.sex?.message}
          />
        )}
      />
      <Input
        label="Yosh"
        type="number"
        inputMode="numeric"
        error={errors.age?.message}
        {...register('age', { valueAsNumber: true })}
      />
      <Input
        label="Bo'y (sm)"
        type="number"
        inputMode="numeric"
        error={errors.heightCm?.message}
        {...register('heightCm', { valueAsNumber: true })}
      />
      <Input
        label="Vazn (kg)"
        type="number"
        inputMode="decimal"
        step="0.1"
        error={errors.weightKg?.message}
        {...register('weightKg', { valueAsNumber: true })}
      />
      <Controller
        control={control}
        name="activity"
        render={({ field }) => (
          <ChipGroup
            label="Faollik"
            options={ACTIVITY_LABEL}
            value={field.value}
            onChange={field.onChange}
            error={errors.activity?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="goal"
        render={({ field }) => (
          <ChipGroup
            label="Maqsad"
            options={GOAL_LABEL}
            value={field.value}
            onChange={field.onChange}
            error={errors.goal?.message}
          />
        )}
      />
      {error && (
        <p role="alert" className="t-caption error-text center-text">
          {error}
        </p>
      )}
      {saved && <p className="t-caption muted center-text">Saqlandi</p>}
      <Button type="submit" loading={pending ?? update.isPending} block>
        Saqlash
      </Button>
    </form>
  )
}
