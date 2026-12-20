// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/shared/api/errors'
import { formatKcal } from '@/shared/lib/format'
import { Button, Input } from '@/shared/ui'
import type { Profile } from '../api'
import { useUpdateProfile } from '../hooks'
import { manualTargetSchema } from '../schemas'
import { SectionCard } from './SectionCard'

/** Kunlik norma: avval faqat son ko'rinadi, "O'zgartirish" bosilganda qo'lda kiritish ochiladi. */
export function NormSection({ profile }: { profile: Profile }) {
  const update = useUpdateProfile()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ manualTarget: number }>({ resolver: zodResolver(manualTargetSchema) })

  const open = () => {
    setError(null)
    reset({ manualTarget: profile.dailyTargetKcal ?? undefined })
    setEditing(true)
  }

  const run = async (body: Parameters<typeof update.mutateAsync>[0]) => {
    setError(null)
    try {
      await update.mutateAsync(body)
      setEditing(false)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <SectionCard title="Kunlik norma" editing={editing} onEdit={open}>
      <p>
        <span className="t-number-xl">
          {profile.dailyTargetKcal !== null ? formatKcal(profile.dailyTargetKcal) : '—'}
        </span>{' '}
        <span className="muted">
          kcal / kun · {profile.targetManual ? "qo'lda" : 'hisoblangan'}
        </span>
      </p>
      {profile.belowFloor && (
        <p className="t-caption error-text">
          Bu norma xavfsiz chegaradan past. Shifokor bilan maslahatlashing.
        </p>
      )}
      {editing && (
        <form
          onSubmit={handleSubmit((v) => run({ manualTarget: v.manualTarget }))}
          noValidate
          className="stack-sm"
        >
          <Input
            label="Yangi norma (kcal)"
            type="number"
            inputMode="numeric"
            autoFocus
            error={errors.manualTarget?.message}
            {...register('manualTarget', { valueAsNumber: true })}
          />
          <div className="cluster">
            <Button type="submit" size="sm" loading={update.isPending}>
              Saqlash
            </Button>
            <Button type="button" variant="text" size="sm" onClick={() => setEditing(false)}>
              Bekor qilish
            </Button>
            {profile.targetManual && (
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => run({ autoTarget: true })}
              >
                Avtomatik normaga qaytish
              </Button>
            )}
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </SectionCard>
  )
}
