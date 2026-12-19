// Created by: Abdulbosit
import type { ReactNode } from 'react'
import s from './EmptyState.module.css'

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className={s.box}>
      <p className="t-headline muted">{title}</p>
      {action}
    </div>
  )
}
