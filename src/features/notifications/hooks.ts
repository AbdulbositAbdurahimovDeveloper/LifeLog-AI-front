// Created by: Abdulbosit
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from './api'

export const NOTIFICATIONS_KEY = ['notifications']
const COUNT_KEY = [...NOTIFICATIONS_KEY, 'count']

export const useUnreadCount = () =>
  useQuery({
    queryKey: COUNT_KEY,
    queryFn: notificationsApi.unreadCount,
    select: (d) => d.count,
    staleTime: 0,
    refetchOnWindowFocus: true, // tab orqa fonda turganda kelgan xabarlar ham sanalsin
  })

/** Har ochilganda boshidan yuklanadi. */
export const useNotifications = () =>
  useInfiniteQuery({
    queryKey: [...NOTIFICATIONS_KEY, 'list'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
    staleTime: 0,
    gcTime: 0,
  })

/** Ro'yxat qayta yuklanmaydi: hozirgina o'qilganlar shu ochilishda ajralib turaveradi. */
export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onMutate: () => qc.cancelQueries({ queryKey: COUNT_KEY }), // yo'ldagi eski son 0 ni bosib ketmasin
    onSuccess: () => qc.setQueryData(COUNT_KEY, { count: 0 }),
  })
}
