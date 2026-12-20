// Created by: Abdulbosit
import { formatKcal } from '@/shared/lib/format'
import { Card } from '@/shared/ui'
import type { PeopleCounts } from '../api'
import s from './PeopleCard.module.css'

function Tile({
  value,
  label,
  tone,
}: {
  value: string
  label: string
  tone?: 'accent' | 'danger'
}) {
  return (
    <div className={`${s.tile} ${tone ? s[tone] : ''}`}>
      <p className={`${s.value} num`}>{value}</p>
      <p className="t-caption muted">{label}</p>
    </div>
  )
}

/** Odamlar: katta "jami", uch asosiy ko'rsatkich plitkada, tarkib pastda. */
export function PeopleCard({ counts }: { counts: PeopleCounts }) {
  return (
    <Card className="stack-xs">
      <div className={s.head}>
        <span className={`${s.total} num`}>{formatKcal(counts.total)}</span>
        <span className="muted">odam jami</span>
      </div>
      <div className={s.tiles}>
        <Tile value={formatKcal(counts.activeToday)} label="Bugun faol" />
        <Tile
          value={`${counts.newThisWeek > 0 ? '+' : ''}${formatKcal(counts.newThisWeek)}`}
          label="Shu hafta yangi"
          tone={counts.newThisWeek > 0 ? 'accent' : undefined}
        />
        <Tile
          value={formatKcal(counts.blocked)}
          label="Bloklangan"
          tone={counts.blocked > 0 ? 'danger' : undefined}
        />
      </div>
      <p className="t-caption muted num">
        Oddiy {formatKcal(counts.users)} · Admin {formatKcal(counts.admins)}
      </p>
    </Card>
  )
}
