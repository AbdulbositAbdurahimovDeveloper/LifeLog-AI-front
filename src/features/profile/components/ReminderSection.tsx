// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, TimeField } from '@/shared/ui'
import type { Profile } from '../api'
import { useUpdateProfile } from '../hooks'
import { SectionCard } from './SectionCard'

const DEFAULT_TIME = '20:30'

/** Eslatma: avval holati ko'rinadi, "O'zgartirish" bosilganda vaqt tanlagich ochiladi. */
export function ReminderSection({ profile }: { profile: Profile }) {
  const update = useUpdateProfile()
  const current = profile.reminderTime?.slice(0, 5)
  const [editing, setEditing] = useState(false)
  const [time, setTime] = useState(current ?? DEFAULT_TIME)
  const [error, setError] = useState<string | null>(null)

  const open = () => {
    setError(null)
    setTime(current ?? DEFAULT_TIME)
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
    <SectionCard
      title="Eslatma"
      editing={editing}
      editLabel={profile.reminderEnabled ? "O'zgartirish" : 'Yoqish'}
      onEdit={open}
    >
      <p className="muted">
        {profile.reminderEnabled
          ? `Har kuni soat ${current} da Telegram botda keladi.`
          : "Eslatma o'chiq."}
      </p>
      {editing && (
        <div className="stack-sm">
          <TimeField label="Eslatma vaqti" value={time} onChange={setTime} />
          <div className="cluster">
            <Button
              size="sm"
              loading={update.isPending}
              onClick={() => run({ reminderTime: time })}
            >
              {profile.reminderEnabled ? 'Saqlash' : 'Yoqish'}
            </Button>
            <Button variant="text" size="sm" onClick={() => setEditing(false)}>
              Bekor qilish
            </Button>
            {profile.reminderEnabled && (
              <Button variant="text" size="sm" onClick={() => run({ reminderEnabled: false })}>
                Eslatmani o'chirish
              </Button>
            )}
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </SectionCard>
  )
}
