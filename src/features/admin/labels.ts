// Created by: Abdulbosit
import type { Role } from '@/shared/api/types'
import type { AdminUser } from './api'

export const ROLE_LABEL: Record<Role, string> = {
  USER: 'Foydalanuvchi',
  ADMIN: 'Admin',
  BLOCKED: 'Bloklangan',
}

export function userName(u: AdminUser): string {
  return u.firstName || u.username || u.email || `#${u.id}`
}

export function userContact(u: AdminUser): string {
  const telegram = u.linked?.telegram ?? Boolean(u.telegramId)
  return (
    [u.email, telegram ? 'Telegram' : null, u.linked?.google ? 'Google' : null]
      .filter(Boolean)
      .join(' · ') || '—'
  )
}
