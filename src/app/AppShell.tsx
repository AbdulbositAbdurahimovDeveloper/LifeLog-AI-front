// Created by: Abdulbosit
import { useState } from 'react'
import { Outlet, ScrollRestoration, useMatch } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { AddMealDial, AddMealSheet, photosForPlan, type MealStart } from '@/features/meals'
import { NotificationBell } from '@/features/notifications/components/NotificationBell'
import { useLimits } from '@/features/profile'
import { OnboardingSheet } from '@/features/profile/components/OnboardingSheet'
import { ThemeToggle } from '@/shared/ui'
import { TabBar } from './TabBar'
import s from './AppShell.module.css'

export function AppShell() {
  const { me } = useAuth()
  const [dial, setDial] = useState(false)
  const [adding, setAdding] = useState<MealStart | null>(null)
  const maxPhotos = photosForPlan(useLimits().data?.plan)
  // Kompyuterda kengroq maket: admin jadvallari eng keng, Bugun/Tarix/Profil o'rtacha.
  const admin = useMatch('/admin/*') !== null
  const mid = [useMatch('/today'), useMatch('/history')].some(Boolean)
  const size = admin ? s.wide : mid ? s.mid : ''
  return (
    <>
      <TabBar
        isAdmin={me?.role === 'ADMIN'}
        addOpen={dial}
        onDismiss={() => setDial(false)}
        onAdd={() => setDial((o) => !o)}
      />
      <div className={s.corner}>
        <NotificationBell />
        <ThemeToggle />
      </div>
      <main className={`${s.main} ${size}`}>
        <Outlet />
      </main>
      <ScrollRestoration />
      <OnboardingSheet />
      <AddMealDial
        open={dial}
        maxPhotos={maxPhotos}
        onClose={() => setDial(false)}
        onStart={(start) => setAdding(start)}
      />
      {adding && <AddMealSheet start={adding} onClose={() => setAdding(null)} />}
    </>
  )
}
