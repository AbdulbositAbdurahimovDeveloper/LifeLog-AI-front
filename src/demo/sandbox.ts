// Created by: Abdulbosit
import { simulateMedia } from './media'
import { sampleResponse } from './sampleApi'

/**
 * Namuna oynasi saytning o'zi bilan bir origin'da: haqiqiy seans va sozlamalarga tegmasligi uchun
 * localStorage xotiradagi nusxaga, API so'rovlari namuna javoblarga almashtiriladi.
 * Bu fayl boshqa hamma modullardan oldin import qilinishi shart.
 */
const memory = new Map<string, string>([
  ['ll.refresh', 'demo'],
  ['ll.android.dismissed', '1'],
])
const theme = new URLSearchParams(location.search).get('theme')
if (theme) memory.set('ll.theme', theme)

const storage: Storage = {
  get length() {
    return memory.size
  },
  clear: () => memory.clear(),
  getItem: (k) => memory.get(k) ?? null,
  key: (i) => [...memory.keys()][i] ?? null,
  removeItem: (k) => void memory.delete(k),
  setItem: (k, v) => void memory.set(k, String(v)),
}
Object.defineProperty(window, 'localStorage', { configurable: true, value: storage })

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1'
const realFetch = window.fetch.bind(window)

window.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)
  if (!url.startsWith(BASE)) return realFetch(input, init)
  const { status, body, delay } = sampleResponse(
    init?.method ?? 'GET',
    url.slice(BASE.length),
    init?.body,
  )
  if (delay) await new Promise((done) => setTimeout(done, delay))
  return new Response(JSON.stringify(body), { status })
}

// Namuna haqiqiy push so'ramasin: Profil'da bildirishnoma bo'limi yashirinadi
Reflect.deleteProperty(window, 'PushManager')

simulateMedia()
