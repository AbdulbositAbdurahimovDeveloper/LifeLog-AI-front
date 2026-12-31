// Created by: Abdulbosit
import type { Messaging } from 'firebase/messaging'
import { tokenStore } from '@/shared/api/tokenStore'
import { pushApi } from './api'
import { pushInbox } from './inbox'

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

const OFF_KEY = 'll.push.off'

/** Kalit berilmagan bo'lsa push butunlay yashiriladi (Google va Telegram tugmalari kabi). */
export const PUSH_CONFIGURED = CONFIG.apiKey !== ''

export const isPushSupported = (): boolean =>
  'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window

export const isPushEnabled = (): boolean =>
  PUSH_CONFIGURED &&
  isPushSupported() &&
  Notification.permission === 'granted' &&
  localStorage.getItem(OFF_KEY) === null

let loading: Promise<Messaging> | null = null

/** Firebase faqat kerak bo'lganda yuklanadi. Shu paytdan boshlab ochiq saytga kelgan xabarlar 🔔 ga tushadi. */
export function startPush(): Promise<Messaging> {
  loading ??= Promise.all([import('firebase/app'), import('firebase/messaging')])
    .then(([{ initializeApp }, { getMessaging, onMessage }]) => {
      const messaging = getMessaging(initializeApp(CONFIG))
      onMessage(messaging, ({ notification, data }) =>
        pushInbox.add(
          notification?.title ?? data?.title ?? 'LifeLogAI',
          notification?.body ?? data?.body,
        ),
      )
      return messaging
    })
    .catch((e) => {
      loading = null // internet uzilgan bo'lsa keyingi bosishda qayta yuklanadi
      throw e
    })
  return loading
}

// Brauzerning push xizmati ba'zan umuman javob bermaydi: tugma yoki "Chiqish" osilib qolmasin
const ENABLE_MS = 30_000
const DROP_MS = 3_000

function within<T>(ms: number, work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Push xizmati javob bermadi')), ms)
    work.then(resolve, reject).finally(() => clearTimeout(timer))
  })
}

async function browserToken(messaging: Messaging): Promise<string> {
  const { getToken } = await import('firebase/messaging')
  await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${new URLSearchParams(CONFIG)}`)
  return getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: await navigator.serviceWorker.ready,
  })
}

const freshToken = (): Promise<string> => within(ENABLE_MS, startPush().then(browserToken))

/** Sayt ochilganda tokenni jimgina qayta yuboradi. */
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
  pushInbox.clear()
  // Server tokenni unutdi: brauzerdagisi o'chmay qolsa ham xabar kelmaydi
  await within(DROP_MS, dropBrowserToken()).catch(() => undefined)
}

/** Hisobdan chiqishda: keyingi odamga oldingisining xabari bormasin. Qayta kirilsa push o'zi tiklanadi. */
export async function detachPush(): Promise<void> {
  if (!isPushEnabled()) return
  await pushApi.remove().catch(() => undefined)
  await within(DROP_MS, dropBrowserToken()).catch(() => undefined)
}
