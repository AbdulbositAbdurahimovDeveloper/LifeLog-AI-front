// Created by: Abdulbosit
import { formatDateTime } from '@/shared/lib/format'
import { Card } from '@/shared/ui'
import type { AdminUserDetail, UserUsage } from '../../api'
import { KV } from './KV'

export function UsageCard({ user, usage: u }: { user: AdminUserDetail; usage: UserUsage }) {
  const counts = user.counts
  return (
    <Card className="stack-xs">
      <h2 className="t-tagline">Foydalanish</h2>
      <div>
        <KV label="Bugun">
          {u.usedToday} / {u.effectiveDailyLimit} token
        </KV>
        <KV label="Shu oy">{u.monthTokens} token</KV>
        <KV label="So'rovlar (jami)">{u.totalRequests}</KV>
        <KV label="Sarf (jami)">
          {u.totalCostUsd !== null ? `$${u.totalCostUsd.toFixed(4)}` : null}
        </KV>
        <KV label="Oxirgi so'rov">{u.lastRequestAt ? formatDateTime(u.lastRequestAt) : null}</KV>
        <KV label="Ovqat yozuvlari">{counts?.meals}</KV>
        <KV label="Vazn yozuvlari">{counts?.weightEntries}</KV>
      </div>
    </Card>
  )
}
