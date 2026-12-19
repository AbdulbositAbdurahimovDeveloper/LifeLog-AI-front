// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui'
import s from './landing.module.css'

export function FinalCta() {
  return (
    <section className={`${s.section} ${s.center}`}>
      <div className={s.wrap}>
        <h2 className={s.h2}>Bot ham, sayt ham. Bitta hisob.</h2>
        <p className={`${s.sub} t-lead`}>
          Telegram'da boshlang, brauzerda davom eting. Ma'lumot bir xil.
        </p>
        <div className={s.cta}>
          <Link to="/kirish">
            <Button>Boshlash</Button>
          </Link>
          <Link to="/kirish">
            <Button variant="text">Kirish ›</Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
