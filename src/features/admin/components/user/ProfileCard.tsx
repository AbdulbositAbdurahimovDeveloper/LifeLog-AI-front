// Created by: Abdulbosit
import { useState } from 'react'
import { BodyForm } from '@/features/profile/components/BodyForm'
import { SectionCard } from '@/features/profile/components/SectionCard'
import { ACTIVITY_LABEL, GOAL_LABEL, SEX_LABEL } from '@/features/profile/schemas'
import { formatKcal } from '@/shared/lib/format'
import type { Profile } from '@/features/profile/api'
import type { AdminUserDetail } from '../../api'
import { useUpdateUserProfile } from '../../hooks'
import { KV } from './KV'

/** Jismoniy ma'lumotlar va norma. */
export function ProfileCard({ user, profile: p }: { user: AdminUserDetail; profile: Profile }) {
  const update = useUpdateUserProfile(user.id)
  const [editing, setEditing] = useState(false)

  return (
    <SectionCard title="Profil" editing={editing} onEdit={() => setEditing(true)}>
      {editing ? (
        <BodyForm
          key={user.id}
          profile={p}
          save={update.mutateAsync}
          pending={update.isPending}
          onSaved={() => setEditing(false)}
        />
      ) : (
        <div>
          <KV label="Jins">{p.sex ? SEX_LABEL[p.sex] : null}</KV>
          <KV label="Yosh">{p.age}</KV>
          <KV label="Bo'y">{p.heightCm !== null ? `${p.heightCm} sm` : null}</KV>
          <KV label="Vazn">{p.weightKg !== null ? `${p.weightKg} kg` : null}</KV>
          <KV label="Faollik">{p.activity ? ACTIVITY_LABEL[p.activity] : null}</KV>
          <KV label="Maqsad">{p.goal ? GOAL_LABEL[p.goal] : null}</KV>
          <KV label="Kunlik norma">
            {p.dailyTargetKcal !== null
              ? `${formatKcal(p.dailyTargetKcal)} kcal${p.targetManual ? " (qo'lda)" : ''}`
              : null}
          </KV>
          <KV label="Vaqt zonasi">{p.timezone}</KV>
          <KV label="Eslatma">
            {p.reminderEnabled ? `soat ${p.reminderTime?.slice(0, 5)}` : "o'chiq"}
          </KV>
        </div>
      )}
    </SectionCard>
  )
}
