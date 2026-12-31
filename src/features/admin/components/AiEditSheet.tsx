// Created by: Abdulbosit
import { useRef, useState } from 'react'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Sheet, TextArea } from '@/shared/ui'
import { adminApi } from '../api'
import s from './AiEditSheet.module.css'
import { CharCount } from './CharCount'

const MAX_PROMPT = 1000

const MESSAGES: Record<string, string> = {
  AI_NOT_CONFIGURED: "AI modeli tanlanmagan. Uni «AI model» bo'limida tanlang.",
  AI_UNAVAILABLE: "AI hozir javob bermadi. Qayta urinib ko'ring.",
}
const message = (e: unknown): string =>
  e instanceof ApiError
    ? (MESSAGES[e.code] ?? e.fieldErrors[0]?.message ?? errorMessage(e))
    : errorMessage(e)

export type AnnouncementText = { title: string; body: string }

type Props = {
  text: AnnouncementText
  onApply: (text: AnnouncementText) => void
  onClose: () => void
}

/** Formadagi matn ko'rsatmaga aylanadi, AI javobi shu oynada ko'rinadi. "Qo'llash" bosilmaguncha forma o'zgarmaydi. */
export function AiEditSheet({ text, onApply, onClose }: Props) {
  const [prompt, setPrompt] = useState(() =>
    [text.title.trim(), text.body.trim()].filter(Boolean).join('\n\n'),
  )
  const [draft, setDraft] = useState<(AnnouncementText & { aiUsed: boolean }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lock = useRef(false)

  const prepare = async () => {
    if (lock.current) return // tez ikki marta bosilsa AI bekorga ikki marta ishlamasin
    lock.current = true
    setBusy(true)
    setError(null)
    try {
      setDraft(await adminApi.draftAnnouncement({ ...text, prompt: prompt.trim() }))
    } catch (e) {
      setError(message(e))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()} title="AI orqali tahrirlash">
      <TextArea
        label="AI uchun matn va ko'rsatma"
        hint={<CharCount value={prompt} max={MAX_PROMPT} />}
        rows={5}
        maxLength={MAX_PROMPT}
        placeholder="Masalan: ovqat rasmidan kaloriya hisoblash tezlashganini iliq ohangda ayting"
        value={prompt}
        readOnly={busy}
        onChange={(e) => setPrompt(e.target.value)}
      />
      {draft && (
        <section className={`${s.draft} ${busy ? s.stale : ''}`} aria-live="polite">
          <span className="t-caption muted">Tayyor matn</span>
          <b>{draft.title}</b>
          <p className={s.body}>{draft.body}</p>
          {!draft.aiUsed && (
            <p className="t-caption muted">
              Bu safar AI ishlatilmadi. Matnni o'zingiz ko'rib chiqing.
            </p>
          )}
        </section>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
      <div className="actions">
        <Button
          variant={draft ? 'secondary' : 'primary'}
          disabled={busy || prompt.trim() === ''}
          onClick={() => void prepare()}
        >
          {busy ? 'Tayyorlanmoqda…' : draft ? 'Qayta tayyorlash' : 'Tayyorlash'}
        </Button>
        {draft && (
          <Button disabled={busy} onClick={() => onApply({ title: draft.title, body: draft.body })}>
            Qo'llash
          </Button>
        )}
      </div>
    </Sheet>
  )
}
