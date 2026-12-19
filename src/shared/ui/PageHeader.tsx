// Created by: Abdulbosit
import type { ReactNode } from 'react'
import s from './PageHeader.module.css'

export function PageHeader({ title, trailing }: { title: string; trailing?: ReactNode }) {
  return (
    <header className={s.header}>
      <h1 className="t-large-title">{title}</h1>
      {trailing}
    </header>
  )
}
