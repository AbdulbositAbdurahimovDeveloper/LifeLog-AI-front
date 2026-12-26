// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { openDownload, RELEASES_URL, useLatestApk } from '@/features/android/apk'
import { Button, Card, Skeleton } from '@/shared/ui'
import { AuthPage } from './AuthPage'
import s from './Login.module.css'

export function AndroidPage() {
  const { data: apk, isPending } = useLatestApk()

  return (
    <AuthPage title="Android ilova">
      <Card className={s.card}>
        <p>Kaloriya AI telefoningizda: ovqatni suratga oling, kaloriyani AI hisoblaydi.</p>
        {isPending ? (
          <Skeleton height={44} />
        ) : apk ? (
          <>
            <Button block onClick={() => openDownload(apk.url)}>
              APK yuklab olish
            </Button>
            <p className="t-caption muted center-text num">
              {apk.version} · {apk.sizeMb} MB
            </p>
          </>
        ) : (
          <Button block onClick={() => openDownload(RELEASES_URL)}>
            GitHub'dan yuklab olish
          </Button>
        )}
      </Card>
      <p className="t-caption muted">
        Ilovani o'rnatish ixtiyoriy. Play Market'dan tashqaridagi ilovani o'rnatishni
        istamasangiz, <Link to="/" className="link-text">saytning o'zidan</Link> foydalanavering.
      </p>
      <Card className={s.card}>
        <h2 className="t-tagline">O'rnatish</h2>
        <ol className="stack-xs">
          <li>APK faylni yuklab oling va oching.</li>
          <li>
            Telefon so'rasa, shu brauzerga "Noma'lum ilovalarni o'rnatish" ruxsatini bering.
          </li>
          <li>
            Play Protect ogohlantirsa, "Batafsil" → "Baribir o'rnatish" ni tanlang. Ilova Play
            Market'da yo'qligi uchun shunday bo'ladi.
          </li>
        </ol>
      </Card>
      <Button variant="text" onClick={() => openDownload(RELEASES_URL)}>
        Barcha versiyalar
      </Button>
    </AuthPage>
  )
}
