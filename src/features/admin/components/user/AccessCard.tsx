// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, Input } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { useBlockUser, useRevokeSessions } from '../../hooks'
import s from './user.module.css'

/** Kirishni boshqarish: bloklash/ochish va hamma qurilmadan chiqarish. */
export function AccessCard({ user, isSelf }: { user: AdminUserDetail; isSelf: boolean }) {
  const block = useBlockUser(user.id)
  const revoke = useRevokeSessions(user.id)
  const [reason, setReason] = useState('')
  const failure = block.error ?? revoke.error

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Kirish</h2>
      {isSelf ? (
        <p className="muted">O'zingizni bloklab bo'lmaydi.</p>
      ) : user.blocked ? (
        <Button
          variant="secondary"
          loading={block.isPending}
          onClick={() => block.mutate({ blocked: false })}
        >
          Blokdan chiqarish
        </Button>
      ) : (
        <div className="stack-xs">
          <Input
            label="Bloklash sababi (ixtiyoriy)"
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Button
            variant="danger"
            className={s.danger}
            block
            loading={block.isPending}
            onClick={() => block.mutate({ blocked: true, reason: reason.trim() })}
          >
            Bloklash
          </Button>
          <p className="t-caption muted">
            Bloklangan odam darrov tizimdan chiqadi va qayta kira olmaydi. Keyin blokdan chiqarish
            mumkin.
          </p>
        </div>
      )}
      <div className="stack-xs">
        <Button
          variant="secondary"
          block
          loading={revoke.isPending}
          onClick={() => revoke.mutate(undefined)}
        >
          Hamma qurilmadan chiqarish
        </Button>
        {revoke.isSuccess && <p className="t-caption muted">Seanslar bekor qilindi.</p>}
        <p className="t-caption muted">
          Joriy kirish tokeni 15 daqiqagacha ishlashi mumkin. Darrov kesish uchun bloklang.
        </p>
      </div>
      {failure && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(failure)}
        </p>
      )}
    </Card>
  )
}
