// Created by: Abdulbosit
import { Image, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import s from './CameraCapture.module.css'

type Props = {
  onCapture: (file: File) => void
  onClose: () => void
  /** Galereya tugmasi: oyna yopiladi va galereya ochiladi */
  onGallery: () => void
  /** Kamera ochilmasa, telefonning o'z kamerasiga o'tish (foydalanuvchi bosishi bilan) */
  onNative: () => void
}

/** Ilova ichida jonli kamera: ko'rinish, tortish tugmasi, galereya. */
export function CameraCapture({ onCapture, onClose, onGallery, onNative }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stream: MediaStream | null = null
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then((st) => {
        if (cancelled) return st.getTracks().forEach((t) => t.stop())
        stream = st
        const el = video.current
        if (el) {
          el.srcObject = st
          void el.play().then(() => setReady(true))
        }
      })
      .catch(() =>
        setError("Kameraga ruxsat berilmadi yoki ochib bo'lmadi. Telefon kamerasidan foydalaning."),
      )
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const shoot = () => {
    const el = video.current
    if (!el || !el.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = el.videoWidth
    canvas.height = el.videoHeight
    canvas.getContext('2d')?.drawImage(el, 0, 0)
    canvas.toBlob(
      (b) => {
        if (b) onCapture(new File([b], `kamera-${Date.now()}.jpg`, { type: 'image/jpeg' }))
      },
      'image/jpeg',
      0.9,
    )
  }

  return (
    <div className={s.root} role="dialog" aria-label="Kamera">
      <video ref={video} className={s.video} playsInline muted autoPlay />
      {!error && <div className={s.frame} aria-hidden />}
      <button
        type="button"
        className={`${s.round} ${s.close}`}
        onClick={onClose}
        aria-label="Yopish"
      >
        <X size={26} aria-hidden />
      </button>
      {error ? (
        <div className={s.error}>
          <p>{error}</p>
          <button type="button" className={s.native} onClick={onNative}>
            Telefon kamerasini ochish
          </button>
        </div>
      ) : (
        <div className={s.controls}>
          <span className={s.spacer} />
          <button
            type="button"
            className={s.shutter}
            onClick={shoot}
            disabled={!ready}
            aria-label="Suratga olish"
          />
          <button type="button" className={s.round} onClick={onGallery} aria-label="Galereya">
            <Image size={24} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
