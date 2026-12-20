// Created by: Abdulbosit
import { useState } from 'react'
import { Outlet, ScrollRestoration, useMatch } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { AddMealSheet } from '@/features/meals'
import { OnboardingSheet } from '@/features/profile/components/OnboardingSheet'
import { ThemeToggle } from '@/shared/ui'
import { TabBar } from './TabBar'
import s from './AppShell.module.css'

export function AppShell() {
  const { me } = useAuth()
  const [adding, setAdding] = useState(false)
  // Kompyuterda kengroq maket: admin jadvallari eng keng, Bugun/Tarix/Profil o'rtacha.
  const admin = useMatch('/admin/*') !== null
  const mid = [useMatch('/today'), useMatch('/history')].some(Boolean)
  const size = admin ? s.wide : mid ? s.mid : ''
  return (
    <>
      <TabBar isAdmin={me?.role === 'ADMIN'} onAdd={() => setAdding(true)} />
      <ThemeToggle className={s.theme} />
      <main className={`${s.main} ${size}`}>
        <Outlet />
      </main>
      <ScrollRestoration />
      <OnboardingSheet />
      {adding && <AddMealSheet onClose={() => setAdding(false)} />}
    </>
  )
}
