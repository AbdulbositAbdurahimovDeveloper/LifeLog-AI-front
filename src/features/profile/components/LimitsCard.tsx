// Created by: Abdulbosit
import { Skeleton } from '@/shared/ui'
import { useLimits } from '../hooks'
import s from './LimitsCard.module.css'

export function LimitsCard() {
  const { data } = useLimits()
  if (!data) return <Skeleton height={60} />
  const pct = Math.min(100, Math.round((data.usedToday / Math.max(data.dailyTokenLimit, 1)) * 100))
  return (
    <div className="stack-xs">
      <p>
        Tarif: <b>{data.plan}</b>
      </p>
      <div className={s.track} role="img" aria-label={`AI limiti ${pct}% ishlatildi`}>
        <div className={s.fill} style={{ width: `${pct}%` }} />
      </div>
      <p className="t-caption muted num">
        Bugun {data.usedToday} / {data.dailyTokenLimit} token
      </p>
    </div>
  )
}
