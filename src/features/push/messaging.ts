// Created by: Abdulbosit
import type { Messaging } from 'firebase/messaging'
import { tokenStore } from '@/shared/api/tokenStore'
import { internalPath } from '@/shared/lib/link'
import { pushApi } from './api'

// Maxfiy emas: bu qiymatlar baribir brauzerga boradi
const CONFIG = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ?? '',
  authDomain: 'caramel-clock-518213-v3.firebaseapp.com',
  projectId: 'caramel-clock-518213-v3',
  storageBucket: 'caramel-clock-518213-v3.firebasestorage.app',
  messagingSenderId: '1002955794129',
  appId: '1:1002955794129:web:9a4898e4a4f304631007f0',
}
const VAPID_KEY =
  'BChq0ZIAbl_EFNsMXbuMbtp-_VuhR_SMHF18LGBCaY4Vryr1fOa6Ql3WvHvKzJ4y9Gkw2PW9rbPr-oOXL83RocM'

const SW_FILE = '/firebase-messaging-sw.js'
// Alohida scope: saytga keyin boshqa service worker qo'shilsa, ular bir-birini almashtirib yubormaydi
const SW_SCOPE = '/firebase-cloud-messaging-push-scope'

const OFF_KEY = 'll.push.off'

/** Kalit berilmagan bo'lsa push butunlay yashiriladi (Google va Telegram tugmalari kabi). */
export const PUSH_CONFIGURED = CONFIG.apiKey !== ''

const hasPushApi = (): boolean =>
  'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window

export async function isPushSupported(): Promise<boolean> {
  if (!hasPushApi()) return false // Firebase'ni bekorga yuklamaymiz
  return (await import('firebase/messaging')).isSupported()
}

/** Ruxsat bor va odam shu qurilmada o'chirib qo'ymagan. */
export const isPushEnabled = (): boolean =>
  PUSH_CONFIGURED &&
  hasPushApi() &&
  Notification.permission === 'granted' &&
  localStorage.getItem(OFF_KEY) === null

export type PushEvent =
  | { kind: 'message'; title: string; body?: string; path: string | null }
  /** Tizim xabari bosildi, sayt esa allaqachon ochiq edi: Firebase tabni oldinga chiqaradi, sahifani biz ochamiz */
  | { kind: 'click'; path: string }

const listeners = new Set<(e: PushEvent) => void>()
const emit = (e: PushEvent) => listeners.forEach((l) => l(e))

export function onPushEvent(listener: (e: PushEvent) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

type ClickMessage = {
  isFirebaseMessaging?: boolean
  messageType?: string
  fcmOptions?: { link?: string }
}

let loading: Promise<Messaging> | null = null

/** Firebase faqat kerak bo'lganda yuklanadi. Shu paytdan boshlab ochiq saytga kelgan xabarlar tinglanadi. */
export function startPush(): Promise<Messaging> {
  loading ??= Promise.all([import('firebase/app'), import('firebase/messaging')])
    .then(async ([{ initializeApp }, { getMessaging, isSupported, onMessage }]) => {
      if (!(await isSupported())) throw new Error("Brauzer push'ni qo'llamaydi")
      const messaging = getMessaging(initializeApp(CONFIG))
      onMessage(messaging, ({ notification, data, fcmOptions }) =>
        emit({
          kind: 'message',
          title: notification?.title ?? data?.title ?? 'LifeLogAI',
          body: notification?.body ?? data?.body,
          path: internalPath(fcmOptions?.link ?? data?.link),
        }),
      )
      navigator.serviceWorker.addEventListener(
        'message',
        ({ data }: MessageEvent<ClickMessage>) => {
          if (!data?.isFirebaseMessaging || data.messageType !== 'notification-clicked') return
          const path = internalPath(data.fcmOptions?.link)
          if (path) emit({ kind: 'click', path })
        },
      )
      return messaging
    })
    .catch((e) => {
      loading = null // internet uzilgan bo'lsa keyingi bosishda qayta yuklanadi
      throw e
    })
  return loading
}

// Brauzerning push xizmati ba'zan umuman javob bermaydi: tugma osilib qolmasin
const ENABLE_MS = 30_000
const DROP_MS = 3_000

function within<T>(ms: number, work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Push xizmati javob bermadi')), ms)
    work.then(resolve, reject).finally(() => clearTimeout(timer))
  })
}

async function serviceWorker(): Promise<ServiceWorkerRegistration> {
  const registration = await navigator.serviceWorker.register(
    `${SW_FILE}?${new URLSearchParams(CONFIG)}`,
    { scope: SW_SCOPE },
  )
  const worker = registration.installing ?? registration.waiting
  // Obuna faqat ishga tushgan worker bilan olinadi
  if (!registration.active && worker)
    await new Promise<void>((resolve, reject) =>
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') resolve()
        if (worker.state === 'redundant') reject(new Error("Service worker o'rnatilmadi"))
      }),
    )
  return registration
}

/** v1.11.0 da worker sayt ildiziga o'rnatilgan edi: yangi token olingach eskisi olib tashlanadi. */
async function removeRootWorker(): Promise<void> {
  const root = await navigator.serviceWorker.getRegistration('/')
  if (root?.scope === `${location.origin}/` && root.active?.scriptURL.includes(SW_FILE))
    await root.unregister()
}

async function browserToken(messaging: Messaging): Promise<string> {
  const { getToken } = await import('firebase/messaging')
  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: await serviceWorker(),
  })
  await removeRootWorker()
  return token
}

const freshToken = (): Promise<string> => within(ENABLE_MS, startPush().then(browserToken))

/** Server token so'raganda (`pushTokenRequired`) jimgina yuboradi. */
export async function resendPushToken(): Promise<void> {
  const token = await freshToken()
  // Token olinguncha odam o'chirib qo'ygan yoki hisobdan chiqqan bo'lishi mumkin
  if (isPushEnabled() && tokenStore.getRefresh()) await pushApi.save(token)
}

/** `false`: odam brauzer so'roviga ruxsat bermadi. */
export async function enablePush(): Promise<boolean> {
  // Bosishdan keyin birinchi chaqiruv bo'lishi shart, aks holda Safari so'rovni ko'rsatmaydi
  if ((await Notification.requestPermission()) !== 'granted') return false
  // Token serverga yetib bormaguncha "yoqilgan" hisoblanmaydi
  localStorage.setItem(OFF_KEY, '1')
  await pushApi.save(await freshToken())
  localStorage.removeItem(OFF_KEY)
  return true
}

async function dropBrowserToken(): Promise<void> {
  const messaging = await startPush()
  // deleteToken service worker'ni faqat getToken'dan keyin taniydi, aks holda sozlamasiz boshqasini o'rnatadi
  await browserToken(messaging)
  const { deleteToken } = await import('firebase/messaging')
  await deleteToken(messaging)
}

export async function disablePush(): Promise<void> {
  await pushApi.remove()
  localStorage.setItem(OFF_KEY, '1')
  // Server tokenni unutdi: brauzerdagisi o'chmay qolsa ham xabar kelmaydi
  await within(DROP_MS, dropBrowserToken()).catch(() => undefined)
}
