// Created by: Abdulbosit
// Sayt yopiq yoki orqa fonda turganda kelgan xabarni ko'rsatadi.
// Sozlama manzil qatorida keladi (src/features/push/messaging.ts), shu sabab u faqat bir joyda yoziladi.

// Firebase'nikidan oldin turishi shart: Firebase havolasiz xabar bosilganda hech narsa ochmaydi
self.addEventListener('notificationclick', (event) => {
  event.stopImmediatePropagation()
  event.notification.close()
  const data = event.notification.data ?? {}
  const message = data.FCM_MSG ?? {}
  const link = message.fcmOptions?.link ?? message.notification?.click_action ?? data.link
  let url = new URL('/today', self.location.origin)
  try {
    const wanted = new URL(link ?? '/today', self.location.origin)
    if (wanted.origin === self.location.origin) url = wanted
  } catch {
    // noto'g'ri havola: Bugun sahifasi ochiladi
  }
  event.waitUntil(open(url.href, Boolean(link)))
})

async function open(href, navigate) {
  const [tab] = await self.clients.matchAll({ type: 'window' })
  if (!tab) return self.clients.openWindow(href)
  await tab.focus()
  if (navigate) await tab.navigate(href)
}

// Versiya package.json dagi firebase bilan bir xil bo'lsin
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js')

firebase.initializeApp(Object.fromEntries(new URL(self.location.href).searchParams))

// `notification` li xabarni Firebase o'zi ko'rsatadi; faqat `data` li xabar shu yerda ko'rsatiladi
firebase.messaging().onBackgroundMessage(({ notification, data }) => {
  if (notification || !data?.title) return
  return self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/apple-touch-icon.png',
    data,
  })
})
