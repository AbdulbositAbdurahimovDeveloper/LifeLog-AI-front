// Created by: Abdulbosit
import { api } from '@/shared/api/client'
import type { Page } from '@/shared/api/types'

export type Notice = {
  id: number
  /** DAILY_REMINDER, ANNOUNCEMENT; keyin yangi turlar qo'shilishi mumkin */
  type: string
  title: string
  body: string
  link: string | null
  read: boolean
  createdAt: string
}

export const notificationsApi = {
  unreadCount: () => api<{ count: number }>('/me/notifications/unread-count'),
  list: (page: number) => api<Page<Notice>>(`/me/notifications?page=${page}&size=20`),
  markRead: () => api<void>('/me/notifications/read', { method: 'POST' }),
}
