// Created by: Abdulbosit
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Role } from '@/shared/api/types'
import { adminApi, type Provider } from './api'

export const useAdminUsers = (page: number, size = 20) =>
  useQuery({
    queryKey: ['admin', 'users', page],
    queryFn: () => adminApi.users(page, size),
    placeholderData: (p) => p,
  })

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

export const useModels = (provider: Provider, query: string, page: number) =>
  useQuery({
    queryKey: ['admin', 'ai', 'models', provider, query, page],
    queryFn: () => adminApi.models(provider, query, page),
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
