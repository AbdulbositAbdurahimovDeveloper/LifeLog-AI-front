// Created by: Abdulbosit
import { useEffect, useState } from 'react'
import { Button, Sheet, Skeleton } from '@/shared/ui'
import { useMealFlow } from '../useMealFlow'
import { InputStep } from './InputStep'
import { QuestionStep } from './QuestionStep'
import { ReviewStep } from './ReviewStep'

/** Yopilganda unmount qilinadi (Today'da shartli render): holat o'z-o'zidan tozalanadi. */
export function AddMealSheet({ onClose }: { onClose: () => void }) {
  const flow = useMealFlow()
  const { phase, active } = flow
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [form, setForm] = useState(false)

  useEffect(() => {
    if (phase === 'done') onClose()
  }, [phase, onClose])

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Yangi ovqat">
      {phase === 'input' && (
        <InputStep flow={flow} draft={{ text, setText, files, setFiles, form, setForm }} />
      )}
      {phase === 'analyzing' && (
        <div className="stack-sm" aria-live="polite">
          <p className="t-body muted center-text">AI tahlil qilyapti…</p>
          <Skeleton height={72} />
          <Skeleton height={72} />
        </div>
      )}
      {phase === 'review' &&
        active &&
        (active.currentQuestion ? (
          <QuestionStep meal={active} flow={flow} />
        ) : (
          <ReviewStep meal={active} flow={flow} />
        ))}
      {phase === 'done' && <Button onClick={onClose}>Yopish</Button>}
    </Sheet>
  )
}
