// Created by: Abdulbosit
// Sayt yopiq yoki orqa fonda turganda kelgan xabarni Firebase o'zi ko'rsatadi va bosilganda sahifani o'zi ochadi.
// Bu yerda showNotification chaqirilmaydi: aks holda xabar ikki marta chiqadi.

// Versiya package.json dagi firebase bilan bir xil bo'lsin
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js')

// Sozlama manzil qatorida keladi (src/features/push/messaging.ts), shu sabab u faqat bir joyda yoziladi
firebase.initializeApp(Object.fromEntries(new URL(self.location.href).searchParams))
firebase.messaging()
