// Created by: Abdulbosit
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { Role } from '@/shared/api/types'
import type { ProfilePatch } from '@/features/profile/api'
import { adminApi, type Provider, type UserPatch, type UsersQuery } from './api'

/** Ro'yxat sahifa-sahifa yuklanadi: pastga surilganda keyingisi olinadi. */
export const useAdminUsers = (q: Omit<UsersQuery, 'page'>) =>
  useInfiniteQuery({
    queryKey: ['admin', 'users', q],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => adminApi.users({ ...q, page: pageParam }),
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })

export const useAdminUser = (id: number) =>
  useQuery({ queryKey: ['admin', 'user', id], queryFn: () => adminApi.user(id) })

export const useUserAudit = (id: number, page: number) =>
  useQuery({
    queryKey: ['admin', 'audit', id, page],
    queryFn: () => adminApi.audit(id, page),
    placeholderData: keepPreviousData,
  })

export const useJournal = (page: number) =>
  useQuery({
    queryKey: ['admin', 'journal', page],
    queryFn: () => adminApi.journal(page),
    placeholderData: keepPreviousData,
    staleTime: 0, // yozuvlar botdan ham qo'shiladi: har ochilganda yangisi olinadi
  })

/** Odam ma'lumoti o'zgargach: ro'yxat, batafsil va tarix qayta yuklanadi. */
function useUserAction<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  })
}

export const useUpdateUser = (id: number) =>
  useUserAction((body: UserPatch) => adminApi.updateUser(id, body))
export const useUpdateUserProfile = (id: number) =>
  useUserAction((body: ProfilePatch) => adminApi.updateProfile(id, body))
export const useBlockUser = (id: number) =>
  useUserAction((v: { blocked: boolean; reason?: string }) =>
    adminApi.block(id, v.blocked, v.reason),
  )
export const useRevokeSessions = (id: number) => useUserAction(() => adminApi.revokeSessions(id))

export function useDeleteUser(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => adminApi.deleteUser(id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ['admin', 'user', id] })
      qc.removeQueries({ queryKey: ['admin', 'audit', id] })
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] })
      void qc.invalidateQueries({ queryKey: ['admin', 'counts'] })
    },
  })
}

function useUserMutation<V>(fn: (id: number, v: V) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, value }: { id: number; value: V }) => fn(id, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  })
}

export const useSetRole = () => useUserMutation<Role>(adminApi.setRole)
export const useSetLimit = () => useUserMutation<number | null>(adminApi.setLimit)
export const useSetPlan = () =>
  useUserMutation<{ planCode: string; expiresAt: string | null }>((id, v) =>
    adminApi.setPlan(id, v.planCode, v.expiresAt),
  )

export const useStats = () => useQuery({ queryKey: ['admin', 'stats'], queryFn: adminApi.stats })
const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Oxirgi `days` kun (bugun bilan), kunma-kun. */
export function useDailyStats(days: number) {
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - (days - 1))
  const [f, t] = [isoDay(from), isoDay(to)]
  return useQuery({
    queryKey: ['admin', 'daily', f, t],
    queryFn: () => adminApi.daily(f, t),
    placeholderData: keepPreviousData,
  })
}

export const usePeopleCounts = () =>
  useQuery({ queryKey: ['admin', 'counts'], queryFn: adminApi.counts })
export const useFreePool = () =>
  useQuery({ queryKey: ['admin', 'free-pool'], queryFn: adminApi.freePool })

export function useSetFreePool() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (tokens: number) => adminApi.setFreePool(tokens),
    onSuccess: (data) => qc.setQueryData(['admin', 'free-pool'], data),
  })
}

export const useAiStatus = () =>
  useQuery({ queryKey: ['admin', 'ai'], queryFn: adminApi.aiStatus, select: (d) => d.settings })

/** Model katalogi sahifa-sahifa: ro'yxat oxiriga kelinganda keyingisi olinadi. */
export const useModels = (provider: Provider, query: string) =>
  useInfiniteQuery({
    queryKey: ['admin', 'ai', 'models', provider, query],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => adminApi.models(provider, query, pageParam),
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
    retry: false,
    staleTime: 5 * 60_000, // katalog kam o'zgaradi
    placeholderData: keepPreviousData,
  })

/** AI oqimidagi har bir amal holatni qayta yuklaydi. */
function useAiAction<V = void>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'ai'] }),
  })
}

export const useSetCandidate = () =>
  useAiAction((v: { provider: Provider; model: string }) =>
    adminApi.setCandidate(v.provider, v.model),
  )
export const useClearCandidate = () => useAiAction(adminApi.clearCandidate)
export const useStartTest = () => useAiAction(adminApi.startTest)
export const useStopTest = () => useAiAction(adminApi.stopTest)
export const useSetPrices = () =>
  useAiAction((v: { input: number; output: number }) => adminApi.setPrices(v.input, v.output))
export const useActivate = () => useAiAction(adminApi.activate)
