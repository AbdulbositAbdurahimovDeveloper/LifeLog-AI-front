// Created by: Abdulbosit
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import s from './ListRow.module.css'

type Props = {
  title: ReactNode
  subtitle?: ReactNode
  trailing?: ReactNode
  onClick?: () => void
}

export function ListRow({ title, subtitle, trailing, onClick }: Props) {
  const body = (
    <>
      <span className={s.text}>
        {subtitle && <span className="t-subhead muted">{subtitle}</span>}
        <span className="t-headline">{title}</span>
      </span>
      <span className={`${s.trail} num`}>
        {trailing}
        {onClick && <ChevronRight size={18} aria-hidden className="muted" />}
      </span>
    </>
  )
  return onClick ? (
    <button type="button" className={`glass ${s.row}`} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className={`glass ${s.row}`}>{body}</div>
  )
}
