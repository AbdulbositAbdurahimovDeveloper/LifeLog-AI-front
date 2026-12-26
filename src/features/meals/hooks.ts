// Created by: Abdulbosit
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MealType } from '@/shared/api/types'
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { LIST_CHANGED, mealApi, reloadOnConflict, type Answer, type Meal } from './api'

export const useMeal = (id: number | null) =>
  useQuery({
    queryKey: ['meals', id],
    queryFn: () => mealApi.get(id as number),
    enabled: id !== null,
  })

export const useMealPhotos = (id: number | null) =>
  useQuery({
    queryKey: ['meals', id, 'photos'],
    queryFn: () => mealApi.photos(id as number),
    enabled: id !== null,
    staleTime: 5 * 60_000, // havola 10 daqiqa amal qiladi
  })

export function useCancelMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => mealApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['days'] }),
  })
}

export function useSetMealType() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, type }: { id: number; type: MealType }) => mealApi.setType(id, type),
    onSuccess: (meal) => {
      qc.setQueryData(['meals', meal.id], meal)
      return qc.invalidateQueries({ queryKey: ['days'] })
    },
  })
}

/**
 * Saqlangan ovqatning taomlarini tahrirlash: gramm, nom, o'chirish, qo'shish.
 * Savol faqat shu oynadagi tahrirdan keyin beriladi (`asking`): eski ovqat ochilganda so'ralmaydi.
 */
export function useEditMeal(id: number) {
  const qc = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [editedId, setEditedId] = useState<number | null>(null)

  const run = async (fn: () => Promise<Meal>): Promise<boolean> => {
    setBusy(true)
    setError(null)
    try {
      const meal = await fn()
      qc.setQueryData(['meals', id], meal)
      setEditedId(id)
      await qc.invalidateQueries({ queryKey: ['days'] })
      return true
    } catch (e) {
      const fresh = await reloadOnConflict(e, id)
      if (fresh) {
        qc.setQueryData(['meals', id], fresh)
        void qc.invalidateQueries({ queryKey: ['days'] })
      }
      setError(fresh?.status === 'SAVED' ? LIST_CHANGED : errorMessage(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  return {
    busy,
    error,
    asking: editedId === id,
    reset: () => {
      setError(null)
      setEditedId(null)
    },
    answer: (a: Answer) => run(() => mealApi.answer(id, a)),
    skip: (key: number) => run(() => mealApi.skip(id, key)),
    correctGrams: (position: number, grams: number) =>
      run(() => mealApi.correctGrams(id, position, grams)),
    rename: (position: number, name: string) => run(() => mealApi.rename(id, position, name)),
    removeItem: (position: number) => run(() => mealApi.removeItem(id, position)),
    addItem: (text: string) => run(() => mealApi.addItem(id, text)),
  }
}
