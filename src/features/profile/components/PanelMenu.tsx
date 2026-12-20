// Created by: Abdulbosit
import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PANEL_HOME, setPanel, usePanel, type Panel } from '@/shared/lib/panel'
import { ListRow, Sheet } from '@/shared/ui'
import s from './ProfileHeader.module.css'

const OPTIONS: { panel: Panel; title: string; hint: string }[] = [
  { panel: 'user', title: 'Foydalanuvchi paneli', hint: 'Ovqat, tarix, vazn' },
  { panel: 'admin', title: 'Admin paneli', hint: 'Foydalanuvchilar, statistika, AI model' },
]

/** Faqat adminlarga: ism yonidagi kichik belgi. Bosilsa panel tanlash oynasi ochiladi. */
export function PanelMenu() {
  const panel = usePanel()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const pick = (p: Panel) => {
    setOpen(false)
    setPanel(p)
    navigate(PANEL_HOME[p])
  }

  return (
    <>
      <button
        type="button"
        className={`${s.admin} t-footnote`}
        onClick={() => setOpen(true)}
        aria-label="Panelni almashtirish"
      >
        {panel === 'admin' ? 'ADMIN' : 'Admin'}
        <ChevronDown size={14} aria-hidden />
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="Panelni tanlang">
        <div className="stack-sm">
          {OPTIONS.map((o) => (
            <ListRow
              key={o.panel}
              title={o.title}
              subtitle={o.hint}
              trailing={panel === o.panel ? <Check size={18} aria-hidden /> : undefined}
              onClick={() => pick(o.panel)}
            />
          ))}
          <p className="t-caption muted center-text">
            Profil tugmasini ikki marta bosish ham panelni almashtiradi.
          </p>
        </div>
      </Sheet>
    </>
  )
}
