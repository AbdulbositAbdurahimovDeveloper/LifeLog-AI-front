// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import type { MealType } from '@/shared/api/types'
import { LIST_CHANGED, mealApi, reloadOnConflict, type Answer, type Meal } from './api'

export type Phase = 'input' | 'analyzing' | 'review' | 'done'
export type StartInput = { text?: string; photos?: File[]; caption?: string }

/**
 * Ovqat qo'shish oqimi holati: AI qoralamalari, joriy qoralama va xato.
 * Har amal javobidagi to'liq `Meal` bilan joriy qoralamani almashtiradi.
 */
export function useMealFlow() {
  const qc = useQueryClient()
  const [drafts, setDrafts] = useState<Meal[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('input')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const active = drafts[index]

  const reset = useCallback(() => {
    setDrafts([])
    setIndex(0)
    setPhase('input')
    setError(null)
    setBusy(false)
  }, [])

  const replace = (m: Meal) => setDrafts((ds) => ds.map((d) => (d.id === m.id ? m : d)))

  /** Joriy qoralama yakunlandi (saqlandi yoki bekor): keyingisiga o'tadi yoki tugatadi. */
  const advance = (id: number) => {
    void qc.invalidateQueries({ queryKey: ['days'] })
    const left = drafts.filter((d) => d.id !== id)
    setDrafts(left)
    setIndex(0)
    if (left.length === 0) setPhase('done')
  }

  /** `true` — amal bajarildi, `false` — xato `error` da. */
  const guard = async (run: () => Promise<void>): Promise<boolean> => {
    setBusy(true)
    setError(null)
    try {
      await run()
      return true
    } catch (e) {
      setError(errorMessage(e))
      const fresh = active ? await reloadOnConflict(e, active.id) : null
      if (fresh?.status === 'DRAFT') {
        replace(fresh)
        setError(LIST_CHANGED)
      } else if (fresh) advance(fresh.id)
      return false
    } finally {
      setBusy(false)
    }
  }

  const start = (input: StartInput) =>
    guard(async () => {
      setPhase('analyzing')
      try {
        const meals = input.photos?.length
          ? await mealApi.fromPhotos(input.photos, input.text)
          : await mealApi.fromText(input.text ?? '')
        setDrafts(meals)
        setIndex(0)
        setPhase('review')
      } catch (e) {
        setPhase('input')
        throw e
      }
    })

  const act = (fn: (id: number) => Promise<Meal>) =>
    guard(async () => {
      if (active) replace(await fn(active.id))
    })

  return {
    phase,
    busy,
    error,
    active,
    position: index + 1,
    total: drafts.length,
    start,
    reset,
    answer: (a: Answer) => act((id) => mealApi.answer(id, a)),
    skip: (key: number) => act((id) => mealApi.skip(id, key)),
    correctGrams: (position: number, grams: number) =>
      act((id) => mealApi.correctGrams(id, position, grams)),
    rename: (position: number, name: string) => act((id) => mealApi.rename(id, position, name)),
    addItem: (text: string) => act((id) => mealApi.addItem(id, text)),
    removeItem: (position: number) => act((id) => mealApi.removeItem(id, position)),
    setType: (t: MealType) => act((id) => mealApi.setType(id, t)),
    confirm: () =>
      guard(async () => {
        if (!active) return
        await mealApi.confirm(active.id)
        advance(active.id)
      }),
    cancel: () =>
      guard(async () => {
        if (!active) return
        await mealApi.cancel(active.id)
        advance(active.id)
      }),
  }
}

export type MealFlow = ReturnType<typeof useMealFlow>
