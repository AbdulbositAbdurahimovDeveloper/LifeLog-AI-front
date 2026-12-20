// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import type { Role } from '@/shared/api/types'
import { Button, Card, Chip, Input } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { useSetLimit, useSetPlan, useSetRole } from '../../hooks'
import { ROLE_LABEL } from '../../labels'

const ASSIGNABLE: Role[] = ['USER', 'ADMIN']

/** Rol, kunlik AI limiti va tarif. */
export function ManageCard({ user, isSelf }: { user: AdminUserDetail; isSelf: boolean }) {
  const setRole = useSetRole()
  const setLimit = useSetLimit()
  const setPlan = useSetPlan()
  const [limit, setLimitText] = useState(user.dailyAiLimit?.toString() ?? '')
  const [plan, setPlanText] = useState(user.plan)
  const failure = setRole.error ?? setLimit.error ?? setPlan.error
  const id = user.id

  const limitValue = limit.trim() === '' ? null : Number(limit)
  const limitValid =
    limitValue === null ||
    (Number.isInteger(limitValue) && limitValue >= 0 && limitValue <= 10_000_000)

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Rol, limit va tarif</h2>
      {!isSelf && !user.blocked && (
        <div className="stack-xs">
          <p className="t-caption muted">Rol</p>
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
        </div>
      )}
      {user.blocked && (
        <p className="t-caption muted">Rolni o'zgartirish uchun avval blokdan chiqaring.</p>
      )}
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
          size="sm"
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
          size="sm"
          disabled={!plan.trim()}
          loading={setPlan.isPending}
          onClick={() => setPlan.mutate({ id, value: { planCode: plan.trim(), expiresAt: null } })}
        >
          Tarifni biriktirish
        </Button>
      </div>
      {failure && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(failure)}
        </p>
      )}
    </Card>
  )
}
