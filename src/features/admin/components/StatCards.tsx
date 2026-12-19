// Created by: Abdulbosit
import { formatKcal } from '@/shared/lib/format'
import { Card, ListRow } from '@/shared/ui'
import type { PeopleCounts, Stats, UsageSummary } from '../api'
import s from './StatCards.module.css'

const usd = (n: number | null) => (n === null ? '—' : `$${n.toFixed(2)}`)

function UsageCard({ title, u }: { title: string; u: UsageSummary }) {
  return (
    <Card className={s.card}>
      <p className="t-caption muted">{title}</p>
      <p className="t-number-xl">{formatKcal(u.requests)}</p>
      <p className="t-caption muted num">so'rov · {usd(u.costUsd)}</p>
    </Card>
  )
}

export function StatCards({ stats, counts }: { stats: Stats; counts?: PeopleCounts }) {
  return (
    <div className="stack-sm">
      <div className={s.grid}>
        <UsageCard title="Bugun" u={stats.today} />
        <UsageCard title="Shu oy" u={stats.month} />
        <UsageCard title="Jami" u={stats.total} />
      </div>
      {counts && (
        <Card className="stack-xs">
          <p className="t-headline">Odamlar: {counts.total}</p>
          <p className="muted num">
            Admin {counts.admins} · Oddiy {counts.users} · Bloklangan {counts.blocked}
          </p>
          <p className="muted num">
            Bugun faol {counts.activeToday} · Shu hafta yangi {counts.newThisWeek}
          </p>
        </Card>
      )}
      <h2 className="t-tagline">Eng ko'p ishlatganlar</h2>
      <div className="stack-xs">
        {stats.topUsers.length === 0 && <p className="muted">Hali ma'lumot yo'q.</p>}
        {stats.topUsers.map((t) => (
          <ListRow
            key={t.userId}
            title={t.firstName || t.username || `#${t.userId}`}
            subtitle={`${formatKcal(t.usage.requests)} so'rov`}
            trailing={usd(t.usage.costUsd)}
          />
        ))}
      </div>
      <h2 className="t-tagline">Modellar</h2>
      <div className="stack-xs">
        {Object.entries(stats.perModel).map(([model, u]) => (
          <ListRow
            key={model}
            title={model}
            subtitle={`${formatKcal(u.requests)} so'rov`}
            trailing={usd(u.costUsd)}
          />
        ))}
      </div>
    </div>
  )
}
