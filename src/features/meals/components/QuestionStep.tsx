// Created by: Abdulbosit
import { useState } from 'react'
import { Button, Chip, Input } from '@/shared/ui'
import type { Meal } from '../api'
import type { MealFlow } from '../useMealFlow'

/** AI qoralamasi ham, saqlangan ovqat ham shu amallarni beradi. */
type QuestionActions = Pick<MealFlow, 'busy' | 'error' | 'answer' | 'skip'>

/** `key` ga savol kalitini bering: keyingi savol bo'sh maydon bilan ochiladi. */
export function QuestionStep({ meal, flow }: { meal: Meal; flow: QuestionActions }) {
  const q = meal.currentQuestion
  const [text, setText] = useState('')
  if (!q) return null
  const item = meal.items[q.itemIndex]

  return (
    <div className="stack-sm">
      {item && <p className="t-headline">{item.name}</p>}
      <p className="t-body">{q.text}</p>
      {q.type !== 'TEXT' && (
        <div className="cluster">
          {q.options.map((o, i) => (
            <Chip
              key={o}
              disabled={flow.busy}
              onClick={() => void flow.answer({ questionKey: q.key, optionIndex: i })}
            >
              {q.optionLabels?.[i] ?? (q.type === 'GRAMS' ? `${o} g` : o)}
            </Chip>
          ))}
        </div>
      )}
      {(q.type === 'TEXT' || q.type === 'GRAMS') && (
        <form
          className="stack-xs"
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim()) void flow.answer({ questionKey: q.key, text: text.trim() })
          }}
        >
          <Input
            label={q.type === 'GRAMS' ? 'Boshqa gramm' : 'Javobingiz'}
            inputMode={q.type === 'GRAMS' ? 'numeric' : 'text'}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={!text.trim()} loading={flow.busy}>
            Yuborish
          </Button>
        </form>
      )}
      {flow.error && (
        <p role="alert" className="t-caption error-text center-text">
          {flow.error}
        </p>
      )}
      <Button variant="text" disabled={flow.busy} onClick={() => void flow.skip(q.key)}>
        Bilmayman
      </Button>
    </div>
  )
}
