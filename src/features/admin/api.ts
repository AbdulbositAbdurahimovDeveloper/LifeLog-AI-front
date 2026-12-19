// Created by: Abdulbosit
import { api } from '@/shared/api/client'
import type { Page, Role } from '@/shared/api/types'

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
}

export type UsageSummary = {
  requests: number
  inputTokens: number
  outputTokens: number
  costUsd: number | null
}

export type Stats = {
  today: UsageSummary
  month: UsageSummary
  total: UsageSummary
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

const put = <T>(path: string, json: unknown) => api<T>(path, { method: 'PUT', json })
const post = <T>(path: string, json?: unknown) => api<T>(path, { method: 'POST', json })

export const adminApi = {
  users: (page: number, size: number) =>
    api<Page<AdminUser>>(`/admin/users?page=${page}&size=${size}`),
  setRole: (id: number, role: Role) =>
    api<AdminUser>(`/admin/users/${id}/role`, { method: 'PATCH', json: { role } }),
  setLimit: (id: number, limit: number | null) =>
    put<AdminUser>(`/admin/users/${id}/limit`, { limit }),
  setPlan: (id: number, planCode: string, expiresAt: string | null) =>
    put<AdminUser>(`/admin/users/${id}/plan`, { planCode, expiresAt }),
  stats: () => api<Stats>('/admin/stats'),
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
}
