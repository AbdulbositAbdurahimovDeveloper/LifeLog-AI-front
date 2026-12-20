// Created by: Abdulbosit
import { ApiError } from './client'

const MESSAGES: Record<string, string> = {
  NETWORK: "Internetga ulanib bo'lmadi. Aloqani tekshirib, qayta urinib ko'ring.",
  INVALID_CREDENTIALS:
    "Email yoki parol noto'g'ri. Google orqali ochgan bo'lsangiz, \"Google bilan kiring\".",
  EMAIL_TAKEN: 'Bu email band.',
  ACCOUNT_BLOCKED: 'Akkauntingiz bloklangan.',
  UNAUTHORIZED: 'Seans tugadi. Qayta kiring.',
  FORBIDDEN: "Bu amal uchun ruxsat yo'q.",
  INVALID_TELEGRAM_LOGIN: "Telegram orqali kirib bo'lmadi. Qayta urinib ko'ring.",
  TELEGRAM_NOT_CONFIGURED: 'Telegram orqali kirish hozir ishlamayapti.',
  TELEGRAM_ALREADY_REGISTERED: 'Bu Telegram boshqa akkauntga ulangan.',
  INVALID_GOOGLE_LOGIN: "Google orqali kirib bo'lmadi, qayta urinib ko'ring.",
  GOOGLE_NOT_CONFIGURED: 'Google orqali kirish hozircha mavjud emas.',
  GOOGLE_ALREADY_REGISTERED:
    'Bu Google akkaunt boshqa foydalanuvchiga tegishli, akkauntlar birlashtirilmaydi.',
  GOOGLE_ALREADY_LINKED: 'Google allaqachon ulangan.',
  TELEGRAM_ALREADY_LINKED: 'Telegram allaqachon ulangan.',
  USER_NOT_FOUND: 'Foydalanuvchi topilmadi.',
  USERNAME_TAKEN: 'Bu username band.',
  CANNOT_DELETE_SELF: "O'zingizni o'chira olmaysiz.",
  LAST_ADMIN: "Oxirgi adminni o'zgartirib yoki o'chirib bo'lmaydi.",
  CONFIRMATION_REQUIRED: "Tasdiqlash id si noto'g'ri.",
  CREDENTIALS_ALREADY_SET: 'Akkauntda email allaqachon bor.',
  VALIDATION_FAILED: "Kiritilgan ma'lumotlarni tekshiring.",
  REQUEST_INVALID: "So'rov noto'g'ri.",
  RATE_LIMITED: "Juda ko'p urinish.",
  AI_LIMIT_USER: 'Bugungi AI limitingiz tugadi.',
  AI_LIMIT_POOL: "Bepul AI limiti bugun tugadi. Ertaga qayta urinib ko'ring.",
  AI_NOT_CONFIGURED: 'AI hozircha sozlanmagan.',
  AI_UNAVAILABLE: "AI hozir ishlamayapti. Birozdan keyin urinib ko'ring.",
  AI_PROVIDER_ERROR: 'AI provayderi javob bermadi.',
  NOT_FOOD: "Bu ovqatga o'xshamaydi.",
  MEAL_NOT_ACTIVE: "Bu ovqat endi tahrirlanmaydi (muddati o'tgan yoki yakunlangan).",
  MEAL_NOT_FOUND: 'Ovqat topilmadi.',
  INVALID_ANSWER: "Javob noto'g'ri.",
  TOO_MANY_PHOTOS: "Rasm soni tarifdagidan ko'p.",
  PAYLOAD_TOO_LARGE: 'Fayl juda katta.',
  UNSUPPORTED_IMAGE: 'Faqat JPEG yoki PNG rasm yuboring.',
  STORAGE_ERROR: "Rasmni saqlab bo'lmadi.",
  ILLEGAL_ROLE_CHANGE: "Bu amalni bajarib bo'lmaydi (o'zingiz yoki asosiy admin).",
  PRICE_REQUIRED: 'Avval narxni kiriting.',
  ILLEGAL_STATE: "Amalni hozir bajarib bo'lmaydi.",
  RESOURCE_NOT_FOUND: 'Topilmadi.',
  NOT_FOUND: 'Topilmadi.',
  INTERNAL_ERROR: "Serverda xatolik. Birozdan keyin urinib ko'ring.",
}

const FALLBACK = 'Xatolik yuz berdi.'

export function errorMessage(e: unknown): string {
  if (!(e instanceof ApiError)) return FALLBACK
  const base = MESSAGES[e.code] ?? FALLBACK
  if (e.status === 429 && e.retryAfter)
    return `${base} ${e.retryAfter} soniyadan keyin urinib ko'ring.`
  return base
}
