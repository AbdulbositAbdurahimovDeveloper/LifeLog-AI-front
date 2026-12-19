// Created by: Abdulbosit
import { useQuery } from '@tanstack/react-query'
import { dayApi } from './api'

/** `date === null` — bugun. */
export const useDay = (date: string | null) =>
  useQuery({
    queryKey: ['days', date ?? 'today'],
    queryFn: () => (date ? dayApi.day(date) : dayApi.today()),
  })

export const useToday = () => useDay(null)

export const useWeek = (end?: string) =>
  useQuery({ queryKey: ['days', 'week', end ?? 'now'], queryFn: () => dayApi.week(end) })
