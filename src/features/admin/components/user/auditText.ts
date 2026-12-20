// Created by: Abdulbosit
export const ACTION_LABEL: Record<string, string> = {
  USER_UPDATED: "Ma'lumot o'zgardi",
  PROFILE_UPDATED: "Profil o'zgardi",
  ROLE_CHANGED: "Rol o'zgardi",
  LIMIT_CHANGED: "Limit o'zgardi",
  PLAN_CHANGED: "Tarif o'zgardi",
  USER_BLOCKED: 'Bloklandi',
  USER_UNBLOCKED: 'Blokdan chiqarildi',
  SESSIONS_REVOKED: 'Seanslar bekor qilindi',
}

const show = (v: unknown): string => (v === null || v === undefined || v === '' ? '—' : String(v))

type Change = { from?: unknown; to?: unknown }

/** Amal tafsilotini qisqa matnga aylantiradi (shakli action ga bog'liq). */
export function auditDetails(details: Record<string, unknown> | null): string {
  if (!details) return ''
  const changes = details.changes
  if (changes && typeof changes === 'object') {
    return Object.entries(changes as Record<string, Change>)
      .map(([k, c]) => `${k}: ${show(c.from)} → ${show(c.to)}`)
      .join('; ')
  }
  if ('from' in details || 'to' in details) {
    const exp = details.expiresAt ? ` (${show(details.expiresAt)} gacha)` : ''
    return `${show(details.from)} → ${show(details.to)}${exp}`
  }
  const parts: string[] = []
  if (details.previousRole) parts.push(`oldingi rol: ${show(details.previousRole)}`)
  if (details.restoredRole) parts.push(`tiklangan rol: ${show(details.restoredRole)}`)
  if (details.reason) parts.push(`sabab: ${show(details.reason)}`)
  return parts.join('; ')
}
