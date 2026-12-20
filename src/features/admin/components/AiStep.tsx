// Created by: Abdulbosit
import { Check, Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/shared/ui'
import s from './AiStep.module.css'

export type StepState = 'done' | 'current' | 'locked'

type Props = {
  n: number
  title: string
  state: StepState
  /** Sarlavha tagidagi qisqa tushuntirish yoki holat */
  hint: string
  /** Faqat faol (current) yoki `showBody` bo'lganda ko'rinadi */
  children?: ReactNode
  showBody?: boolean
}

/** AI model oqimining bitta qadami: bajarilgan, joriy yoki qulflangan. */
export function AiStep({ n, title, state, hint, children, showBody }: Props) {
  return (
    <Card className={`${s.step} ${s[state]}`}>
      <div className={s.head}>
        <span className={s.badge} aria-hidden>
          {state === 'done' ? <Check size={16} /> : state === 'locked' ? <Lock size={14} /> : n}
        </span>
        <div className={s.text}>
          <h2 className="t-tagline">{title}</h2>
          <p className="t-caption muted">{hint}</p>
        </div>
      </div>
      {(state === 'current' || showBody) && children && <div className="stack-xs">{children}</div>}
    </Card>
  )
}
