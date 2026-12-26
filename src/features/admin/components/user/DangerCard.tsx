// Created by: Abdulbosit
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, Input, Sheet } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { useDeleteUser } from '../../hooks'
import { userName } from '../../labels'

/** Foydalanuvchini butunlay o'chirish: id ni qo'lda yozib tasdiqlanadi. */
export function DangerCard({ user }: { user: AdminUserDetail }) {
  const navigate = useNavigate()
  const del = useDeleteUser(user.id)
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const isAdmin = user.role === 'ADMIN'
  const confirmed = typed.trim() === String(user.id)

  const close = (o: boolean) => {
    setOpen(o)
    if (!o) {
      setTyped('')
      del.reset()
    }
  }

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Xavfli hudud</h2>
      <p className="muted">
        O'chirilsa ovqatlar, rasmlar, vazn, profil va seanslar butunlay yo'qoladi. Buni qaytarib
        bo'lmaydi. Vaqtincha to'xtatish uchun bloklash yetarli.
      </p>
      <Button variant="danger" disabled={isAdmin} onClick={() => setOpen(true)}>
        Foydalanuvchini o'chirish
      </Button>
      {isAdmin && (
        <p className="t-caption muted">
          Adminni o'chirib bo'lmaydi. Avval oddiy foydalanuvchiga tushiring.
        </p>
      )}
      <Sheet open={open} onOpenChange={close} title="O'chirishni tasdiqlang">
        <div className="stack-sm">
          <p>
            <b>{userName(user)}</b> butunlay o'chiriladi. Tasdiqlash uchun id raqamini yozing:{' '}
            <b className="num">{user.id}</b>
          </p>
          <Input
            label="Foydalanuvchi id si"
            inputMode="numeric"
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          {del.error && (
            <p role="alert" className="t-caption error-text">
              {errorMessage(del.error)}
            </p>
          )}
          <Button
            variant="danger"
            block
            disabled={!confirmed}
            loading={del.isPending}
            onClick={() =>
              del.mutate(undefined, {
                onSuccess: () => navigate('/admin/users', { replace: true }),
              })
            }
          >
            Butunlay o'chirish
          </Button>
        </div>
      </Sheet>
    </Card>
  )
}
