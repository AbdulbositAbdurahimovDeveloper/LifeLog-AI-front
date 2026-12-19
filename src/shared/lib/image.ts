// Created by: Abdulbosit
/** Backend faqat JPEG/PNG (<=10 MB) qabul qiladi; telefon rasmlari esa HEIC/WebP va juda katta bo'lishi mumkin. */
const MAX_SIDE = 1280
const QUALITY = 0.82

/** Rasmni JPEG'ga o'tkazadi va kichraytiradi. Brauzer o'qiy olmasa xato tashlaydi. */
async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file)
  } catch {
    // Ba'zi brauzerlar (iOS Safari) faylni createImageBitmap bilan emas, <img> bilan o'qiydi
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return await createImageBitmap(img)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

export async function prepareImage(file: File): Promise<File> {
  const bitmap = await decode(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.fillStyle = '#fff' // shaffof PNG qora bo'lib qolmasin
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', QUALITY))
  if (!blob) throw new Error('encode')
  const name = file.name.replace(/\.[^.]+$/, '') || 'rasm'
  return new File([blob], `${name}.jpg`, { type: 'image/jpeg' })
}
