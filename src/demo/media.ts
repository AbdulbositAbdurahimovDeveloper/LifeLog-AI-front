// Created by: Abdulbosit
import { photoUrl, PHOTOS } from './foods'
import s from './media.module.css'

/**
 * Kamera va galereya simulyatsiyasi: haqiqiy kameraga ruxsat so'ralmaydi, foydalanuvchining
 * fayllariga tegilmaydi. Kamera chizilgan taomni ko'rsatadi, galereyada namuna rasmlar turadi.
 */
const FPS = 24

async function cameraStream(): Promise<MediaStream> {
  const wide = innerWidth > innerHeight
  const img = new Image()
  img.src = photoUrl(wide ? 'kamera-keng' : 'kamera')
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')
  const zoom = 1.06
  // Qo'lda ushlangandek yengil tebranish
  const draw = () => {
    const t = performance.now() / 1000
    const [w, h] = [img.width * zoom, img.height * zoom]
    const x = (img.width - w) / 2 + Math.sin(t * 0.9) * img.width * 0.012
    const y = (img.height - h) / 2 + Math.cos(t * 0.7) * img.height * 0.008
    ctx?.drawImage(img, x, y, w, h)
  }
  draw()
  const stream = canvas.captureStream(FPS)
  const timer = setInterval(() => {
    if (stream.getTracks().every((t) => t.readyState === 'ended')) clearInterval(timer)
    else draw()
  }, 1000 / FPS)
  return stream
}

async function choose(input: HTMLInputElement, name: string) {
  const blob = await (await fetch(photoUrl(name))).blob()
  const files = new DataTransfer()
  files.items.add(new File([blob], `${name}.jpg`, { type: 'image/jpeg' }))
  input.files = files.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

function openGallery(input: HTMLInputElement) {
  const root = document.createElement('div')
  root.className = s.gallery ?? ''
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', 'Galereya')
  const close = () => {
    document.removeEventListener('keydown', onKey, true)
    root.remove()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    e.stopPropagation()
    close()
  }
  const button = (label: string, onClick: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.append(label)
    b.addEventListener('click', onClick)
    return b
  }
  const head = document.createElement('div')
  head.className = s.head ?? ''
  const title = document.createElement('p')
  title.className = 't-tagline'
  title.textContent = 'Namuna rasmlar'
  const cancel = button('Bekor qilish', close)
  cancel.className = 'link-text'
  head.append(title, cancel)
  const grid = document.createElement('div')
  grid.className = s.grid ?? ''
  for (const [name, { title: dish }] of Object.entries(PHOTOS)) {
    const b = button(dish, () => {
      close()
      void choose(input, name)
    })
    const img = document.createElement('img')
    img.src = photoUrl(name)
    img.alt = ''
    b.prepend(img)
    grid.append(b)
  }
  root.append(head, grid)
  // Ochiq turgan oyna (Radix) tashqariga bosildi deb yopilib qolmasin
  for (const type of ['pointerdown', 'focusin', 'focusout'])
    root.addEventListener(type, (e) => e.stopPropagation())
  document.addEventListener('keydown', onKey, true)
  document.body.append(root)
  cancel.focus({ preventScroll: true })
}

export function simulateMedia() {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: cameraStream },
  })
  const click = HTMLInputElement.prototype.click
  HTMLInputElement.prototype.click = function (this: HTMLInputElement) {
    if (this.type === 'file') openGallery(this)
    else click.call(this)
  }
}
