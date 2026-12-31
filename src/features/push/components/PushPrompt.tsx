// Created by: Abdulbosit
import { useState } from 'react'
import { Button, Card } from '@/shared/ui'
import { usePush } from '../hooks'
import s from './PushPrompt.module.css'

const ASKED = 'll.push.asked'

/** Bugun sahifasida bir marta: javob berilgach yoki "Keyin" bosilgach qayta chiqmaydi (Profil'da turaveradi). */
export function PushPrompt() {
  const { status, busy, error, enable } = usePush()
  const [asked, setAsked] = useState(() => localStorage.getItem(ASKED) !== null)

  const done = () => {
    localStorage.setItem(ASKED, '1')
    setAsked(true)
  }

  // Ruxsat hali so'ralmagan bo'lsagina taklif qilamiz; rad javobining izohi esa ko'rinib tursin
  const fresh = status === 'off' && Notification.permission === 'default'
  if (asked || (!fresh && !busy && !error)) return null

  return (
    <Card className={`${s.prompt} stack-sm`}>
      <p className="t-headline">Kunlik eslatma shu qurilmaga kelsinmi?</p>
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      <div className="cluster">
        {status !== 'denied' && (
          <Button size="sm" loading={busy} onClick={() => void enable().then((ok) => ok && done())}>
            Yoqish
          </Button>
        )}
        <Button variant="text" size="sm" disabled={busy} onClick={done}>
          {status === 'denied' ? 'Tushunarli' : 'Keyin'}
        </Button>
      </div>
    </Card>
  )
}
