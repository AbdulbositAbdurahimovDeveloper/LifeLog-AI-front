// Created by: Abdulbosit
import { formatKcal, formatUsd } from '@/shared/lib/format'
import { Card, ListRow } from '@/shared/ui'
import type { PeopleCounts, Stats, UsageSummary } from '../api'
import { DailyChart } from './DailyChart'
import s from './StatCards.module.css'

const usd = formatUsd

/** Oldingi davrga nisbatan o'zgarish: "▲ 25%" / "▼ 10%". */
function delta(now: number, before: number): string {
  if (before === 0) return now > 0 ? 'oldin yo‘q edi' : '—'
  const pct = Math.round(((now - before) / before) * 100)
  if (pct === 0) return '= o‘zgarmadi'
  return `${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}%`
}

function UsageCard({
  title,
  u,
  prev,
  prevLabel,
}: {
  title: string
  u: UsageSummary
  prev?: UsageSummary
  prevLabel?: string
}) {
  return (
    <Card className={s.card}>
      <p className="t-caption muted">{title}</p>
      <p className="t-number-xl">{formatKcal(u.requests)}</p>
      <p className="t-caption muted num">so'rov · {usd(u.costUsd)}</p>
      {prev && (
        <p className="t-caption muted num">
          {delta(u.requests, prev.requests)} · {prevLabel}: {formatKcal(prev.requests)}
        </p>
      )}
    </Card>
  )
}

export function StatCards({ stats, counts }: { stats: Stats; counts?: PeopleCounts }) {
  return (
    <div className="stack-sm">
      <div className={s.grid}>
        <UsageCard title="Bugun" u={stats.today} prev={stats.yesterday} prevLabel="kecha" />
        <UsageCard
          title="Shu oy"
          u={stats.month}
          prev={stats.lastMonthToDate}
          prevLabel="o'tgan oy shu kungacha"
        />
        <UsageCard title="Jami" u={stats.total} />
      </div>
      <DailyChart />
      {stats.lastMonth && (
        <Card className="stack-xs">
          <p className="t-caption muted">O'tgan oy (to'liq)</p>
          <p className="t-headline num">
            {formatKcal(stats.lastMonth.requests)} so'rov · {usd(stats.lastMonth.costUsd)}
          </p>
        </Card>
      )}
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
