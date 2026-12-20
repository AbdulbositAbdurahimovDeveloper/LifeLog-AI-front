// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import type { Role } from '@/shared/api/types'
import { Button, Card, Chip, Input, Select } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { useSetLimit, useSetRole } from '../../hooks'
import { ROLE_LABEL } from '../../labels'
import s from './user.module.css'

const ASSIGNABLE: Role[] = ['USER', 'ADMIN']

/** Rol, kunlik AI limiti va tarif. */
export function ManageCard({ user, isSelf }: { user: AdminUserDetail; isSelf: boolean }) {
  const setRole = useSetRole()
  const setLimit = useSetLimit()
  const [limit, setLimitText] = useState(user.dailyAiLimit?.toString() ?? '')
  const failure = setRole.error ?? setLimit.error
  const id = user.id

  const limitValue = limit.trim() === '' ? null : Number(limit)
  const limitValid =
    limitValue === null ||
    (Number.isInteger(limitValue) && limitValue >= 0 && limitValue <= 10_000_000)
  const limitChanged = limitValue !== user.dailyAiLimit

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Rol, limit va tarif</h2>
      <div className={s.block}>
        <p className="t-caption muted">Rol</p>
        {isSelf || user.blocked ? (
          <p>{ROLE_LABEL[user.role]}</p>
        ) : (
          <div className="cluster">
            {ASSIGNABLE.map((r) => (
              <Chip
                key={r}
                selected={user.role === r}
                disabled={setRole.isPending}
                onClick={() => setRole.mutate({ id, value: r })}
              >
                {ROLE_LABEL[r]}
              </Chip>
            ))}
          </div>
        )}
        {isSelf && (
          <p className="t-caption muted">O'zingizning rolingizni o'zgartirib bo'lmaydi.</p>
        )}
        {user.blocked && (
          <p className="t-caption muted">Rolni o'zgartirish uchun avval blokdan chiqaring.</p>
        )}
      </div>
      <div className={s.block}>
        <div className={s.inline}>
          <Input
            className={s.grow}
            label="Kunlik AI limiti (token)"
            inputMode="numeric"
            placeholder="Tarifdagi"
            value={limit}
            onChange={(e) => setLimitText(e.target.value.replace(/\D/g, '').slice(0, 8))}
            error={limitValid ? undefined : '0 dan 10 000 000 gacha butun son'}
          />
          <Button
            variant="secondary"
            disabled={!limitValid || !limitChanged}
            loading={setLimit.isPending}
            onClick={() => setLimit.mutate({ id, value: limitValue })}
          >
            Saqlash
          </Button>
        </div>
        <p className="t-caption muted">Bo'sh qoldirsangiz, tarifdagi limit ishlaydi.</p>
      </div>
      <Select
        label="Tarif"
        value={user.plan}
        disabled
        options={[{ value: user.plan, label: user.plan }]}
        hint="Hozircha faqat FREE tarif bor. Boshqa tariflar keyin qo'shiladi."
      />
      {failure && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(failure)}
        </p>
      )}
    </Card>
  )
}
