// Created by: Abdulbosit
import type { MealType } from '@/shared/api/types'

// Raqamlar: bo'shliq bilan guruhlash va o'nli vergul ("2 100", "80,5"); 'uz' locale brauzerlarda to'liq emas.
const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

export const formatKcal = (n: number): string => number.format(Math.round(n))
export const formatGrams = (n: number): string => `${decimal.format(n)} g`
export const formatKg = (n: number): string => `${decimal.format(n)} kg`
export const formatSigned = (n: number): string => `${n > 0 ? '+' : ''}${decimal.format(n)}`

const MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]
const WEEKDAYS = ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha']

function parse(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
}

/** "2026-12-17" → "17 dekabr, Pay" (vaqt zonasi siljishisiz). */
export function formatDate(iso: string): string {
  const d = parse(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${WEEKDAYS[d.getDay()]}`
}

/** ISO vaqt (UTC) → "17 dekabr 21:10" (brauzer vaqt zonasida). */
export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${hh}:${mm}`
}

/** Kiritilayotgan butun son: faqat raqam qoladi va minglarga bo'linadi ("1234567" → "1 234 567"). */
export function groupDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/** "2026-12-17" → "17.12" */
export const formatDayMonth = (iso: string): string => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`

/** "2026-12-17" → "17 dekabr" */
export function formatDayMonthName(iso: string): string {
  const d = parse(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** Pul: kichik summalar ($0.0023) yo'qolib ketmasin. */
export function formatUsd(n: number | null): string {
  if (n === null) return '—'
  return `$${n.toFixed(n !== 0 && Math.abs(n) < 0.1 ? 4 : 2)}`
}

export const weekdayShort = (iso: string): string => WEEKDAYS[parse(iso).getDay()] ?? ''

export const MEAL_TYPE_LABEL: Record<MealType, string> = {
  BREAKFAST: 'Nonushta',
  LUNCH: 'Tushlik',
  DINNER: 'Kechki ovqat',
  SNACK: 'Gazak',
}
export const mealTypeLabel = (t: MealType): string => MEAL_TYPE_LABEL[t]
