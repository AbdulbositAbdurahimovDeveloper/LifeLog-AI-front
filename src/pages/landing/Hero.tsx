// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui'
import { PhoneMock } from './PhoneMock'
import s from './landing.module.css'

const BOT = import.meta.env.VITE_TELEGRAM_BOT as string | undefined

export function Hero() {
  return (
    <header className={`${s.hero} ${s.wrap}`}>
      <p className={`${s.eyebrow} t-tagline`}>Kaloriya AI</p>
      <h1 className={`${s.title} t-hero`}>
        Ovqatingni <mark className={s.mark}>suratga ol</mark>.
        <br />
        Kaloriyani <mark className={s.mark}>AI hisoblaydi</mark>.
      </h1>
      <p className={`${s.lead} t-lead`}>
        Rasm yoki matn yuboring. LifeLogAI taomni, gramm va kaloriyani aniqlaydi. Siz faqat
        tasdiqlaysiz.
      </p>
      <div className={s.cta}>
        <Link to="/kirish">
          <Button>Boshlash</Button>
        </Link>
        {BOT && (
          <a href={`https://t.me/${BOT}`}>
            <Button variant="text">Telegram botda ochish ›</Button>
          </a>
        )}
      </div>
      <div className={s.phoneWrap}>
        <PhoneMock />
      </div>
    </header>
  )
}
