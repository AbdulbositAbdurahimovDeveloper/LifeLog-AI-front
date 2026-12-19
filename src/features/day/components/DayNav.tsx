// Created by: Abdulbosit
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate } from '@/shared/lib/format'
import s from './DayNav.module.css'

type Props = {
  date: string
  previous: string | null
  next: string | null
  onChange: (date: string) => void
}

export function DayNav({ date, previous, next, onChange }: Props) {
  return (
    <div className={s.nav}>
      <button
        type="button"
        className={s.btn}
        aria-label="Oldingi kun"
        disabled={!previous}
        onClick={() => previous && onChange(previous)}
      >
        <ChevronLeft aria-hidden />
      </button>
      <span className="t-headline">{formatDate(date)}</span>
      <button
        type="button"
        className={s.btn}
        aria-label="Keyingi kun"
        disabled={!next}
        onClick={() => next && onChange(next)}
      >
        <ChevronRight aria-hidden />
      </button>
    </div>
  )
}
