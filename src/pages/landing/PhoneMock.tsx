// Created by: Abdulbosit
import { CalendarDays, CircleUser, Gauge, Scale } from 'lucide-react'
import { Button, Card, ListRow, Ring } from '@/shared/ui'
import s from './landing.module.css'

export function PhoneMock() {
  return (
    <div className={s.phone} aria-hidden>
      <div className={s.phoneTitle}>
        <span className="t-title">Bugun</span>
        <span className={`${s.avatar} t-footnote`}>AB</span>
      </div>
      <Card>
        <Ring value={1240} max={2100}>
          <b className="t-number-xl">1 240</b>
          <span className="t-footnote muted">2 100 kcal dan</span>
        </Ring>
        <div className={s.macros}>
          <div>
            <b className="t-subhead num">74 g</b>
            <span className="t-footnote muted">Oqsil</span>
          </div>
          <div>
            <b className="t-subhead num">41 g</b>
            <span className="t-footnote muted">Yog'</span>
          </div>
          <div>
            <b className="t-subhead num">138 g</b>
            <span className="t-footnote muted">Uglevod</span>
          </div>
        </div>
      </Card>
      <div className={s.stack}>
        <ListRow subtitle="Nonushta" title="Tuxum, non, choy" trailing="420" />
        <ListRow subtitle="Tushlik" title="Palov, salat" trailing="820" />
      </div>
      <div className={s.addRow}>
        <Button size="sm" tabIndex={-1}>
          ＋ Ovqat qo'shish
        </Button>
      </div>
      <div className={`${s.tabs} t-footnote`}>
        <span className={s.tabOn}>
          <Gauge size={20} />
          Bugun
        </span>
        <span>
          <CalendarDays size={20} />
          Tarix
        </span>
        <span>
          <Scale size={20} />
          Vazn
        </span>
        <span>
          <CircleUser size={20} />
          Profil
        </span>
      </div>
    </div>
  )
}
