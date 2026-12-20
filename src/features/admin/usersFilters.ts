// Created by: Abdulbosit
import type { Role } from '@/shared/api/types'

export type RoleFilter = Role | ''

export const SORTS = {
  'createdAt,desc': 'Yangilar',
  'lastSeenAt,desc': 'Faollar',
  'name,asc': 'Ism',
} as const

export type SortKey = keyof typeof SORTS
