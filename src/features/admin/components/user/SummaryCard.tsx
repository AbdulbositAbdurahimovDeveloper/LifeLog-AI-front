// Created by: Abdulbosit
import { formatDateTime } from '@/shared/lib/format'
import { Card } from '@/shared/ui'
import type { AdminUserDetail } from '../../api'
import { ROLE_LABEL, userContact } from '../../labels'
import { KV } from './KV'
import s from './user.module.css'

export function SummaryCard({ user }: { user: AdminUserDetail }) {
  return (
    <Card className="stack-xs">
      <p className="muted">{userContact(user)}</p>
      {user.blocked && (
        <p className={`${s.banner} t-caption`} role="status">
          Bloklangan{user.blockedAt ? ` · ${formatDateTime(user.blockedAt)}` : ''}
          {user.blockedReason ? ` · ${user.blockedReason}` : ''}
        </p>
      )}
      <KV label="Rol">{ROLE_LABEL[user.role]}</KV>
      <KV label="Tarif">
        {user.plan}
        {user.planExpiresAt ? ` · ${formatDateTime(user.planExpiresAt)} gacha` : ''}
      </KV>
      <KV label="Ro'yxatdan o'tgan">{formatDateTime(user.createdAt)}</KV>
      <KV label="Oxirgi faolligi">{user.lastSeenAt ? formatDateTime(user.lastSeenAt) : '—'}</KV>
    </Card>
  )
}
