// Created by: Abdulbosit
import { Camera, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { prepareImage } from '@/shared/lib/image'
import { Button } from '@/shared/ui'
import { MAX_PHOTOS } from '../schemas'
import s from './PhotoPicker.module.css'

/** Har bir fayl uchun bitta ko'rinish manzili (dev rejimda komponent ikki marta ishga tushsa ham buzilmaydi). */
const previews = new WeakMap<File, string>()
const previewUrl = (f: File): string => {
  let u = previews.get(f)
  if (!u) previews.set(f, (u = URL.createObjectURL(f)))
  return u
}
const dropPreview = (f: File) => {
  const u = previews.get(f)
  if (u) URL.revokeObjectURL(u)
  previews.delete(f)
}

type Props = { files: File[]; onChange: (files: File[]) => void; max?: number; disabled?: boolean }

export function PhotoPicker({ files, onChange, max = MAX_PHOTOS, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urls = files.map(previewUrl)

  async function add(picked: File[]) {
    setBusy(true)
    setError(null)
    try {
      const ready = await Promise.all(picked.map(prepareImage))
      // Bitta rasmli tarifda yangi tanlov eskisini almashtiradi
      onChange(max === 1 ? ready.slice(0, 1) : [...files, ...ready].slice(0, max))
    } catch {
      setError("Bu rasmni o'qib bo'lmadi. JPEG yoki PNG tanlang.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack-xs">
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void add(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <Button
        variant="secondary"
        disabled={disabled || busy || (max > 1 && files.length >= max)}
        onClick={() => input.current?.click()}
      >
        <Camera size={20} aria-hidden />{' '}
        {busy
          ? 'Rasm tayyorlanmoqda…'
          : files.length && max === 1
            ? 'Rasmni almashtirish'
            : 'Rasm tanlash'}
      </Button>
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className={`${s.list} ${files.length > 1 ? s.multi : ''}`}>
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className={s.file}>
              <img src={urls[i]} alt="" className={s.thumb} />
              <button
                type="button"
                className={s.remove}
                aria-label={`${f.name} ni olib tashlash`}
                onClick={() => {
                  dropPreview(f)
                  onChange(files.filter((_, k) => k !== i))
                }}
              >
                <X size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length > 1 && (
        <p className={`${s.count} t-caption muted`}>{files.length} ta rasm · yonga suring</p>
      )}
    </div>
  )
}
