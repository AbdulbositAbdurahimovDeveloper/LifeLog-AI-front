// Created by: Abdulbosit
import { Card } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { KV } from './KV'

const mark = (on: boolean) => (on ? 'Ulangan ✓' : '—')

export function LinkedCard({ user }: { user: AdminUserDetail }) {
  const l = user.linked
  return (
    <Card className="stack-xs">
      <h2 className="t-tagline">Kirish usullari</h2>
      <div>
        <KV label="Parol">{mark(l.hasPassword)}</KV>
        <KV label="Google">{mark(l.google)}</KV>
        <KV label="Telegram">
          {l.telegram ? `Ulangan ✓${l.telegramId ? ` · ${l.telegramId}` : ''}` : '—'}
        </KV>
      </div>
    </Card>
  )
}
