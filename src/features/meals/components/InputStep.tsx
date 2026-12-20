// Created by: Abdulbosit
import { useState } from 'react'
import { prepareImage } from '@/shared/lib/image'
import { useLimits } from '@/features/profile'
import { Button } from '@/shared/ui'
import type { MealFlow } from '../useMealFlow'
import { MAX_TEXT, photosForPlan, validatePhotos } from '../schemas'
import { PhotoPicker } from './PhotoPicker'
import { SourceChoice } from './SourceChoice'
import s from './InputStep.module.css'

export type InputDraft = {
  text: string
  setText: (v: string) => void
  files: File[]
  setFiles: (v: File[]) => void
  /** false: avval usul tanlanadi; true: matn/rasm formasi */
  form: boolean
  setForm: (v: boolean) => void
}

/** `draft` yuqorida saqlanadi: xato bo'lib qadam qayta qurilsa ham yozilgan matn yo'qolmaydi. */
export function InputStep({ flow, draft }: { flow: MealFlow; draft: InputDraft }) {
  const { text, setText, files, setFiles, form, setForm } = draft
  const maxPhotos = photosForPlan(useLimits().data?.plan)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const canSend = text.trim().length > 0 || files.length > 0

  const submit = () => {
    const bad = validatePhotos(files, maxPhotos)
    setPhotoError(bad)
    if (!bad) void flow.start({ text: text.trim() || undefined, photos: files })
  }

  const fromSource = async (picked: File[]) => {
    setPhotoError(null)
    try {
      const ready = await Promise.all(picked.slice(0, maxPhotos).map(prepareImage))
      setFiles(ready)
      setForm(true)
    } catch {
      setPhotoError("Bu rasmni o'qib bo'lmadi. JPEG yoki PNG tanlang.")
    }
  }

  if (!form) {
    return (
      <div className="stack-sm">
        <SourceChoice
          multiple={maxPhotos > 1}
          onFiles={(f) => void fromSource(f)}
          onText={() => setForm(true)}
        />
        {photoError && (
          <p role="alert" className="t-caption error-text center-text">
            {photoError}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="stack-sm">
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
          placeholder="Masalan: 2 ta olma va choy"
        />
      </label>
      {files.length > 0 && <PhotoPicker files={files} onChange={setFiles} max={maxPhotos} />}
      {(photoError || flow.error) && (
        <p role="alert" className="t-caption error-text center-text">
          {photoError ?? flow.error}
        </p>
      )}
      <Button block disabled={!canSend} loading={flow.busy} onClick={submit}>
        Tahlil qilish
      </Button>
      <Button
        variant="text"
        onClick={() => {
          setFiles([])
          setText('')
          setForm(false)
        }}
      >
        Boshqa usul tanlash
      </Button>
    </div>
  )
}
