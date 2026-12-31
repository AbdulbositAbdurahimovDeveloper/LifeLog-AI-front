// Created by: Abdulbosit
import type { Me } from '@/features/auth'
import type { DayResponse, DaySummary } from '@/features/day/api'
import type { Answer, Meal, MealItem } from '@/features/meals/api'
import type { Notice } from '@/features/notifications/api'
import type { Activity, Goal, Limits, Profile, ProfilePatch } from '@/features/profile/api'
import type { LogResult, WeightPoint } from '@/features/weight/api'
import type { ApiEnvelope, MealType, Totals } from '@/shared/api/types'
import { type Dish, findFood, FOODS, parseMeal, photoUrl, PHOTOS, toItem } from './foods'

/**
 * Serverning xotiradagi o'rnini bosuvchi: ovqat qo'shish, tahrirlash, vazn va profil amallari
 * haqiqiydek ishlaydi, lekin hech narsa tarmoqqa chiqmaydi va sahifa yangilansa hammasi qaytadan boshlanadi.
 */
const HISTORY_DAYS = 30
const ANALYZE_MS = 1900
const ACTION_MS = 220
const TOKENS_PER_ANALYSIS = 1_850

type Menu = { type: MealType; hour: number; dish: Dish; photo?: string }
const breakfastEgg: Menu = {
  type: 'BREAKFAST',
  hour: 8,
  dish: [
    [FOODS.egg, 110],
    [FOODS.bread, 60],
    [FOODS.tea, 230],
  ],
}
const breakfastOats: Menu = {
  type: 'BREAKFAST',
  hour: 8,
  dish: [
    [FOODS.oats, 250],
    [FOODS.banana, 120],
  ],
}
const snack: Menu = {
  type: 'SNACK',
  hour: 16,
  dish: [
    [FOODS.apple, 180],
    [FOODS.walnut, 20],
  ],
}
const photoMenu = (type: MealType, hour: number, photo: string, dish: Dish): Menu => ({
  type,
  hour,
  photo,
  dish,
})
const lunchOsh = photoMenu('LUNCH', 13, 'osh', [
  [FOODS.osh, 350],
  [FOODS.achichuk, 150],
])
const lunchLagman = photoMenu('LUNCH', 13, 'lagmon', [[FOODS.lagman, 450]])
const dinnerChicken = photoMenu('DINNER', 19, 'tovuq', [
  [FOODS.chicken, 180],
  [FOODS.buckwheat, 220],
])
const dinnerManti = photoMenu('DINNER', 20, 'manti', [[FOODS.manti, 300]])

// Bugun hali kechki ovqat yo'q; oldingi kunlar shu to'rttasi navbat bilan takrorlanadi
const TODAY_MENU = [breakfastEgg, lunchOsh, snack]
const PAST_MENUS = [
  [breakfastOats, lunchLagman, dinnerManti],
  [breakfastEgg, lunchLagman, dinnerChicken, snack],
  [breakfastOats, lunchOsh, dinnerChicken],
  [breakfastEgg, lunchOsh, dinnerManti, snack],
]

const isoDaysAgo = (n: number): string => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const two = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

const totalsOf = (items: MealItem[]): Totals => {
  const sum = (per100: (i: MealItem) => number) =>
    Math.round(items.reduce((a, i) => a + (per100(i) * i.grams) / 100, 0) * 10) / 10
  return {
    kcal: sum((i) => i.kcalPer100),
    protein: sum((i) => i.proteinPer100),
    fat: sum((i) => i.fatPer100),
    carbs: sum((i) => i.carbsPer100),
  }
}

const meals = new Map<number, Meal>()
const photos = new Map<number, string>()
let nextId = 1

function addMeal(meal: Omit<Meal, 'id' | 'totals'>, photo?: string): Meal {
  const saved: Meal = { ...meal, id: nextId++, totals: totalsOf(meal.items) }
  meals.set(saved.id, saved)
  if (photo) photos.set(saved.id, photo)
  return saved
}

for (let ago = HISTORY_DAYS; ago >= 0; ago--) {
  const menus = ago === 0 ? TODAY_MENU : (PAST_MENUS[ago % PAST_MENUS.length] ?? [])
  const date = isoDaysAgo(ago)
  for (const m of menus)
    addMeal(
      {
        status: 'SAVED',
        mealType: m.type,
        inputType: m.photo ? 'PHOTO' : 'TEXT',
        eatenAt: new Date(`${date}T${String(m.hour).padStart(2, '0')}:10:00`).toISOString(),
        localDate: date,
        items: m.dish.map(([f, grams], i) => toItem(f, grams, i)),
        currentQuestion: null,
      },
      m.photo && photoUrl(m.photo),
    )
}

const limits: Limits = {
  plan: 'FREE',
  planExpiresAt: null,
  dailyTokenLimit: 50_000,
  usedToday: 18_400,
}
let me: Omit<Me, keyof Limits> = {
  id: 1,
  role: 'USER',
  firstName: 'Aziz',
  email: 'aziz@example.com',
  telegramLinked: true,
  googleLinked: true,
  hasPassword: true,
}

const ACTIVITY_FACTOR: Record<Activity, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
}
const GOAL_FACTOR: Record<Goal, number> = { LOSE: 0.85, MAINTAIN: 1, GAIN: 1.15 }

/** Mifflin–St Jeor bo'yicha taxminiy norma, 10 gacha yaxlitlangan. */
function autoTarget(p: Profile): number {
  const base =
    10 * (p.weightKg ?? 0) +
    6.25 * (p.heightCm ?? 0) -
    5 * (p.age ?? 0) +
    (p.sex === 'FEMALE' ? -161 : 5)
  const kcal = base * ACTIVITY_FACTOR[p.activity ?? 'LIGHT'] * GOAL_FACTOR[p.goal ?? 'MAINTAIN']
  return Math.round(kcal / 10) * 10
}

let profile: Profile = {
  sex: 'MALE',
  age: 27,
  heightCm: 178,
  weightKg: 81.8,
  activity: 'LIGHT',
  goal: 'LOSE',
  dailyTargetKcal: 2100,
  targetManual: false,
  onboardingCompleted: true,
  timezone: 'Asia/Tashkent',
  reminderEnabled: true,
  reminderTime: '20:30:00',
}

const weight: WeightPoint[] = [
  84.6, 84.1, 84.3, 83.6, 83.2, 83.4, 82.9, 82.5, 82.7, 82.1, 81.8,
].map((kg, i, all) => ({ date: isoDaysAgo((all.length - 1 - i) * 6 + 1), kg }))

let notices: Notice[] = [
  {
    id: 2,
    type: 'DAILY_REMINDER',
    title: 'Kechki ovqatni yozamizmi?',
    body: "Bugun nonushta va tushlikni yozdingiz. Kechki ovqatni ham qo'shsangiz, kun to'liq bo'ladi.",
    link: '/today',
    read: false,
    createdAt: new Date(`${isoDaysAgo(1)}T20:30:00`).toISOString(),
  },
  {
    id: 1,
    type: 'ANNOUNCEMENT',
    title: 'Vazn grafigi yangilandi',
    body: "Endi vazningiz o'zgarishini bir qarashda ko'rasiz.",
    link: '/weight',
    read: true,
    createdAt: new Date(`${isoDaysAgo(4)}T12:00:00`).toISOString(),
  },
]

function patchProfile({ manualTarget, autoTarget: auto, weightIsNew, ...rest }: ProfilePatch) {
  profile = { ...profile, ...rest }
  if (rest.reminderTime) profile.reminderEnabled = true
  if (manualTarget !== undefined) profile.targetManual = true
  if (auto) profile.targetManual = false
  if (rest.weightKg !== undefined) {
    if (weightIsNew) logPoint(rest.weightKg)
    else
      weight[weight.length - 1] = { date: weight.at(-1)?.date ?? isoDaysAgo(0), kg: rest.weightKg }
  }
  profile.dailyTargetKcal =
    manualTarget ?? (profile.targetManual ? profile.dailyTargetKcal : autoTarget(profile))
  return profile
}

function logPoint(kg: number) {
  const today = isoDaysAgo(0)
  if (weight.at(-1)?.date === today) weight.pop()
  weight.push({ date: today, kg })
}

function logWeight(kg: number): LogResult {
  logPoint(kg)
  const before = profile.dailyTargetKcal
  profile = { ...profile, weightKg: kg }
  if (!profile.targetManual) profile.dailyTargetKcal = autoTarget(profile)
  const since = (p?: WeightPoint) => (p ? Math.round((kg - p.kg) * 10) / 10 : null)
  return {
    current: kg,
    changeSinceFirst: since(weight[0]),
    changeSince7Days: since(weight.find((p) => p.date >= isoDaysAgo(7))),
    newTarget: profile.dailyTargetKcal === before ? null : profile.dailyTargetKcal,
  }
}

function summaryOf(date: string): DaySummary {
  const list = [...meals.values()]
    .filter((m) => m.localDate === date && m.status === 'SAVED')
    .sort((a, b) => a.eatenAt.localeCompare(b.eatenAt))
  const kcalByType: DaySummary['kcalByType'] = {}
  for (const m of list) kcalByType[m.mealType] = (kcalByType[m.mealType] ?? 0) + m.totals.kcal
  return {
    date,
    kcalByType,
    totals: totalsOf(list.flatMap((m) => m.items)),
    target: profile.dailyTargetKcal,
    goal: profile.goal,
    meals: list.map((m) => ({
      mealId: m.id,
      type: m.mealType,
      kcal: m.totals.kcal,
      title: m.items.map((i, n) => (n ? i.name.toLowerCase() : i.name)).join(', '),
    })),
  }
}

const dayOf = (daysAgo: number): DayResponse => ({
  summary: summaryOf(isoDaysAgo(daysAgo)),
  previousDate: daysAgo < HISTORY_DAYS ? isoDaysAgo(daysAgo + 1) : null,
  nextDate: daysAgo > 0 ? isoDaysAgo(daysAgo - 1) : null,
})

const typeByHour = (h: number): MealType =>
  h < 5 ? 'SNACK' : h < 11 ? 'BREAKFAST' : h < 16 ? 'LUNCH' : h < 18 ? 'SNACK' : 'DINNER'

/** "AI tahlili": rasm nomidan yoki matndan taomlarni topadi, grammi aytilmagan bo'lsa savol beradi. */
function analyze(text: string, files: File[]): Meal[] {
  const [photo] = files
  const known = photo && PHOTOS[photo.name.replace(/\.\w+$/, '')]
  const found = photo
    ? (known ?? PHOTOS.osh)!.dish.map(([food, grams]) => ({ food, grams, exact: false }))
    : parseMeal(text)
  limits.usedToday = Math.min(limits.dailyTokenLimit, limits.usedToday + TOKENS_PER_ANALYSIS)
  const now = new Date()
  const ask = found.findIndex((f) => !f.exact)
  const typical = found[ask]?.grams ?? 0
  const step = typical >= 150 ? 50 : 10
  const options = [0.7, 1, 1.4].map((k) => String(Math.round((typical * k) / step) * step))
  return [
    addMeal(
      {
        status: 'DRAFT',
        mealType: typeByHour(now.getHours()),
        inputType: photo ? 'PHOTO' : 'TEXT',
        eatenAt: now.toISOString(),
        localDate: isoDaysAgo(0),
        items: found.map((f, i) => toItem(f.food, f.grams, i)),
        currentQuestion:
          ask < 0
            ? null
            : {
                key: 1,
                itemIndex: ask,
                type: 'GRAMS',
                text: 'Taxminan necha gramm edi?',
                options: [...new Set(options)],
              },
      },
      photo && URL.createObjectURL(photo),
    ),
  ]
}

type Failure = { status: number; code: string; message: string }
class DemoError extends Error {
  failure: Failure
  constructor(failure: Failure) {
    super(failure.message)
    this.failure = failure
  }
}
const invalid = (message: string) => new DemoError({ status: 400, code: 'VALIDATION', message })

function setItems(meal: Meal, items: MealItem[]) {
  meal.items = items.map((i, position) => ({ ...i, position }))
  meal.totals = totalsOf(meal.items)
}
const withGrams = (i: MealItem, grams: number): MealItem => ({
  ...i,
  grams,
  kcal: Math.round((i.kcalPer100 * grams) / 100),
  gramsSource: 'USER',
  userCorrected: true,
})

type Body = Record<string, unknown>

function answer(meal: Meal, a: Answer) {
  const q = meal.currentQuestion
  if (!q) return
  const raw = a.text ?? q.options[a.optionIndex ?? -1] ?? ''
  const grams = Number(raw.replace(',', '.').replace(/[^\d.]/g, ''))
  if (!(grams >= 1 && grams <= 5000)) throw invalid('Grammni 1 dan 5000 gacha yozing.')
  setItems(
    meal,
    meal.items.map((i, n) => (n === q.itemIndex ? withGrams(i, Math.round(grams)) : i)),
  )
  meal.currentQuestion = null
}

function editItem(meal: Meal, method: string, position: number, body: Body) {
  if (method === 'DELETE') {
    if (meal.items.length > 1)
      setItems(
        meal,
        meal.items.filter((i) => i.position !== position),
      )
    return
  }
  const change = (i: MealItem): MealItem => {
    if (typeof body.grams === 'number') return withGrams(i, body.grams)
    const name = String(body.name)
    const known = findFood(name)
    return known ? toItem(known, i.grams, position) : { ...i, name, userCorrected: true }
  }
  setItems(
    meal,
    meal.items.map((i) => (i.position === position ? change(i) : i)),
  )
}

/** /meals/:id/... amallari; javob doim yangilangan ovqatning nusxasi. */
function mealAction(
  meal: Meal,
  method: string,
  action: string | undefined,
  id: string | undefined,
  body: Body,
): Meal {
  if (action === 'answers') answer(meal, body as Answer)
  else if (action === 'questions') meal.currentQuestion = null
  else if (action === 'items' && method === 'POST')
    setItems(meal, [
      ...meal.items,
      ...parseMeal(String(body.text)).map((f) => toItem(f.food, f.grams, 0)),
    ])
  else if (action === 'items') editItem(meal, method, Number(id), body)
  else if (action === 'confirm') meal.status = 'SAVED'
  else if (action === 'cancel') meal.status = 'CANCELLED'
  else if (body.mealType) meal.mealType = body.mealType as MealType
  return { ...meal }
}

function read(
  root: string | undefined,
  id: string | undefined,
  sub: string | undefined,
  query: URLSearchParams,
): unknown {
  if (root === 'me' && id === 'notifications')
    return sub === 'unread-count'
      ? { count: notices.filter((n) => !n.read).length }
      : { content: notices, page: 0, size: 20, totalElements: notices.length, totalPages: 1 }
  if (root === 'me')
    return id === 'profile'
      ? { ...profile }
      : id === 'limits'
        ? { ...limits }
        : { ...me, ...limits }
  if (root === 'weight') {
    const from = isoDaysAgo(Number(query.get('days') ?? 90))
    return weight.filter((p) => p.date >= from)
  }
  if (root === 'days') {
    if (id === 'week') return Array.from({ length: 7 }, (_, i) => summaryOf(isoDaysAgo(6 - i)))
    if (id === 'today') return dayOf(0)
    const ago = Array.from({ length: HISTORY_DAYS + 1 }, (_, i) => i).find(
      (i) => isoDaysAgo(i) === id,
    )
    return ago === undefined ? undefined : dayOf(ago)
  }
  if (root === 'meals') {
    const meal = meals.get(Number(id))
    const photo = photos.get(Number(id))
    if (sub === 'photos') return photo ? [{ url: photo, expiresAt: '2099-01-01T00:00:00Z' }] : []
    return meal && { ...meal }
  }
  return undefined
}

function write(method: string, path: (string | undefined)[], raw: unknown): unknown {
  const [root, id, sub, subId] = path
  const form = raw instanceof FormData ? raw : null
  const body = (typeof raw === 'string' ? JSON.parse(raw) : {}) as Body
  if (root === 'meals') {
    if (!id)
      return form
        ? analyze(String(form.get('caption') ?? ''), form.getAll('photos') as File[])
        : analyze(String(body.text ?? ''), [])
    const meal = meals.get(Number(id))
    return meal && mealAction(meal, method, sub, subId, body)
  }
  if (root === 'weight') return logWeight(Number(body.kg))
  if (root === 'me' && id === 'profile') return patchProfile(body as ProfilePatch)
  if (root === 'me' && id === 'notifications') notices = notices.map((n) => ({ ...n, read: true }))
  if (root === 'me' && id === 'credentials' && typeof body.email === 'string')
    me = { ...me, email: body.email, hasPassword: true }
  // Kirish/chiqish va parol: natija doim muvaffaqiyatli, hech narsa saqlanmaydi
  return {
    accessToken: 'demo',
    refreshToken: 'demo',
    expiresIn: 900,
    verificationRequired: false,
  }
}

export type SampleResponse = { status: number; body: ApiEnvelope<unknown>; delay: number }

const failed = ({ status, code, message }: Failure): SampleResponse => ({
  status,
  body: { success: false, error: { status, code, message } },
  delay: ACTION_MS,
})

export function sampleResponse(method: string, url: string, raw?: unknown): SampleResponse {
  const [path = '', query] = url.split('?')
  const parts: (string | undefined)[] = path.split('/').slice(1)
  try {
    const data =
      method === 'GET'
        ? read(parts[0], parts[1], parts[2], new URLSearchParams(query))
        : write(method, parts, raw)
    if (data === undefined) return failed({ status: 404, code: 'NOT_FOUND', message: 'Topilmadi.' })
    const analyzing = method === 'POST' && parts[0] === 'meals' && !parts[1]
    return {
      status: 200,
      body: { success: true, data },
      delay: method === 'GET' ? 0 : analyzing ? ANALYZE_MS : ACTION_MS,
    }
  } catch (e) {
    if (e instanceof DemoError) return failed(e.failure)
    throw e
  }
}
