// Created by: Abdulbosit
import { useState } from 'react'
import { useLimits } from '@/features/profile'
import { Button } from '@/shared/ui'
import type { MealFlow } from '../useMealFlow'
import { MAX_TEXT, photosForPlan, validatePhotos } from '../schemas'
import { PhotoPicker } from './PhotoPicker'
import s from './InputStep.module.css'

export type InputDraft = {
  text: string
  setText: (v: string) => void
  files: File[]
  setFiles: (v: File[]) => void
  /** Kamera/galereyadan kelgan rasm o'qilmagan bo'lsa, xabar */
  initialError?: string
}

/** `draft` yuqorida saqlanadi: xato bo'lib qadam qayta qurilsa ham yozilgan matn yo'qolmaydi. */
export function InputStep({ flow, draft }: { flow: MealFlow; draft: InputDraft }) {
  const { text, setText, files, setFiles, initialError } = draft
  const maxPhotos = photosForPlan(useLimits().data?.plan)
  const [photoError, setPhotoError] = useState<string | null>(initialError ?? null)
  const canSend = text.trim().length > 0 || files.length > 0

  const submit = () => {
    const bad = validatePhotos(files, maxPhotos)
    setPhotoError(bad)
    if (!bad) void flow.start({ text: text.trim() || undefined, photos: files })
  }

  return (
    <div className="stack-sm">
      {files.length > 0 && <PhotoPicker files={files} onChange={setFiles} max={maxPhotos} />}
      <label className="stack-xs">
        <span className="t-caption muted">
          {files.length > 0 ? 'Izoh (ixtiyoriy)' : 'Nima yedingiz?'}
        </span>
        <textarea
          className={s.text}
          rows={3}
          maxLength={MAX_TEXT}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            files.length > 0 ? 'Masalan: tushlik, 2 ta kotlet' : 'Masalan: 2 ta olma va choy'
          }
        />
      </label>
      {(photoError || flow.error) && (
        <p role="alert" className="t-caption error-text center-text">
          {photoError ?? flow.error}
        </p>
      )}
      <Button block disabled={!canSend} loading={flow.busy} onClick={submit}>
        Tahlil qilish
      </Button>
    </div>
  )
}
