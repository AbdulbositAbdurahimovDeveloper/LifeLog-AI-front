// Created by: Abdulbosit
import { api } from '@/shared/api/client'

export const pushApi = {
  save: (token: string) =>
    api<void>('/me/push-token', { method: 'PUT', json: { token, platform: 'WEB' } }),
  remove: () => api<void>('/me/push-token', { method: 'DELETE' }),
}
