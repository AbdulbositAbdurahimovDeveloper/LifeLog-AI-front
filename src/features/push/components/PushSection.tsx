// Created by: Abdulbosit
import { useState } from 'react'
import { isMiniApp } from '@/features/auth/telegramWebApp'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card } from '@/shared/ui'
import {
  disablePush,
  enablePush,
  isPushEnabled,
  isPushSupported,
  PUSH_CONFIGURED,
} from '../messaging'

// iPadOS o'zini Mac deb tanitadi, lekin Mac'da sensorli ekran yo'q
const isIos = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

const DENIED =
  "Brauzer bu saytga bildirishnoma yuborishni taqiqlagan. Brauzer sozlamalarida ruxsat bering, so'ng qayta bosing."
const FAILED =
  "Bajarib bo'lmadi. Internet va brauzer sozlamalarini tekshirib, qayta urinib ko'ring."

/** Brauzer xabarlari: yoqish va o'chirish; oddiy Safari'da (iPhone) bosh ekranga qo'shish yo'riqnomasi. */
export function PushSection() {
  const [enabled, setEnabled] = useState(isPushEnabled)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!PUSH_CONFIGURED) return null
  const supported = isPushSupported()
  if (!supported && (!isIos() || isMiniApp())) return null

  const toggle = async () => {
    setError(null)
    setBusy(true)
    try {
      if (enabled) await disablePush()
      else if (!(await enablePush())) setError(DENIED)
    } catch (e) {
      setError(e instanceof ApiError ? errorMessage(e) : FAILED)
    }
    setEnabled(isPushEnabled())
    setBusy(false)
  }

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Bildirishnomalar</h2>
      {supported ? (
        <>
          <p className="muted">
            {enabled
              ? 'Xabarlar shu qurilmaga keladi, sayt yopiq turganda ham.'
              : 'Yoqsangiz, xabarlar sayt yopiq turganda ham shu qurilmaga keladi.'}
          </p>
          <div className="cluster">
            <Button
              variant={enabled ? 'secondary' : 'primary'}
              size="sm"
              loading={busy}
              onClick={() => void toggle()}
            >
              {enabled ? "O'chirish" : 'Yoqish'}
            </Button>
          </div>
        </>
      ) : (
        <p className="muted">
          iPhone'da xabarlar faqat sayt bosh ekranga qo'shilganda keladi. Safari'da «Ulashish»
          tugmasini bosib, «Bosh ekranga qo'shing» (Add to Home Screen) ni tanlang va saytni o'sha
          belgidan oching.
        </p>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </Card>
  )
}
