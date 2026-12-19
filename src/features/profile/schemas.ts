// Created by: Abdulbosit
import { z } from 'zod'
import type { Activity, Goal, Sex } from './api'

const num = (label: string, min: number, max: number) =>
  z
    .number({ error: `${label} kiriting` })
    .min(min, `${label} ${min} dan kam bo'lmasin`)
    .max(max, `${label} ${max} dan oshmasin`)

export const bodySchema = z.object({
  sex: z.enum(['MALE', 'FEMALE'], { error: 'Jinsni tanlang' }),
  age: num('Yosh', 5, 100),
  heightCm: num("Bo'y", 100, 250),
  weightKg: num('Vazn', 25, 300),
  activity: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE'], {
    error: 'Faollikni tanlang',
  }),
  goal: z.enum(['LOSE', 'MAINTAIN', 'GAIN'], { error: 'Maqsadni tanlang' }),
})
export type BodyValues = z.infer<typeof bodySchema>

export const manualTargetSchema = z.object({ manualTarget: num('Norma', 800, 6000) })

export const credentialsSchema = z.object({
  email: z.email("To'g'ri email kiriting").max(254),
  password: z.string().min(8, 'Kamida 8 ta belgi').max(72, '72 ta belgidan oshmasin'),
})

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Joriy parolni kiriting'),
  newPassword: z.string().min(8, 'Kamida 8 ta belgi').max(72, '72 ta belgidan oshmasin'),
})

export const SEX_LABEL: Record<Sex, string> = { MALE: 'Erkak', FEMALE: 'Ayol' }
export const GOAL_LABEL: Record<Goal, string> = {
  LOSE: 'Vazn tashlash',
  MAINTAIN: 'Saqlash',
  GAIN: "Vazn yig'ish",
}
export const ACTIVITY_LABEL: Record<Activity, string> = {
  SEDENTARY: 'Kam harakat',
  LIGHT: 'Yengil',
  MODERATE: "O'rtacha",
  ACTIVE: 'Faol',
  VERY_ACTIVE: 'Juda faol',
}
