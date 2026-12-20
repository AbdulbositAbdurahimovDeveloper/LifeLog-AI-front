// Created by: Abdulbosit
import { Camera, Image, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { prepareImage } from '@/shared/lib/image'
import type { MealStart } from './AddMealSheet'
import { CameraCapture } from './CameraCapture'
import s from './AddMealDial.module.css'

const AUTO_CLOSE_MS = 5000

type Props = {
  open: boolean
  onClose: () => void
  onStart: (start: MealStart) => void
  /** Tarifga qarab nechta rasm tanlash mumkin */
  maxPhotos: number
}

/**
 * "+" bosilganda chiqadigan uchta tugma: kamera, galereya, matn.
 * Fayl tanlagichlar doim DOM'da turadi: tanlov tugagach oyna allaqachon yopilgan bo'ladi.
 */
export function AddMealDial({ open, onClose, onStart, maxPhotos }: Props) {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const [live, setLive] = useState(false)

  // Hech narsa tanlanmasa, tugmalar o'zi yopiladi
  useEffect(() => {
    if (!open) return
    const t = setTimeout(onClose, AUTO_CLOSE_MS)
    return () => clearTimeout(t)
  }, [open, onClose])

  const begin = async (list: File[]) => {
    const raw = list.slice(0, maxPhotos)
    if (!raw.length) return
    try {
      onStart({ files: await Promise.all(raw.map(prepareImage)) })
    } catch {
      onStart({ files: [], error: "Bu rasmni o'qib bo'lmadi. JPEG yoki PNG tanlang." })
    }
  }
  const picked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? [])
    e.target.value = ''
    void begin(list)
  }
  // Fayl tanlagich foydalanuvchi bosishining o'zida ochilishi shart (aks holda brauzer rad etadi)
  const pick = (which: 'camera' | 'gallery') => {
    // Jonli kamera mumkin bo'lsa o'zimizniki, bo'lmasa telefonning kamerasi
    if (which === 'camera' && typeof navigator.mediaDevices?.getUserMedia === 'function')
      setLive(true)
    else (which === 'camera' ? camera : gallery).current?.click()
    onClose()
  }

  return (
    <>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={picked}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/*"
        multiple={maxPhotos > 1}
        hidden
        onChange={picked}
      />
      {live && (
        <CameraCapture
          onClose={() => setLive(false)}
          onCapture={(file) => {
            setLive(false)
            void begin([file])
          }}
          onGallery={() => {
            setLive(false)
            gallery.current?.click()
          }}
          onNative={() => {
            setLive(false)
            camera.current?.click()
          }}
        />
      )}
      {open && (
        <>
          <button type="button" className={s.backdrop} aria-label="Yopish" onClick={onClose} />
          <div className={s.dial} role="menu" aria-label="Ovqat qo'shish usuli">
            <button
              type="button"
              role="menuitem"
              className={`${s.item} ${s.cam}`}
              onClick={() => pick('camera')}
            >
              <span className={s.round}>
                <Camera size={30} aria-hidden />
              </span>
              <span className={s.tag}>Kamera</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={`${s.item} ${s.gal}`}
              onClick={() => pick('gallery')}
            >
              <span className={s.round}>
                <Image size={28} aria-hidden />
              </span>
              <span className={s.tag}>Galereya</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={`${s.item} ${s.txt}`}
              onClick={() => {
                onClose()
                onStart({ files: [] })
              }}
            >
              <span className={s.round}>
                <Wand2 size={28} aria-hidden />
              </span>
              <span className={s.tag}>Matn</span>
            </button>
          </div>
        </>
      )}
    </>
  )
}
