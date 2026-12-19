// Created by: Abdulbosit
import { useNavigate } from 'react-router-dom'
import { PANEL_HOME, setPanel, usePanel, type Panel } from '@/shared/lib/panel'
import { Card, Chip } from '@/shared/ui'

const LABEL: Record<Panel, string> = { user: 'Foydalanuvchi', admin: 'Admin' }

/** Faqat adminlarga: ilovani foydalanuvchi yoki admin sifatida ishlatish. */
export function PanelSwitch() {
  const panel = usePanel()
  const navigate = useNavigate()
  const pick = (p: Panel) => {
    setPanel(p)
    navigate(PANEL_HOME[p])
  }
  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Panel</h2>
      <div className="cluster" role="group" aria-label="Panel tanlash">
        {(Object.keys(LABEL) as Panel[]).map((p) => (
          <Chip key={p} selected={panel === p} onClick={() => pick(p)}>
            {LABEL[p]}
          </Chip>
        ))}
      </div>
      <p className="t-caption muted">
        Profil tugmasini ikki marta bosish ham panelni almashtiradi.
      </p>
    </Card>
  )
}
