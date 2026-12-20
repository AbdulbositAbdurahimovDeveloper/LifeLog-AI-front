// Created by: Abdulbosit
/** Har bir fayl uchun bitta ko'rinish manzili (dev rejimda komponent ikki marta ishga tushsa ham buzilmaydi). */
const previews = new WeakMap<File, string>()

export const previewUrl = (f: File): string => {
  let u = previews.get(f)
  if (!u) previews.set(f, (u = URL.createObjectURL(f)))
  return u
}

export const dropPreview = (f: File) => {
  const u = previews.get(f)
  if (u) URL.revokeObjectURL(u)
  previews.delete(f)
}
