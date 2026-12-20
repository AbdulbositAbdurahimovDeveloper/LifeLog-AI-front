// Created by: Abdulbosit
import type { ReactNode } from 'react'
import s from './user.module.css'

/** "Yorliq — qiymat" qatori. */
export function KV({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.kv}>
      <span className="muted">{label}</span>
      <span className={s.value}>{children ?? '—'}</span>
    </div>
  )
}
