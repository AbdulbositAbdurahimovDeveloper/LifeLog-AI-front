// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { formatKg } from '@/shared/lib/format'
import { isProfileComplete, type Profile, type ProfilePatch } from '../api'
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

// Savol "Saqlash" tugmasidan baland: kichik ekranda ikkinchi tugma pastda qolib ketmasin
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })

export function BodyForm({ profile, onSaved, save, pending }: Props) {
  const update = useUpdateProfile()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  // Forma ochilgandagi vazn: ochiq turganda boshqa joyda yozilgan yangisi eskisi bilan almashib ketmasin
  const [startKg] = useState(profile.weightKg)
  const [askedKg, setAskedKg] = useState<number | null>(null)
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

  const submit = (weightIsNew?: boolean) =>
    handleSubmit(async ({ weightKg, ...rest }) => {
      setError(null)
      setSaved(false)
      const weightChanged = weightKg !== startKg
      if (weightChanged && weightIsNew === undefined && isProfileComplete(profile)) {
        setAskedKg(weightKg)
        return
      }
      const v = weightChanged ? { ...rest, weightKg, weightIsNew } : rest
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

  const busy = pending ?? update.isPending

  return (
    <form onSubmit={submit()} onChange={() => setAskedKg(null)} noValidate className="stack">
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
      {askedKg === null || startKg === null ? (
        <Button type="submit" loading={busy} block>
          Saqlash
        </Button>
      ) : (
        <div ref={reveal} className="stack-xs">
          <p role="alert" className="center-text">
            Vazn o'zgardi: {formatKg(startKg)} → {formatKg(askedKg)}. Bu nima?
          </p>
          <Button type="button" variant="secondary" loading={busy} onClick={submit(false)} block>
            Xato yozgan edim
          </Button>
          <Button type="button" loading={busy} onClick={submit(true)} block>
            Yangi o'lchov
          </Button>
        </div>
      )}
    </form>
  )
}
