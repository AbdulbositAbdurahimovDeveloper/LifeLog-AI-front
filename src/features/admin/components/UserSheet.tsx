// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import type { Role } from '@/shared/api/types'
import { Button, Chip, Input, Sheet } from '@/shared/ui'
import type { AdminUser } from '../api'
import { useSetLimit, useSetPlan, useSetRole } from '../hooks'
import { ROLE_LABEL, userContact, userName } from '../labels'

type Props = { user: AdminUser | null; onClose: () => void }

export function UserSheet({ user, onClose }: Props) {
  const setRole = useSetRole()
  const setLimit = useSetLimit()
  const setPlan = useSetPlan()
  const [limit, setLimitText] = useState(user?.dailyAiLimit?.toString() ?? '')
  const [plan, setPlanText] = useState(user?.plan ?? 'FREE')
  const failure = setRole.error ?? setLimit.error ?? setPlan.error

  if (!user) return null
  const id = user.id
  const limitValue = limit.trim() === '' ? null : Number(limit)
  const limitValid =
    limitValue === null ||
    (Number.isInteger(limitValue) && limitValue >= 0 && limitValue <= 10_000_000)

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={userName(user)}>
      <p className="muted center-text">{userContact(user)}</p>
      <div className="stack-xs">
        <p className="t-caption muted">Rol</p>
        <div className="cluster">
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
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
      </div>
      <div className="stack-xs">
        <Input
          label="Kunlik AI limiti (bo'sh — tarifdagi)"
          inputMode="numeric"
          value={limit}
          onChange={(e) => setLimitText(e.target.value)}
          error={limitValid ? undefined : '0 dan 10 000 000 gacha butun son'}
        />
        <Button
          variant="secondary"
          disabled={!limitValid}
          loading={setLimit.isPending}
          onClick={() => setLimit.mutate({ id, value: limitValue })}
        >
          Limitni saqlash
        </Button>
      </div>
      <div className="stack-xs">
        <Input
          label="Tarif kodi"
          value={plan}
          onChange={(e) => setPlanText(e.target.value.toUpperCase())}
        />
        <Button
          variant="secondary"
          disabled={!plan.trim()}
          loading={setPlan.isPending}
          onClick={() => setPlan.mutate({ id, value: { planCode: plan.trim(), expiresAt: null } })}
        >
          Tarifni biriktirish
        </Button>
      </div>
      {failure && (
        <p role="alert" className="t-caption error-text center-text">
          {errorMessage(failure)}
        </p>
      )}
    </Sheet>
  )
}
