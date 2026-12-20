// Created by: Abdulbosit
import { useState } from 'react'
import { AiStatus } from '@/features/admin/components/AiStatus'
import { AiStep, type StepState } from '@/features/admin/components/AiStep'
import { ModelPicker } from '@/features/admin/components/ModelPicker'
import { PriceForm } from '@/features/admin/components/PriceForm'
import {
  useActivate,
  useAiStatus,
  useClearCandidate,
  useStartTest,
  useStopTest,
} from '@/features/admin/hooks'
import { errorMessage } from '@/shared/api/errors'
import { Button, EmptyState, PageHeader, Sheet, Skeleton } from '@/shared/ui'

export function AdminAiPage() {
  const { data: settings, error } = useAiStatus()
  const start = useStartTest()
  const stop = useStopTest()
  const activate = useActivate()
  const clear = useClearCandidate()
  const [picking, setPicking] = useState(false)
  const failure = start.error ?? stop.error ?? activate.error ?? clear.error

  const hasCandidate = Boolean(settings?.candidate)
  const tested = hasCandidate && Boolean(settings?.candidateTestOk)

  const s1: StepState = hasCandidate ? 'done' : 'current'
  const s2: StepState = !hasCandidate ? 'locked' : tested ? 'done' : 'current'
  const s3: StepState = tested ? 'current' : 'locked'
  const s4: StepState = tested ? 'current' : 'locked'

  return (
    <>
      <PageHeader title="AI model" />
      {error && <EmptyState title={errorMessage(error)} />}
      {!settings && !error && <Skeleton height={200} />}
      {settings && (
        <div className="stack-sm">
          <AiStatus settings={settings} />

          <AiStep
            n={1}
            title="Nomzod model"
            state={s1}
            hint={
              hasCandidate
                ? 'Tanlangan. Boshqasini tanlash mumkin.'
                : 'Yangi modelni tanlang. Hozirgi faol model o‘zgarmaydi.'
            }
            showBody
          >
            <Button
              variant={hasCandidate ? 'secondary' : 'primary'}
              onClick={() => setPicking(true)}
            >
              {hasCandidate ? 'Nomzodni almashtirish' : 'Model tanlash'}
            </Button>
          </AiStep>

          <AiStep
            n={2}
            title="Sinov"
            state={s2}
            hint={
              s2 === 'locked'
                ? 'Avval nomzod model tanlang.'
                : tested
                  ? 'Sinovdan o‘tgan.'
                  : 'Sinovni yoqing va botga rasm yuboring. Shu so‘rovlar faqat nomzod modelda ishlaydi.'
            }
          >
            <Button loading={start.isPending} onClick={() => start.mutate()}>
              Sinovni yoqish
            </Button>
            <Button variant="text" loading={stop.isPending} onClick={() => stop.mutate()}>
              Sinovni o‘chirish
            </Button>
          </AiStep>

          <AiStep
            n={3}
            title="Narx"
            state={s3}
            hint={
              s3 === 'locked'
                ? 'Sinovdan o‘tgach ochiladi.'
                : 'Provayderning rasmiy narxini 1 million token uchun kiriting.'
            }
          >
            <PriceForm disabled={false} />
          </AiStep>

          <AiStep
            n={4}
            title="Faollashtirish"
            state={s4}
            hint={
              s4 === 'locked'
                ? 'Sinovdan o‘tgach ochiladi.'
                : 'Nomzod hamma foydalanuvchilar uchun faol model bo‘ladi.'
            }
          >
            <Button loading={activate.isPending} onClick={() => activate.mutate()}>
              Faollashtirish
            </Button>
          </AiStep>

          {hasCandidate && (
            <Button variant="danger" loading={clear.isPending} onClick={() => clear.mutate()}>
              Nomzodni bekor qilish
            </Button>
          )}
          {failure && (
            <p role="alert" className="t-caption error-text center-text">
              {errorMessage(failure)}
            </p>
          )}
        </div>
      )}
      <Sheet open={picking} onOpenChange={setPicking} title="Nomzod model tanlash">
        <ModelPicker onPicked={() => setPicking(false)} />
      </Sheet>
    </>
  )
}
