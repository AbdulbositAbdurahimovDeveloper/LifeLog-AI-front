// Created by: Abdulbosit
import { api } from '@/shared/api/client'
import type { Page, Role } from '@/shared/api/types'
import type { Profile, ProfilePatch } from '@/features/profile/api'

export type AdminUser = {
  id: number
  telegramId: number | null
  email: string | null
  username: string | null
  firstName: string | null
  lastName: string | null
  role: Role
  plan: string
  planExpiresAt: string | null
  dailyAiLimit: number | null
  createdAt: string
  lastSeenAt: string | null
  blocked?: boolean
  linked?: Linked
  usedToday?: number
}

export type Linked = {
  telegram: boolean
  telegramId: number | null
  google: boolean
  hasPassword: boolean
}

export type UserUsage = {
  usedToday: number
  effectiveDailyLimit: number
  monthTokens: number
  totalRequests: number
  totalCostUsd: number | null
  lastRequestAt: string | null
}

export type AdminUserDetail = AdminUser & {
  blocked: boolean
  blockedAt: string | null
  blockedReason: string | null
  // Backend eski versiyasida bu maydonlar kelmasligi mumkin
  linked?: Linked
  profile?: Profile | null
  usage?: UserUsage | null
  counts?: { meals: number; weightEntries: number } | null
}

export type UserPatch = Partial<{
  firstName: string
  lastName: string
  username: string
  email: string
}>

export type AuditEntry = {
  id: number
  adminId: number | null
  /** null: admin akkaunti o'chirilgan */
  adminName?: string | null
  /** null: sozlama o'zgarishi yoki o'chirilgan odam */
  targetUserId?: number | null
  targetName?: string | null
  action: string
  details: Record<string, unknown> | null
  createdAt: string
}

export type UsersQuery = {
  page: number
  size: number
  query?: string
  role?: Role
  sort?: string
}

export type UsageSummary = {
  requests: number
  inputTokens: number
  outputTokens: number
  costUsd: number | null
}

export type DailyPoint = UsageSummary & {
  date: string
  activeUsers: number
  newUsers: number
}

export type Stats = {
  today: UsageSummary
  month: UsageSummary
  total: UsageSummary
  // Yangi backend maydonlari: eski backendda bo'lmasligi mumkin
  yesterday?: UsageSummary
  lastMonth?: UsageSummary
  lastMonthToDate?: UsageSummary
  topUsers: {
    userId: number
    firstName: string | null
    username: string | null
    usage: UsageSummary
  }[]
  perModel: Record<string, UsageSummary>
}

export type PeopleCounts = {
  total: number
  admins: number
  users: number
  blocked: number
  activeToday: number
  newThisWeek: number
}

export type FreePool = { tokens: number; usedToday: number }

export type Provider = 'OPENAI' | 'OPENROUTER' | 'ANTHROPIC' | 'GEMINI'
export type ModelRef = { provider: Provider; model: string; candidate?: boolean }
export type AiSettings = {
  active: ModelRef | null
  candidate: ModelRef | null
  candidateTestOk: boolean
}
export type ModelCatalog = {
  provider: Provider
  models: string[]
  page: number
  totalPages: number
}

export type Reach = { users: number; devices: number }
export type Announcement = {
  title: string
  body: string
  link: string | null
  audience: 'ME' | 'ALL'
}

// AI 2 daqiqagacha o'ylaydi; ozgina zaxira: serverning o'z xato javobi ham yetib kelsin
const DRAFT_TIMEOUT_MS = 130_000

const put = <T>(path: string, json: unknown) => api<T>(path, { method: 'PUT', json })
const post = <T>(path: string, json?: unknown) => api<T>(path, { method: 'POST', json })

export const adminApi = {
  users: (q: UsersQuery) => {
    const params = new URLSearchParams({ page: String(q.page), size: String(q.size) })
    if (q.query?.trim()) params.set('query', q.query.trim())
    if (q.role) params.set('role', q.role)
    if (q.sort) params.set('sort', q.sort)
    return api<Page<AdminUser>>(`/admin/users?${params}`)
  },
  user: (id: number) => api<AdminUserDetail>(`/admin/users/${id}`),
  updateUser: (id: number, body: UserPatch) =>
    api<AdminUserDetail>(`/admin/users/${id}`, { method: 'PATCH', json: body }),
  updateProfile: (id: number, body: ProfilePatch) =>
    api<Profile>(`/admin/users/${id}/profile`, { method: 'PATCH', json: body }),
  block: (id: number, blocked: boolean, reason?: string) =>
    put<AdminUserDetail>(`/admin/users/${id}/block`, { blocked, reason: reason || undefined }),
  revokeSessions: (id: number) => post<void>(`/admin/users/${id}/revoke-sessions`),
  deleteUser: (id: number) => api<void>(`/admin/users/${id}?confirm=${id}`, { method: 'DELETE' }),
  journal: (page: number) => api<Page<AuditEntry>>(`/admin/audit?page=${page}&size=20`),
  audit: (id: number, page: number, size = 10) =>
    api<Page<AuditEntry>>(`/admin/users/${id}/audit?page=${page}&size=${size}`),
  setRole: (id: number, role: Role) =>
    api<AdminUser>(`/admin/users/${id}/role`, { method: 'PATCH', json: { role } }),
  setLimit: (id: number, limit: number | null) =>
    put<AdminUser>(`/admin/users/${id}/limit`, { limit }),
  setPlan: (id: number, planCode: string, expiresAt: string | null) =>
    put<AdminUser>(`/admin/users/${id}/plan`, { planCode, expiresAt }),
  stats: () => api<Stats>('/admin/stats'),
  daily: (from: string, to: string) =>
    api<DailyPoint[]>(`/admin/stats/daily?from=${from}&to=${to}`),
  counts: () => api<PeopleCounts>('/admin/people-counts'),
  freePool: () => api<FreePool>('/admin/settings/free-pool'),
  setFreePool: (tokens: number) => put<FreePool>('/admin/settings/free-pool', { tokens }),
  aiStatus: () => api<{ settings: AiSettings }>('/admin/ai'),
  models: (provider: Provider, query: string, page: number) =>
    api<ModelCatalog>(
      `/admin/ai/providers/${provider}/models?query=${encodeURIComponent(query)}&page=${page}`,
    ),
  setCandidate: (provider: Provider, model: string) =>
    put<{ settings: AiSettings }>('/admin/ai/candidate', { provider, model }),
  clearCandidate: () => api<{ settings: AiSettings }>('/admin/ai/candidate', { method: 'DELETE' }),
  startTest: () => post<{ settings: AiSettings }>('/admin/ai/test-mode/start'),
  stopTest: () => post<{ settings: AiSettings }>('/admin/ai/test-mode/stop'),
  setPrices: (inputPerMillion: number, outputPerMillion: number) =>
    put<{ settings: AiSettings }>('/admin/ai/prices', { inputPerMillion, outputPerMillion }),
  activate: () => post<{ settings: AiSettings }>('/admin/ai/activate'),
  /** AI matnni yozib beradi, hech kimga yubormaydi. */
  draftAnnouncement: (json: { title: string; body: string; prompt: string }) =>
    api<{ title: string; body: string; aiUsed: boolean }>('/admin/notifications/draft', {
      method: 'POST',
      json,
      timeoutMs: DRAFT_TIMEOUT_MS,
    }),
  announcementReach: (audience: Announcement['audience']) =>
    api<Reach>(`/admin/notifications/reach?audience=${audience}`),
  sendAnnouncement: (json: Announcement) => post<Reach>('/admin/notifications', json),
}
