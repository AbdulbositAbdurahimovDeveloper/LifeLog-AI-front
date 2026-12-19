// Created by: Abdulbosit
import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { setTheme } from '@/shared/lib/theme'
import s from './ThemeToggle.module.css'

const isDark = () => document.documentElement.dataset.theme === 'dark'

/** Yorug' / qorong'i rejimni bir bosishda almashtiradi (tanlov eslab qolinadi). */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(isDark)
  const flip = () => {
    setTheme(dark ? 'light' : 'dark')
    setDark(!dark)
  }
  return (
    <button
      type="button"
      className={[s.btn, className].filter(Boolean).join(' ')}
      onClick={flip}
      aria-label={dark ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
    >
      {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  )
}
