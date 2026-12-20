// Created by: Abdulbosit
import type { ReactNode } from 'react'
import { Button, Card } from '@/shared/ui'
import s from './SectionCard.module.css'

type Props = {
  title: string
  editing: boolean
  /** Tahrir rejimida emas bo'lsa sarlavha yonida chiqadigan tugma matni */
  editLabel?: string
  onEdit: () => void
  children: ReactNode
}

/** Profil bo'limi kartasi: odatda ixcham ko'rinish, "O'zgartirish" bosilgandagina tahrir shakli ochiladi. */
export function SectionCard({
  title,
  editing,
  editLabel = "O'zgartirish",
  onEdit,
  children,
}: Props) {
  return (
    <Card className="stack-sm">
      <div className={s.head}>
        <h2 className="t-tagline">{title}</h2>
        {!editing && (
          <Button variant="text" size="sm" onClick={onEdit}>
            {editLabel}
          </Button>
        )}
      </div>
      {children}
    </Card>
  )
}
