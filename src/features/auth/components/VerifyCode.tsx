// Created by: Abdulbosit
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button } from '@/shared/ui'
import { codeNotSent, type PendingVerification } from '../pendingVerification'
import s from './VerifyCode.module.css'

// Kodga harflar qo'shilsa faqat shu yer o'zgaradi (inputMode: 'text', disallowed: /[^A-Z0-9]/g)
const CODE = { length: 6, disallowed: /\D/g, inputMode: 'numeric' } as const
const MAX_ATTEMPTS = 5
const EMPTY: string[] = Array.from({ length: CODE.length }, () => '')

const clock = (ms: number): string => {
  const sec = Math.ceil(ms / 1000)
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

type Props = {
  pending: PendingVerification
  onChange: (p: PendingVerification) => void
  /** Kodni yuboradi; muvaffaqiyatdan keyin oynani ota-komponent yopadi */
  onVerify: (code: string) => Promise<void>
  /** Yangi kod so'raydi va `pending` ni yangilaydi. Yo'q bo'lsa kod faqat formadan qayta so'raladi. */
  onResend?: () => Promise<void>
  onBack: () => void
}

/** Emailga kelgan kodni kiritish oynasi. */
export function VerifyCode({ pending, onChange, onVerify, onResend, onBack }: Props) {
  const [cells, setCells] = useState(EMPTY)
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null)
  const [error, setError] = useState(pending.error)
  const [now, setNow] = useState(() => Date.now())
  const [focusRound, setFocusRound] = useState(0)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  // `busy` keyingi renderda ko'rinadi, ikki marta yuborishdan ref himoya qiladi
  const sending = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => inputs.current[0]?.focus(), [focusRound])

  const exhausted = pending.attempts >= MAX_ATTEMPTS
  const sent = pending.expiresAt > 0
  const expired = sent && now >= pending.expiresAt
  const cooldown = pending.resendAt - now

  const run = async (kind: 'verify' | 'resend', action: () => Promise<void>) => {
    if (sending.current) return
    sending.current = true
    setBusy(kind)
    setError(undefined)
    try {
      await action()
    } catch (e) {
      setError(errorMessage(e))
      const code = e instanceof ApiError ? e.code : ''
      if (code === 'VERIFICATION_CODE_INVALID')
        onChange({ ...pending, attempts: pending.attempts + 1 })
      // Xat ketmadi: server eski kodni ham bekor qilgan
      else if (kind === 'resend' && code === 'MAIL_SEND_FAILED')
        onChange(codeNotSent(pending.email, e))
      else if (kind === 'resend' && code === 'RATE_LIMITED')
        onChange({ ...pending, resendAt: codeNotSent(pending.email, e).resendAt })
    } finally {
      sending.current = false
      setBusy(null)
      setNow(Date.now())
      setCells(EMPTY)
      setFocusRound((r) => r + 1)
    }
  }

  const fill = (from: number, raw: string) => {
    const chars = raw.replace(CODE.disallowed, '').slice(0, CODE.length - from)
    if (!chars) return
    const next = cells.map((c, i) => chars[i - from] ?? c)
    setCells(next)
    if (next.every(Boolean)) void run('verify', () => onVerify(next.join('')))
    else inputs.current[Math.min(from + chars.length, CODE.length - 1)]?.focus()
  }

  const clear = (i: number) => setCells(cells.map((c, j) => (j === i ? '' : c)))

  const onInput = (i: number, value: string) => {
    if (!value) return clear(i)
    // To'la katakka yana bitta belgi yozildi: eskisi o'rniga yangisi
    const old = cells[i]
    if (old && value.length === 2) return fill(i, value.replace(old, ''))
    // Telefon SMS/email'dagi kodni bitta katakka to'liq qo'yadi
    fill(value.length >= CODE.length ? 0 : i, value)
  }

  const onKeyDown = (i: number, e: KeyboardEvent) => {
    if (e.key !== 'Backspace' || cells[i] || i === 0) return
    e.preventDefault()
    clear(i - 1)
    inputs.current[i - 1]?.focus()
  }

  const onPaste = (i: number, e: ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(CODE.disallowed, '')
    fill(text.length >= CODE.length ? 0 : i, text)
  }

  return (
    <div className="stack">
      <p className="center-text">
        {sent ? (
          <>
            Kod <b className={s.email}>{pending.email}</b> manziliga yuborildi
          </>
        ) : (
          <>
            <b className={s.email}>{pending.email}</b> manziliga kod yuborilmadi
          </>
        )}
      </p>
      <div className={s.cells} role="group" aria-label="Tasdiqlash kodi">
        {cells.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el
            }}
            className={`${s.cell} t-title num`}
            value={c}
            inputMode={CODE.inputMode}
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Kodning ${i + 1}-belgisi`}
            aria-invalid={error ? true : undefined}
            disabled={busy !== null || exhausted}
            onFocus={(e) => e.target.select()}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={(e) => onPaste(i, e)}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="t-caption error-text center-text">
          {error}
        </p>
      )}
      {exhausted ? (
        <p role="alert" className="t-caption error-text center-text">
          {MAX_ATTEMPTS} marta noto'g'ri kod kiritildi. Endi bu kod ishlamaydi, yangisini so'rang.
        </p>
      ) : expired ? (
        <p role="alert" className="t-caption error-text center-text">
          Kod eskirdi, yangisini so'rang
        </p>
      ) : (
        sent && (
          <p className="t-caption muted center-text num">
            Kod amal qilish muddati: {clock(pending.expiresAt - now)}
          </p>
        )
      )}
      {onResend ? (
        <Button
          variant={exhausted || expired || !sent ? 'primary' : 'secondary'}
          className="num"
          block
          loading={busy === 'resend'}
          disabled={busy !== null || cooldown > 0}
          onClick={() => void run('resend', onResend)}
        >
          Kodni qayta yuborish{cooldown > 0 && ` (${clock(cooldown)})`}
        </Button>
      ) : (
        <p className="t-caption muted center-text">
          Yangi kod uchun orqaga qaytib, parolni qayta kiriting.
        </p>
      )}
      <Button variant="text" disabled={busy !== null} onClick={onBack}>
        Emailni o'zgartirish
      </Button>
    </div>
  )
}
