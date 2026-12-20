// Created by: Abdulbosit
import { Camera, Image, Type } from 'lucide-react'
import { useRef } from 'react'
import s from './SourceChoice.module.css'

type Props = {
  /** Kamera yoki galereyadan rasm tanlandi */
  onFiles: (files: File[]) => void
  onText: () => void
  multiple: boolean
}

/** Yangi ovqat qo'shishning birinchi qadami: qanday kiritishni tanlash. */
export function SourceChoice({ onFiles, onText, multiple }: Props) {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const take = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (picked.length) onFiles(picked)
  }

  return (
    <div className="stack-xs">
      <p className="t-caption muted center-text">Ovqatni qanday kiritasiz?</p>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={take}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={take}
      />
      <button type="button" className={`glass ${s.option}`} onClick={() => camera.current?.click()}>
        <span className={s.icon}>
          <Camera size={22} aria-hidden />
        </span>
        <span className={s.label}>
          <b className="t-headline">Rasmga olish</b>
          <span className="t-caption muted">Kamerada hozir suratga oling</span>
        </span>
      </button>
      <button
        type="button"
        className={`glass ${s.option}`}
        onClick={() => gallery.current?.click()}
      >
        <span className={s.icon}>
          <Image size={22} aria-hidden />
        </span>
        <span className={s.label}>
          <b className="t-headline">Galereyadan tanlash</b>
          <span className="t-caption muted">Telefondagi tayyor rasm</span>
        </span>
      </button>
      <button type="button" className={`glass ${s.option}`} onClick={onText}>
        <span className={s.icon}>
          <Type size={22} aria-hidden />
        </span>
        <span className={s.label}>
          <b className="t-headline">Matn yozish</b>
          <span className="t-caption muted">Masalan: 2 ta olma va choy</span>
        </span>
      </button>
    </div>
  )
}
