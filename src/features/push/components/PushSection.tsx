// Created by: Abdulbosit
import { Button, Card } from '@/shared/ui'
import { PUSH_DENIED, usePush } from '../hooks'

const TEXT = {
  on: 'Yoqilgan. Eslatma va yangiliklar sayt yopiq turganda ham shu qurilmangizga keladi.',
  off: 'Yoqsangiz, eslatma va yangiliklar sayt yopiq turganda ham shu qurilmangizga keladi.',
  denied: PUSH_DENIED,
  ios: "iPhone va iPad'da bildirishnoma sayt bosh ekranga qo'shilganda ishlaydi. Safari'da «Ulashish» → «Bosh ekranga qo'shish» (Add to Home Screen) ni tanlang, so'ng saytni o'sha belgidan oching.",
}

/** Profil, eslatma yonida: shu qurilmada bildirishnomani yoqish va o'chirish. */
export function PushSection() {
  const { status, busy, error, enable, disable } = usePush()
  if (status === 'hidden') return null

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">Shu qurilmada bildirishnoma</h2>
      <p className="muted">{TEXT[status]}</p>
      {(status === 'on' || status === 'off') && (
        <div className="cluster">
          <Button
            variant={status === 'on' ? 'secondary' : 'primary'}
            size="sm"
            loading={busy}
            onClick={() => void (status === 'on' ? disable() : enable())}
          >
            {status === 'on' ? "O'chirish" : 'Yoqish'}
          </Button>
        </div>
      )}
      {error && status !== 'denied' && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </Card>
  )
}
