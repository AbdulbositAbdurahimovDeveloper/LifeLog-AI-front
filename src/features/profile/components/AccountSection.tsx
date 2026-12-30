// Created by: Abdulbosit
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { getTheme, setTheme, type ThemeChoice } from '@/shared/lib/theme'
import { Button, Chip, ListRow } from '@/shared/ui'

const THEMES: Record<ThemeChoice, string> = { system: 'Tizim', light: "Yorug'", dark: "Qorong'i" }

/** Profil sahifasi pastki qismi: ko'rinish, xavfsizlik bo'limiga o'tish va chiqish. */
export function AccountSection() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [theme, setThemeState] = useState(getTheme())

  const pick = (t: ThemeChoice) => {
    setTheme(t)
    setThemeState(t)
  }

  return (
    <div className="stack-lg">
      <div className="stack-xs">
        <p className="t-caption muted">Ko'rinish</p>
        <div className="cluster">
          {(Object.keys(THEMES) as ThemeChoice[]).map((t) => (
            <Chip key={t} selected={theme === t} onClick={() => pick(t)}>
              {THEMES[t]}
            </Chip>
          ))}
        </div>
      </div>
      <ListRow
        title="Xavfsizlik"
        subtitle="Parol, Telegram, qurilmalar"
        onClick={() => navigate('/profile/security')}
      />
      <ListRow
        title="Android ilova"
        subtitle="Telefonga o'rnatish"
        onClick={() => navigate('/android')}
      />
      <ListRow
        title="Yangi dizaynlar"
        subtitle="3 xil ko'rinishni solishtiring"
        onClick={() => navigate('/designs', { state: { from: '/profile' } })}
      />
      <Button variant="secondary" onClick={() => void logout()}>
        Chiqish
      </Button>
    </div>
  )
}
