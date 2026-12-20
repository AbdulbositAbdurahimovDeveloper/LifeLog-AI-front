// Created by: Abdulbosit
import { useState } from 'react'
import { formatDayMonth, formatDayMonthName, formatKcal, formatUsd } from '@/shared/lib/format'
import { Card, Chip, Skeleton } from '@/shared/ui'
import type { DailyPoint } from '../api'
import { useDailyStats } from '../hooks'
import s from './DailyChart.module.css'

const PERIODS = [7, 30, 90] as const

const METRICS = {
  requests: { label: "So'rovlar", value: (p: DailyPoint) => p.requests },
  cost: { label: 'Xarajat', value: (p: DailyPoint) => p.costUsd ?? 0 },
  activeUsers: { label: 'Faol odamlar', value: (p: DailyPoint) => p.activeUsers },
  newUsers: { label: 'Yangi odamlar', value: (p: DailyPoint) => p.newUsers },
} as const
type MetricKey = keyof typeof METRICS

const fmt = (k: MetricKey, n: number) => (k === 'cost' ? formatUsd(n) : formatKcal(n))

/** Kunlik grafik: ustun bosilsa o'sha kun tafsiloti ko'rinadi. */
export function DailyChart() {
  const [days, setDays] = useState<(typeof PERIODS)[number]>(30)
  const [metric, setMetric] = useState<MetricKey>('requests')
  const [picked, setPicked] = useState<string | null>(null)
  const { data, error } = useDailyStats(days)

  const points = data ?? []
  const values = points.map(METRICS[metric].value)
  const max = Math.max(...values, 0)
  const total = values.reduce((a, b) => a + b, 0)
  const sel = points.find((p) => p.date === picked) ?? points.at(-1)

  return (
    <Card className="stack-xs">
      <div className={s.head}>
        <h2 className="t-tagline">Kunlar bo'yicha</h2>
        <div className="cluster" role="group" aria-label="Davr">
          {PERIODS.map((d) => (
            <Chip key={d} selected={days === d} onClick={() => setDays(d)}>
              {d} kun
            </Chip>
          ))}
        </div>
      </div>
      <div className="cluster" role="group" aria-label="Ko'rsatkich">
        {(Object.keys(METRICS) as MetricKey[]).map((k) => (
          <Chip key={k} selected={metric === k} onClick={() => setMetric(k)}>
            {METRICS[k].label}
          </Chip>
        ))}
      </div>
      {error && <p className="t-caption error-text">Kunlik ma'lumot hali mavjud emas.</p>}
      {!data && !error && <Skeleton height={160} />}
      {data && points.length > 0 && (
        <>
          <p className="t-caption muted num">
            {sel && (
              <>
                <b>{formatDayMonthName(sel.date)}</b> · {formatKcal(sel.requests)} so'rov ·{' '}
                {formatUsd(sel.costUsd)} · {sel.activeUsers} faol · {sel.newUsers} yangi
              </>
            )}
          </p>
          <div className={s.chart} role="group" aria-label={`${METRICS[metric].label}, kunma-kun`}>
            <span className={`${s.max} t-caption muted num`}>{fmt(metric, max)}</span>
            <div className={s.bars}>
              {points.map((p, i) => {
                const v = values[i] ?? 0
                const active = sel?.date === p.date
                const height = max > 0 ? Math.max((v / max) * 100, v > 0 ? 3 : 0) : 0
                return (
                  <button
                    key={p.date}
                    type="button"
                    className={`${s.bar} ${active ? s.active : ''}`}
                    aria-label={`${formatDayMonthName(p.date)}: ${fmt(metric, v)}`}
                    aria-pressed={active}
                    onClick={() => setPicked(p.date)}
                  >
                    <span className={s.fill} style={{ height: `${height}%` }} />
                  </button>
                )
              })}
            </div>
          </div>
          <div className={`${s.axis} t-caption muted num`}>
            <span>{formatDayMonth(points[0]?.date ?? '')}</span>
            <span>Jami: {fmt(metric, total)}</span>
            <span>{formatDayMonth(points.at(-1)?.date ?? '')}</span>
          </div>
        </>
      )}
    </Card>
  )
}
