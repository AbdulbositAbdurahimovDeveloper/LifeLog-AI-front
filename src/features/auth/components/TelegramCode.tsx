// Created by: Abdulbosit
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Chip } from '@/shared/ui'
import { authApi } from '../api'
import { useAuth } from '../hooks'
import { newLink, type TelegramCodeState } from '../telegramCode'
import { CodeField } from './CodeField'
import { TelegramIcon } from './TelegramIcon'
import s from './TelegramCode.module.css'

const BOT = (import.meta.env.VITE_TELEGRAM_BOT as string | undefined) || 'lifelogaiuzbot'
const MAX_ATTEMPTS = 5 // server shundan keyin so'rovni o'chiradi

const clock = (ms: number): string => {
  const sec = Math.ceil(ms / 1000)
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

type Props = {
  state: TelegramCodeState
  onChange: (next: TelegramCodeState) => void
  onBack: () => void
}

/** Telegram bot bergan 6 xonali kod bilan kirish. */
export function TelegramCode({ state, onChange, onBack }: Props) {
  const { verifyTelegramCode, loginTelegramCode } = useAuth()
  const { way, link } = state
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'link' | 'code' | null>(
    state.way === 'here' && !state.link ? 'link' : null,
  )
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [focusRound, setFocusRound] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  // `busy` keyingi renderda ko'rinadi, ikki marta yuborishdan ref himoya qiladi
  const sending = useRef(false)

  const here = way === 'here'
  const exhausted = link !== null && link.attempts >= MAX_ATTEMPTS
  const expired = link !== null && now >= link.expiresAt
  const live = link !== null && !exhausted && !expired

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  // Xatodan keyin maydon yana ochilgach, qayta yozish uchun fokus qaytadi
  useEffect(() => {
    if (focusRound > 0) input.current?.focus()
  }, [focusRound])

  const run = async (kind: 'link' | 'code', action: () => Promise<void>) => {
    if (sending.current) return
    sending.current = true
    setBusy(kind)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(errorMessage(e))
      const invalid = e instanceof ApiError && e.code === 'VERIFICATION_CODE_INVALID'
      if (invalid && here && link) onChange({ way, link: { ...link, attempts: link.attempts + 1 } })
      // Eski havola baribir ishlamaydi: "eskirdi" yozuvi asl sababni yopib qo'ymasin
      if (kind === 'link') onChange({ way: 'here', link: null })
      else setFocusRound((r) => r + 1)
    } finally {
      sending.current = false
      setBusy(null)
      setNow(Date.now())
      setCode('')
    }
  }

  const getLink = () =>
    run('link', async () => {
      onChange({ way: 'here', link: newLink(await authApi.telegramCode()) })
    })

  // Oyna havolasiz ochildi: birinchisi o'zi so'raladi (`busy` boshidan 'link')
  const openFirstLink = useEffectEvent(() => {
    if (!here || link || sending.current) return
    sending.current = true
    authApi
      .telegramCode()
      .then((r) => onChange({ way: 'here', link: newLink(r) }))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => {
        sending.current = false
        setBusy(null)
        setNow(Date.now())
      })
  })
  useEffect(() => openFirstLink(), [])

  const choose = (next: TelegramCodeState['way']) => {
    if (next === way) return
    setCode('')
    setError(null)
    onChange({ way: next, link })
    if (next === 'here' && !link) void getLink()
  }

  const submit = (value: string) =>
    void run('code', () =>
      here && link ? verifyTelegramCode(link.requestId, value) : loginTelegramCode(value),
    )

  const problem = !here
    ? error
    : exhausted
      ? `${MAX_ATTEMPTS} marta noto'g'ri kod kiritildi. Yangi havola oling.`
      : expired
        ? 'Havola eskirdi, yangisini oling.'
        : error

  return (
    <div className="stack">
      <div className={s.ways} role="group" aria-label="Telegram qayerda">
        <Chip selected={here} disabled={busy !== null} onClick={() => choose('here')}>
          Shu qurilmada
        </Chip>
        <Chip selected={!here} disabled={busy !== null} onClick={() => choose('other')}>
          Boshqa qurilmada
        </Chip>
      </div>
      <p className="center-text">
        {here ? (
          'Botni oching va Start bosing. Bot yuborgan 6 xonali kodni shu yerga yozing.'
        ) : (
          <>
            Telegramda <b>@{BOT}</b> botiga <b>/login</b> yozing. Kelgan 6 xonali kodni shu yerga
            yozing.
          </>
        )}
      </p>
      {here &&
        (live && busy === 'code' ? (
          <Button variant="secondary" block disabled>
            <TelegramIcon />
            Botni ochish
          </Button>
        ) : live ? (
          <a className={s.open} href={link.botUrl} target="_blank" rel="noopener">
            <TelegramIcon />
            Botni ochish
          </a>
        ) : (
          <Button block loading={busy === 'link'} onClick={() => void getLink()}>
            {busy === 'link' ? 'Havola tayyorlanmoqda...' : 'Yangi havola olish'}
          </Button>
        ))}
      <CodeField
        ref={input}
        value={code}
        onChange={(v) => {
          setCode(v)
          setError(null)
        }}
        onComplete={submit}
        disabled={busy !== null || (here && !live)}
        invalid={error !== null && busy === null}
        describedBy="telegram-code-problem"
      />
      <p
        id="telegram-code-problem"
        role="alert"
        className="t-caption error-text center-text"
        hidden={!problem}
      >
        {problem}
      </p>
      {busy === 'code' ? (
        <p role="status" className="t-caption muted center-text">
          Tekshirilmoqda...
        </p>
      ) : (
        here &&
        live && (
          <p className="t-caption muted center-text num">
            Havola amal qilish muddati: {clock(link.expiresAt - now)}
          </p>
        )
      )}
      <p className="t-caption muted center-text">
        Kod 5 daqiqa amal qiladi va bir marta ishlaydi. Uni hech kimga bermang.
      </p>
      <Button variant="text" disabled={busy !== null} onClick={onBack}>
        Orqaga
      </Button>
    </div>
  )
}
