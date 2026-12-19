// Created by: Abdulbosit
import type { WeightPoint } from '../api'
import s from './WeightChart.module.css'

const W = 320
const H = 140
const PAD = 12

export function WeightChart({ points }: { points: WeightPoint[] }) {
  if (points.length < 2) return null
  const kgs = points.map((p) => p.kg)
  const min = Math.min(...kgs)
  const max = Math.max(...kgs)
  const span = max - min || 1
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - 2 * PAD)
  const y = (kg: number) => H - PAD - ((kg - min) / span) * (H - 2 * PAD)
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.kg)}`).join(' ')

  return (
    <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vazn grafigi">
      <path d={line} className={s.line} />
      {points.map((p, i) => (
        <circle key={p.date} cx={x(i)} cy={y(p.kg)} r={3.5} className={s.dot}>
          <title>{`${p.date}: ${p.kg} kg`}</title>
        </circle>
      ))}
    </svg>
  )
}
