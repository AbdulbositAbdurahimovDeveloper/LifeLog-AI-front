// Created by: Abdulbosit
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from '@/shared/ui'
import s from './Login.module.css'

/** Kirish va email tasdiqlash sahifalarining umumiy maketi. */
export function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={s.page}>
      <ThemeToggle className={s.theme} />
      <Link to="/" className={`${s.brand} t-headline`}>
        <span className={s.dot} aria-hidden />
        LifeLogAI
      </Link>
      <h1 className="t-large-title">{title}</h1>
      {children}
    </main>
  )
}
