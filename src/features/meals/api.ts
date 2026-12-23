// Created by: Abdulbosit
import { api, ApiError } from '@/shared/api/client'
import type { MealStatus, MealType, Totals } from '@/shared/api/types'

export type MealItem = {
  position: number
  name: string
  grams: number
  gramsSource: string
  kcal: number
  kcalPer100: number
  proteinPer100: number
  fatPer100: number
  carbsPer100: number
  confidence: number
  userCorrected: boolean
}

export type Question = {
  key: number
  itemIndex: number
  type: 'GRAMS' | 'CHOICE' | 'TEXT'
  text: string
  options: string[]
  /** Tugma yozuvi, `options` bilan bir xil tartibda; eski backend bermaydi */
  optionLabels?: string[]
}

export type Meal = {
  id: number
  status: MealStatus
  mealType: MealType
  inputType: 'PHOTO' | 'TEXT' | 'LABEL'
  eatenAt: string
  localDate: string
  items: MealItem[]
  totals: Totals
  currentQuestion: Question | null
}

export type Answer = { questionKey: number; optionIndex?: number; text?: string }
export type MealPhoto = { url: string; expiresAt: string }

const post = <T>(path: string, json?: unknown) => api<T>(path, { method: 'POST', json })

export const mealApi = {
  fromText: (text: string) => post<Meal[]>('/meals', { text }),
  fromPhotos: (files: File[], caption?: string) => {
    const form = new FormData()
    files.forEach((f) => form.append('photos', f))
    if (caption) form.append('caption', caption)
    return api<Meal[]>('/meals', { method: 'POST', form })
  },
  get: (id: number) => api<Meal>(`/meals/${id}`),
  answer: (id: number, a: Answer) => post<Meal>(`/meals/${id}/answers`, a),
  skip: (id: number, key: number) => post<Meal>(`/meals/${id}/questions/${key}/skip`),
  correctGrams: (id: number, position: number, grams: number) =>
    api<Meal>(`/meals/${id}/items/${position}`, { method: 'PATCH', json: { grams } }),
  rename: (id: number, position: number, name: string) =>
    api<Meal>(`/meals/${id}/items/${position}`, { method: 'PATCH', json: { name } }),
  addItem: (id: number, text: string) => post<Meal>(`/meals/${id}/items`, { text }),
  removeItem: (id: number, position: number) =>
    api<Meal>(`/meals/${id}/items/${position}`, { method: 'DELETE' }),
  setType: (id: number, mealType: MealType) =>
    api<Meal>(`/meals/${id}`, { method: 'PATCH', json: { mealType } }),
  confirm: (id: number) => post<Meal>(`/meals/${id}/confirm`),
  cancel: (id: number) => post<Meal>(`/meals/${id}/cancel`),
  photos: (id: number) => api<MealPhoto[]>(`/meals/${id}/photos`),
}

export const LIST_CHANGED = "Ro'yxat yangilandi, qayta urinib ko'ring."

/** `409`: ro'yxat boshqa joydan o'zgargan yoki ovqat yakunlangan. Hozirgi holati; yuklanmasa `null`. */
export const reloadOnConflict = async (e: unknown, id: number): Promise<Meal | null> =>
  e instanceof ApiError && e.code === 'MEAL_NOT_ACTIVE' ? mealApi.get(id).catch(() => null) : null
