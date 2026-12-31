// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import { NOTIFICATIONS_KEY } from '@/features/notifications/hooks'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, Input, Select, Sheet, TextArea } from '@/shared/ui'
import { adminApi, type Reach } from '../api'
import { AiEditSheet, type AnnouncementText } from './AiEditSheet'
import s from './AnnouncementForm.module.css'
import { CharCount } from './CharCount'
import { PhonePreview } from './PhonePreview'

const MAX = { title: 100, body: 500 }

/** Xabar bosilganda ochiladigan foydalanuvchi sahifalari. Yangi sahifa qo'shilsa, shu yerga ham yoziladi. */
const HOME = '/'
const PAGES = [
  { value: HOME, label: 'Bosh sahifa' },
  { value: '/today', label: 'Bugun' },
  { value: '/history', label: 'Tarix' },
  { value: '/weight', label: 'Vazn' },
  { value: '/notifications', label: 'Xabarlar' },
  { value: '/profile', label: 'Profil' },
  { value: '/profile/security', label: 'Xavfsizlik' },
  { value: '/android', label: 'Android ilova' },
]

type Busy = 'me' | 'reach' | 'all'
const FIELDS = ['title', 'body'] as const
type FieldErrors = Partial<Record<(typeof FIELDS)[number], string>>

// Aloqa yoki server xatosi: javob yo'qolgan bo'lsa ham xabar ketgan bo'lishi mumkin: ko'r-ko'rona qayta yuborilmasin
const UNKNOWN_RESULT =
  "Serverdan tasdiq kelmadi, lekin xabar ketgan bo'lishi mumkin. Qayta yuborishdan oldin 🔔 bo'limini tekshiring."

/** E'lon: matnni yozish (xohlasa AI yordamida), o'ziga sinab ko'rish va hammaga yuborish. */
export function AnnouncementForm() {
  const qc = useQueryClient()
  const [{ title, body }, setText] = useState<AnnouncementText>({ title: '', body: '' })
  const [link, setLink] = useState(HOME)
  const [aiOpen, setAiOpen] = useState(false)
  /** AI almashtirgan matnlar: "Ortga" oxirgisini qaytaradi */
  const [history, setHistory] = useState<AnnouncementText[]>([])
  const [reach, setReach] = useState<Reach | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState<Busy | null>(null)
  const lock = useRef(false)

  const canSend =
    title.trim() !== '' &&
    body.trim() !== '' &&
    title.length <= MAX.title &&
    body.length <= MAX.body

  /** Bir vaqtda bitta so'rov: ikki marta bosilsa xabar ikki marta borar edi. */
  const run = async (kind: Busy, action: () => Promise<void>) => {
    if (lock.current) return
    lock.current = true
    setBusy(kind)
    setError(null)
    setErrors({})
    setNotice(null)
    try {
      await action()
    } catch (e) {
      const byField: FieldErrors = {}
      if (e instanceof ApiError)
        for (const f of e.fieldErrors) {
          const field = FIELDS.find((name) => name === f.field)
          if (field) byField[field] = f.message
        }
      setErrors(byField)
      const sending = kind === 'me' || kind === 'all'
      if (sending && e instanceof ApiError && (e.status === 0 || e.status >= 500))
        setError(UNKNOWN_RESULT)
      else if (Object.keys(byField).length === 0) setError(errorMessage(e))
      // Tasdiq oynasi yopiladi: xato maydonlar yonida ko'rinsin
      setReach(null)
    } finally {
      lock.current = false
      setBusy(null)
    }
  }

  const announcement = { title: title.trim(), body: body.trim(), link }

  const applyDraft = (text: AnnouncementText) => {
    setHistory((h) => [...h, { title, body }])
    setText(text)
    setErrors({})
    setAiOpen(false)
  }

  const undo = () => {
    const last = history.at(-1)
    if (!last) return
    setText(last)
    setHistory(history.slice(0, -1))
  }

  const sendToMe = () =>
    run('me', async () => {
      const r = await adminApi.sendAnnouncement({ ...announcement, audience: 'ME' })
      setNotice(
        r.devices === 0
          ? "Shu akkauntda push yoqilgan qurilma yo'q, xabar faqat 🔔 ga tushdi."
          : `O'zingizga yuborildi: ${r.devices} ta qurilma ✓`,
      )
      void qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
    })

  const askAll = () => run('reach', async () => setReach(await adminApi.announcementReach('ALL')))

  const sendToAll = () =>
    run('all', async () => {
      const r = await adminApi.sendAnnouncement({ ...announcement, audience: 'ALL' })
      setReach(null)
      setNotice(`Hammaga yuborildi: ${r.users} kishi, ${r.devices} qurilma ✓`)
      // Yuborilgan e'lon formada qolmaydi: bilmasdan ikkinchi marta yuborilmasin
      setText({ title: '', body: '' })
      setLink(HOME)
      setHistory([])
      void qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
    })

  return (
    <div className="split">
      <div className="stack-sm">
        <PhonePreview title={title} body={body} />
      </div>
      <div className="stack-sm">
        <Card className="stack-sm">
          <div className={s.head}>
            <h2 className="t-tagline">Xabar</h2>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy !== null}
              onClick={() => setAiOpen(true)}
            >
              <Sparkles size={16} aria-hidden />
              AI orqali tahrirlash
            </Button>
          </div>
          {history.length > 0 && (
            <p className={`${s.applied} t-caption muted`}>
              AI matni qo'yildi.
              <Button variant="text" size="sm" disabled={busy !== null} onClick={undo}>
                Ortga
              </Button>
            </p>
          )}
          <Input
            label="Sarlavha"
            hint={<CharCount value={title} max={MAX.title} />}
            maxLength={MAX.title}
            value={title}
            readOnly={busy !== null}
            error={errors.title}
            onChange={(e) => setText({ title: e.target.value, body })}
          />
          <TextArea
            label="Matn"
            hint={<CharCount value={body} max={MAX.body} />}
            rows={5}
            maxLength={MAX.body}
            value={body}
            readOnly={busy !== null}
            error={errors.body}
            onChange={(e) => setText({ title, body: e.target.value })}
          />
          <Select
            label="Ochiladigan sahifa"
            hint="Xabar bosilganda shu sahifa ochiladi."
            options={PAGES}
            value={link}
            disabled={busy !== null}
            onChange={(e) => setLink(e.target.value)}
          />
          {error && (
            <p role="alert" className="t-caption error-text">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="t-caption">
              {notice}
            </p>
          )}
          <div className="actions">
            <Button
              variant="secondary"
              disabled={!canSend || busy !== null}
              onClick={() => void sendToMe()}
            >
              {busy === 'me' ? 'Yuborilmoqda…' : "O'zimga yuborish"}
            </Button>
            <Button disabled={!canSend || busy !== null} onClick={() => void askAll()}>
              Hammaga yuborish
            </Button>
          </div>
        </Card>
      </div>

      {aiOpen && (
        <AiEditSheet text={{ title, body }} onApply={applyDraft} onClose={() => setAiOpen(false)} />
      )}
      <Sheet
        open={reach !== null}
        onOpenChange={(open) => {
          if (!open && busy === null) setReach(null)
        }}
        title="Hammaga yuborilsinmi?"
      >
        {reach && (
          <p className="center-text num">
            <b>
              {reach.users} kishi, {reach.devices} qurilma.
            </b>{' '}
            Qaytarib bo'lmaydi.
          </p>
        )}
        <Button block loading={busy !== null} onClick={() => void sendToAll()}>
          {busy === 'all' ? 'Yuborilmoqda…' : 'Ha, hammaga yuborish'}
        </Button>
        <Button block variant="text" disabled={busy !== null} onClick={() => setReach(null)}>
          Bekor qilish
        </Button>
      </Sheet>
    </div>
  )
}
