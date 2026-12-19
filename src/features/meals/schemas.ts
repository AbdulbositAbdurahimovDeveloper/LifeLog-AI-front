// Created by: Abdulbosit
export const MAX_PHOTOS = 5
/** Backend rasm sonini tarif bo'yicha cheklaydi (FREE: 1, PRO: 5), lekin limitni API'da bermaydi. */
export const photosForPlan = (plan: string | undefined): number =>
  plan === undefined || plan === 'FREE' ? 1 : MAX_PHOTOS
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024
export const MAX_TEXT = 1000

/** Rasmlarni yuborishdan oldin tekshiradi; xato bo'lsa o'zbekcha matn qaytaradi. */
export function validatePhotos(files: File[], max: number = MAX_PHOTOS): string | null {
  if (files.length > max) return `Eng ko'pi bilan ${max} ta rasm yuboring.`
  for (const f of files) {
    if (f.type !== 'image/jpeg' && f.type !== 'image/png')
      return 'Faqat JPEG yoki PNG rasm yuboring.'
    if (f.size > MAX_PHOTO_BYTES) return 'Rasm 10 MB dan oshmasin.'
  }
  return null
}
