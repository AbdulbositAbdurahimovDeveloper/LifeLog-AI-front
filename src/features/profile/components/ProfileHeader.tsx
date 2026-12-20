// Created by: Abdulbosit
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/features/auth'
import { formatKcal, formatKg } from '@/shared/lib/format'
import { Card, Sheet } from '@/shared/ui'
import type { Profile } from '../api'
import { GOAL_LABEL } from '../schemas'
import { BodyForm } from './BodyForm'
import { PanelMenu } from './PanelMenu'
import s from './ProfileHeader.module.css'

const initials = (name: string) => name.trim().slice(0, 1).toUpperCase() || '?'

/** Sahifaning eng tepasi: foydalanuvchi kartasi. Qalam tugmasi ma'lumotlarni tahrirlash oynasini ochadi. */
export function ProfileHeader({ profile }: { profile: Profile }) {
  const { me } = useAuth()
  const [editing, setEditing] = useState(false)
  if (!me) return null

  const name = me.firstName || me.email?.split('@')[0] || 'Foydalanuvchi'
  const filled = profile.age !== null || profile.heightCm !== null || profile.weightKg !== null
  const stats: [string, string][] = [
    ['Yosh', profile.age !== null ? String(profile.age) : '—'],
    ["Bo'y", profile.heightCm !== null ? `${profile.heightCm} sm` : '—'],
    ['Vazn', profile.weightKg !== null ? formatKg(profile.weightKg) : '—'],
  ]

  return (
    <>
      <Card className={s.card}>
        <button
          type="button"
          className={s.edit}
          onClick={() => setEditing(true)}
          aria-label="Ma'lumotlarni tahrirlash"
        >
          <Pencil size={18} aria-hidden />
        </button>
        <div className={s.top}>
          <span className={`${s.avatar} t-title`} aria-hidden>
            {initials(name)}
          </span>
          <div className={s.who}>
            <h2 className="t-title">{name}</h2>
            <p className="t-caption muted">{me.email ?? 'Telegram orqali kirgan'}</p>
            <div className={s.badges}>
              <span className={`${s.plan} t-footnote`}>{me.plan}</span>
              {me.role === 'ADMIN' && <PanelMenu />}
            </div>
          </div>
        </div>
        {filled ? (
          <>
            <div className={s.stats}>
              {stats.map(([label, value]) => (
                <div key={label} className={s.stat}>
                  <b className="t-headline num">{value}</b>
                  <span className="t-footnote muted">{label}</span>
                </div>
              ))}
            </div>
            <p className="t-caption muted center-text">
              {profile.goal ? `Maqsad: ${GOAL_LABEL[profile.goal]}` : 'Maqsad tanlanmagan'}
              {profile.dailyTargetKcal !== null &&
                ` · Kunlik norma ${formatKcal(profile.dailyTargetKcal)} kcal`}
            </p>
          </>
        ) : (
          <p className="muted center-text">
            Kunlik norma hisoblanishi uchun qalam tugmasini bosib ma'lumotlarni to'ldiring.
          </p>
        )}
      </Card>
      <Sheet open={editing} onOpenChange={setEditing} title="Ma'lumotlarni tahrirlash">
        <BodyForm profile={profile} onSaved={() => setEditing(false)} />
      </Sheet>
    </>
  )
}
