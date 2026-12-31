// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { NOTIFICATIONS_KEY } from '@/features/notifications/hooks'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { internalPath } from '@/shared/lib/link'
import { Button, Card, Input, Sheet, TextArea } from '@/shared/ui'
import { adminApi, type Reach } from '../api'
import { PhonePreview } from './PhonePreview'

const MAX = { title: 100, body: 500, prompt: 1000 }

type Text = { title: string; body: string }
type Busy = 'draft' | 'me' | 'reach' | 'all'
const FIELDS = ['title', 'body', 'link', 'prompt'] as const
type FieldErrors = Partial<Record<(typeof FIELDS)[number], string>>

const MESSAGES: Record<string, string> = {
  AI_NOT_CONFIGURED: "AI modeli tanlanmagan. Uni «AI model» bo'limida tanlang.",
  AI_UNAVAILABLE: "AI hozir javob bermadi. Qayta urinib ko'ring.",
}
// Aloqa yoki server xatosi: javob yo'qolgan bo'lsa ham xabar ketgan bo'lishi mumkin: ko'r-ko'rona qayta yuborilmasin
const UNKNOWN_RESULT =
  "Serverdan tasdiq kelmadi, lekin xabar ketgan bo'lishi mumkin. Qayta yuborishdan oldin 🔔 bo'limini tekshiring."

const message = (e: unknown): string =>
  (e instanceof ApiError && MESSAGES[e.code]) || errorMessage(e)

function Count({ value, max }: { value: string; max: number }) {
  return (
    <span className={`t-footnote num ${value.length > max ? 'error-text' : 'muted'}`}>
      {value.length}/{max}
    </span>
  )
}

/** E'lon: AI bilan tayyorlash, o'ziga sinab ko'rish va hammaga yuborish. */
export function AnnouncementForm() {
  const qc = useQueryClient()
  const [{ title, body }, setText] = useState<Text>({ title: '', body: '' })
  const [link, setLink] = useState('')
  const [prompt, setPrompt] = useState('')
  /** AI almashtirgan matnlar: "Ortga" oxirgisini qaytaradi */
  const [history, setHistory] = useState<Text[]>([])
  const [reach, setReach] = useState<Reach | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  /** Oxirgi amal qaysi kartada: natijasi o'sha tugma yonida ko'rinadi */
  const [inDraft, setInDraft] = useState(false)
  const [busy, setBusy] = useState<Busy | null>(null)
  const lock = useRef(false)

  const path = link.trim()
  const linkOk = path === '' || (path.startsWith('/') && internalPath(path) !== null)
  const canSend =
    title.trim() !== '' &&
    body.trim() !== '' &&
    title.length <= MAX.title &&
    body.length <= MAX.body &&
    linkOk

  /** Bir vaqtda bitta so'rov: ikki marta bosilsa xabar ikki marta borar edi. */
  const run = async (kind: Busy, action: () => Promise<void>) => {
    if (lock.current) return
    lock.current = true
    setBusy(kind)
    setInDraft(kind === 'draft')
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
      else if (Object.keys(byField).length === 0) setError(message(e))
      // Tasdiq oynasi yopiladi: xato maydonlar yonida ko'rinsin
      setReach(null)
    } finally {
      lock.current = false
      setBusy(null)
    }
  }

  const announcement = { title: title.trim(), body: body.trim(), link: path || null }

  const draft = () =>
    run('draft', async () => {
      const r = await adminApi.draftAnnouncement({ title, body, prompt: prompt.trim() })
      setHistory((h) => [...h, { title, body }])
      setText({ title: r.title, body: r.body })
      if (!r.aiUsed) setNotice("Bu safar AI ishlatilmadi. Matnni o'zingiz ko'rib chiqing.")
    })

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
      setLink('')
      setHistory([])
      void qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
    })

  const result = (
    <>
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
    </>
  )

  return (
    <div className="split">
      <div className="stack-sm">
        <PhonePreview title={title} body={body} />
      </div>
      <div className="stack-sm">
        <Card className="stack-sm">
          <h2 className="t-tagline">AI yordamchi</h2>
          <TextArea
            label="AI uchun ko'rsatma"
            hint={<Count value={prompt} max={MAX.prompt} />}
            rows={3}
            maxLength={MAX.prompt}
            placeholder="Masalan: ovqat rasmidan kaloriya hisoblash tezlashganini iliq ohangda ayting"
            value={prompt}
            error={errors.prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <div className="cluster">
            <Button
              variant="secondary"
              size="sm"
              disabled={prompt.trim() === '' || busy !== null}
              onClick={() => void draft()}
            >
              {busy === 'draft' ? 'Tayyorlanmoqda…' : 'AI bilan tayyorlash'}
            </Button>
            {history.length > 0 && (
              <Button variant="text" size="sm" disabled={busy !== null} onClick={undo}>
                Ortga
              </Button>
            )}
          </div>
          {inDraft && result}
          <p className="t-caption muted">
            Bu hech kimga yubormaydi, faqat pastdagi matnni yozib beradi.
          </p>
        </Card>

        <Card className="stack-sm">
          <h2 className="t-tagline">Xabar</h2>
          <Input
            label="Sarlavha"
            hint={<Count value={title} max={MAX.title} />}
            maxLength={MAX.title}
            value={title}
            readOnly={busy !== null}
            error={errors.title}
            onChange={(e) => setText({ title: e.target.value, body })}
          />
          <TextArea
            label="Matn"
            hint={<Count value={body} max={MAX.body} />}
            rows={5}
            maxLength={MAX.body}
            value={body}
            readOnly={busy !== null}
            error={errors.body}
            onChange={(e) => setText({ title, body: e.target.value })}
          />
          <Input
            label="Havola (ixtiyoriy)"
            placeholder="/today"
            inputMode="url"
            autoCapitalize="none"
            value={link}
            readOnly={busy !== null}
            error={
              errors.link ??
              (linkOk ? undefined : 'Saytdagi sahifa manzili «/» bilan boshlansin, masalan /today')
            }
            onChange={(e) => setLink(e.target.value)}
          />
          {!inDraft && result}
          <div className="cluster">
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
