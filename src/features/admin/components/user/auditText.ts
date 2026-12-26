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
  USER_DELETED: "Foydalanuvchi o'chirildi",
  AI_CANDIDATE_SET: 'Sinov uchun model tanlandi',
  AI_CANDIDATE_CANCELLED: 'Model tanlovi bekor qilindi',
  AI_MODEL_ACTIVATED: 'AI model yoqildi',
  AI_PRICE_CHANGED: "AI narxi o'zgardi",
  FREE_POOL_CHANGED: "Umumiy bepul limit o'zgardi",
}

function show(v: unknown): string {
  if (v === null || v === undefined || v === '') return '—'
  if (typeof v !== 'object') return String(v)
  const price = v as { input?: unknown; output?: unknown }
  return `kirish $${show(price.input)}, chiqish $${show(price.output)}`
}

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
    const model = details.model ? `${show(details.provider)}/${show(details.model)}: ` : ''
    return `${model}${show(details.from)} → ${show(details.to)}${exp}`
  }
  const parts: string[] = []
  if (details.userId) parts.push(`id: ${show(details.userId)}`)
  if (details.previousRole) parts.push(`oldingi rol: ${show(details.previousRole)}`)
  if (details.restoredRole) parts.push(`tiklangan rol: ${show(details.restoredRole)}`)
  if (details.reason) parts.push(`sabab: ${show(details.reason)}`)
  return parts.join('; ')
}
