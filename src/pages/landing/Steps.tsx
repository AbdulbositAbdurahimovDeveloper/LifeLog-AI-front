// Created by: Abdulbosit
import { Camera } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, Chip, ListRow, Ring } from '@/shared/ui'
import s from './landing.module.css'

/** Ilova ekranining qirqilgan ko'rinishi: faqat bezak, ekran o'qiydigan qurilmalarga yashirin. */
function Shot({ children }: { children: ReactNode }) {
  return (
    <div className={s.shot} aria-hidden>
      {children}
    </div>
  )
}

const CARDS: { caption: ReactNode; screen: ReactNode }[] = [
  {
    caption: (
      <>
        Ovqatingizni <mark className={s.mark}>rasmga</mark> oling
      </>
    ),
    screen: (
      <>
        <b className="t-tagline">Yangi ovqat</b>
        <div className={s.photoBox}>
          <Camera size={28} />
          <span className="t-footnote">plov.jpg</span>
        </div>
        <Button size="sm" tabIndex={-1}>
          Tahlil qilish
        </Button>
      </>
    ),
  },
  {
    caption: (
      <>
        AI kerak bo'lsa <mark className={s.mark}>so'raydi</mark>
      </>
    ),
    screen: (
      <>
        <b className="t-tagline">Choy</b>
        <p className="t-footnote muted">Choyga shakar solinganmi?</p>
        <div className="cluster">
          <Chip>Shakarsiz</Chip>
          <Chip selected>1 choy qoshiq</Chip>
          <Chip>2 choy qoshiq</Chip>
        </div>
      </>
    ),
  },
  {
    caption: (
      <>
        Kaloriya va <mark className={s.mark}>makrolar</mark> bir zumda
      </>
    ),
    screen: (
      <>
        <Ring value={1240} max={2100}>
          <b className="t-number-xl">1 240</b>
          <span className="t-footnote muted">2 100 kcal dan</span>
        </Ring>
        <ListRow subtitle="Tushlik" title="Palov, salat" trailing="820" />
      </>
    ),
  },
]

export function Steps() {
  return (
    <section id="qanday" className={s.section}>
      <div className={s.wrap}>
        <h2 className={s.h2}>Uch qadam. Hammasi shu.</h2>
        <p className={`${s.sub} t-lead`}>Hisoblash bilan bosh qotirmaysiz.</p>
        <div className={s.steps}>
          {CARDS.map((c, i) => (
            <div key={i} className={s.step}>
              <h3 className={`${s.caption} t-title`}>{c.caption}</h3>
              <Shot>{c.screen}</Shot>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
