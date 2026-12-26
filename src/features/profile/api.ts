// Created by: Abdulbosit
import type { Verification } from '@/features/auth'
import { api } from '@/shared/api/client'

export type Sex = 'MALE' | 'FEMALE'
export type Activity = 'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'VERY_ACTIVE'
export type Goal = 'LOSE' | 'MAINTAIN' | 'GAIN'

export type Profile = {
  sex: Sex | null
  age: number | null
  heightCm: number | null
  weightKg: number | null
  activity: Activity | null
  goal: Goal | null
  dailyTargetKcal: number | null
  targetManual: boolean
  belowFloor?: boolean
  onboardingCompleted: boolean
  timezone: string
  reminderEnabled: boolean
  reminderTime: string | null
}

export type ProfilePatch = Partial<{
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  /** true: yangi o'lchov; aks holda vazn tarixidagi oxirgi yozuv to'g'rilanadi */
  weightIsNew: boolean
  activity: Activity
  goal: Goal
  manualTarget: number
  autoTarget: boolean
  timezone: string
  reminderTime: string
  reminderEnabled: boolean
}>

export type Limits = {
  plan: string
  planExpiresAt: string | null
  dailyTokenLimit: number
  usedToday: number
}

export const profileApi = {
  get: () => api<Profile>('/me/profile'),
  patch: (body: ProfilePatch) => api<Profile>('/me/profile', { method: 'PATCH', json: body }),
  limits: () => api<Limits>('/me/limits'),
  setCredentials: (email: string, password: string) =>
    api<Verification>('/me/credentials', { method: 'POST', json: { email, password } }),
  verifyCredentials: (code: string) =>
    api<null>('/me/credentials/verify', { method: 'POST', json: { code } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<void>('/me/password', { method: 'POST', json: { currentPassword, newPassword } }),
}

/** Backend `onboardingCompleted` ni web API orqali o'zgartirmaydi (faqat Telegram oqimi): to'liqlikni maydonlardan aniqlaymiz. */
export const isProfileComplete = (p: Profile): boolean =>
  [p.sex, p.age, p.heightCm, p.weightKg, p.activity, p.goal].every((v) => v !== null)
