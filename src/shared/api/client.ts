// Created by: Abdulbosit
import { tokenStore } from './tokenStore'
import type { ApiEnvelope, FieldError, TokenDTO } from './types'

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1'

export class ApiError extends Error {
  status: number
  code: string
  fieldErrors: FieldError[]
  retryAfter: number | null

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors: FieldError[] = [],
    retryAfter: number | null = null,
  ) {
    super(message)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
    this.retryAfter = retryAfter
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  json?: unknown
  form?: FormData
  auth?: boolean
  /** Berilmasa brauzerning o'z chegarasi ishlaydi */
  timeoutMs?: number
}

async function send<T>(path: string, opts: Options): Promise<T> {
  const headers: Record<string, string> = {}
  const access = tokenStore.getAccess()
  if (opts.auth !== false && access) headers.Authorization = `Bearer ${access}`
  let body: BodyInit | undefined
  if (opts.form) body = opts.form
  else if (opts.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(opts.json)
  }

  let res: Response
  try {
    const signal = opts.timeoutMs ? AbortSignal.timeout(opts.timeoutMs) : undefined
    res = await fetch(BASE + path, { method: opts.method ?? 'GET', headers, body, signal })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError')
      throw new ApiError(0, 'TIMEOUT', "Javob juda uzoq kutildi. Qayta urinib ko'ring.")
    throw new ApiError(0, 'NETWORK', 'Tarmoq xatosi')
  }

  if (res.status === 204) return undefined as T

  const env = (await res.json().catch(() => null)) as ApiEnvelope<T> | null
  if (res.ok && env?.success) return env.data
  const retry = Number(res.headers.get('Retry-After'))
  const err = env && !env.success ? env.error : null
  throw new ApiError(
    res.status,
    err?.code ?? 'INTERNAL_ERROR',
    err?.message ?? 'Xatolik yuz berdi',
    err?.fieldErrors ?? [],
    Number.isFinite(retry) && retry > 0 ? retry : null,
  )
}

/** Server seansni rad etdi. Tarmoq xatosi, 5xx va 429 seans tugaganini bildirmaydi: token saqlanib qoladi. */
export const isSessionRejected = (e: unknown): boolean =>
  e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 429

// Bir vaqtda ko'p 401 bo'lsa ham faqat bitta refresh yuboriladi: ikkinchisi
// "qayta ishlatilgan" deb sessiyani bekor qiladi.
let refreshing: Promise<void> | null = null

// Boshqa tab ham shu refresh tokenni ishlatadi: Web Lock ularni navbatga qo'yadi (http'da Web Locks yo'q).
const oneTabAtATime = (run: () => Promise<void>): Promise<void> =>
  'locks' in navigator ? navigator.locks.request('ll.refresh', run) : run()

function refreshSession(): Promise<void> {
  refreshing ??= oneTabAtATime(async () => {
    const refreshToken = tokenStore.getRefresh()
    if (!refreshToken) throw new ApiError(401, 'UNAUTHORIZED', 'Seans tugagan')
    const request = () =>
      send<TokenDTO>('/auth/refresh', { method: 'POST', json: { refreshToken }, auth: false })
    // Javob yo'lda yo'qolgan bo'lishi mumkin: backend shu tokenni yana 30 soniya qabul qiladi
    const t = await request().catch((e) => {
      if (e instanceof ApiError && e.code === 'NETWORK') return request()
      throw e
    })
    tokenStore.setTokens(t)
  }).finally(() => {
    refreshing = null
  })
  return refreshing
}

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  try {
    return await send<T>(path, opts)
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401 || opts.auth === false) throw e
    // Joriy parol noto'g'ri (POST /me/password): seans joyida, refresh kerak emas
    if (e.code === 'INVALID_CREDENTIALS') throw e
    try {
      await refreshSession()
    } catch (refreshError) {
      if (!isSessionRejected(refreshError)) throw refreshError
      tokenStore.clear()
      tokenStore.notifyExpired()
      throw e
    }
    return send<T>(path, opts)
  }
}
