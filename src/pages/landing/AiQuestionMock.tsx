// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import { Button, Chip } from '@/shared/ui'
import s from './landing.module.css'

export function AiQuestionMock() {
  return (
    <section className={`${s.section} ${s.alt}`}>
      <div className={`${s.wrap} ${s.two}`}>
        <div>
          <h2 className={s.h2}>AI so'raydi. Siz bir bosishda javob berasiz.</h2>
          <p className={`${s.sub} t-lead`}>
            Natija aniq bo'lmasa, tayyor tugmalar chiqadi. Yozib o'tirish shart emas.
          </p>
          <Link to="/kirish">
            <Button>Boshlash</Button>
          </Link>
        </div>
        <div className={s.phone} aria-hidden>
          <p className={`${s.mockTitle} t-headline`}>Yangi ovqat</p>
          <div className={s.sheet}>
            <div className={s.grab} />
            <div className={s.photo}>🍲</div>
            <h3 className={`${s.mockName} t-tagline`}>Palov</h3>
            <div className={`${s.bubble} t-subhead`}>Porsiya qancha edi?</div>
            <div className={s.opts}>
              <Chip tabIndex={-1}>200 g</Chip>
              <Chip selected tabIndex={-1}>
                300 g
              </Chip>
              <Chip tabIndex={-1}>400 g</Chip>
            </div>
            <Button block tabIndex={-1}>
              Yedim
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
