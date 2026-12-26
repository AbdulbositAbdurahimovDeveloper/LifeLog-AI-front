// Created by: Abdulbosit
import { X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card } from '@/shared/ui'
import { isAndroid } from './apk'
import s from './AndroidPromo.module.css'

const DISMISSED = 'll.android.dismissed'

/** Android telefonda ilovani taklif qiladi; yopilsa qayta chiqmaydi. */
export function AndroidPromo() {
  const navigate = useNavigate()
  const [hidden, setHidden] = useState(
    () => !isAndroid() || localStorage.getItem(DISMISSED) !== null,
  )
  if (hidden) return null

  return (
    <Card className={s.promo}>
      <span className="t-headline">Android ilovamiz bor</span>
      <Button size="sm" onClick={() => navigate('/android')}>
        O'rnatish
      </Button>
      <button
        type="button"
        className={s.close}
        aria-label="Yopish"
        onClick={() => {
          localStorage.setItem(DISMISSED, '1')
          setHidden(true)
        }}
      >
        <X size={18} aria-hidden />
      </button>
    </Card>
  )
}
