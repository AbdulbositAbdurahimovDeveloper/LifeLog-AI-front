// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, TimeField } from '@/shared/ui'
import type { Profile } from '../api'
import { useUpdateProfile } from '../hooks'

export function ReminderSection({ profile }: { profile: Profile }) {
  const update = useUpdateProfile()
  const [time, setTime] = useState(profile.reminderTime?.slice(0, 5) ?? '20:30')
  const [error, setError] = useState<string | null>(null)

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
      <p className="muted">
        Eslatma Telegram botda keladi. Hozir:{' '}
        {profile.reminderEnabled ? `soat ${profile.reminderTime?.slice(0, 5)}` : "o'chiq"}
      </p>
      <TimeField label="Eslatma vaqti" value={time} onChange={setTime} />
      <Button
        variant="secondary"
        loading={update.isPending}
        onClick={() => run({ reminderTime: time })}
      >
        Eslatmani yoqish
      </Button>
      {profile.reminderEnabled && (
        <Button variant="text" onClick={() => run({ reminderEnabled: false })}>
          Eslatmani o'chirish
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
