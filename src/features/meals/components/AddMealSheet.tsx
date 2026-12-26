// Created by: Abdulbosit
import { useEffect, useState } from 'react'
import { Button, Sheet } from '@/shared/ui'
import { useMealFlow } from '../useMealFlow'
import { AnalyzingView } from './AnalyzingView'
import { InputStep } from './InputStep'
import { QuestionStep } from './QuestionStep'
import { ReviewStep } from './ReviewStep'

/** Yopilganda unmount qilinadi (Today'da shartli render): holat o'z-o'zidan tozalanadi. */
export type MealStart = { files: File[]; error?: string }

export function AddMealSheet({ onClose, start }: { onClose: () => void; start: MealStart }) {
  const flow = useMealFlow()
  const { phase, active } = flow
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>(start.files)

  useEffect(() => {
    if (phase === 'done') onClose()
  }, [phase, onClose])

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Yangi ovqat">
      {phase === 'input' && (
        <InputStep
          flow={flow}
          draft={{ text, setText, files, setFiles, initialError: start.error }}
        />
      )}
      {phase === 'analyzing' && <AnalyzingView files={files} text={text.trim()} />}
      {phase === 'review' &&
        active &&
        (active.currentQuestion ? (
          <QuestionStep
            key={`${active.id}-${active.currentQuestion.key}`}
            meal={active}
            flow={flow}
          />
        ) : (
          <ReviewStep meal={active} flow={flow} photo={files[0]} />
        ))}
      {phase === 'done' && <Button onClick={onClose}>Yopish</Button>}
    </Sheet>
  )
}
