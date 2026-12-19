// Created by: Abdulbosit
import { AiStatus } from '@/features/admin/components/AiStatus'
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
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

export function AdminAiPage() {
  const { data: settings, error } = useAiStatus()
  const start = useStartTest()
  const stop = useStopTest()
  const activate = useActivate()
  const clear = useClearCandidate()
  const failure = start.error ?? stop.error ?? activate.error ?? clear.error

  return (
    <>
      <PageHeader title="AI model" />
      {error && <EmptyState title={errorMessage(error)} />}
      {!settings && !error && <Skeleton height={200} />}
      {settings && (
        <div className="stack-sm">
          <AiStatus settings={settings} />
          <Card className="stack-sm">
            <h2 className="t-tagline">1. Nomzod tanlash</h2>
            <ModelPicker />
          </Card>
          <Card className="stack-xs">
            <h2 className="t-tagline">2. Sinov</h2>
            <p className="muted">
              Sinov yoqilganda faqat sizning so'rovlaringiz nomzod modelda ishlaydi. Rasm yuborib
              tekshiring.
            </p>
            <Button
              variant="secondary"
              disabled={!settings.candidate}
              loading={start.isPending}
              onClick={() => start.mutate()}
            >
              Sinovni yoqish
            </Button>
            <Button variant="text" loading={stop.isPending} onClick={() => stop.mutate()}>
              Sinovni o'chirish
            </Button>
          </Card>
          <Card className="stack-xs">
            <h2 className="t-tagline">3. Narx</h2>
            <PriceForm disabled={!settings.candidate || !settings.candidateTestOk} />
          </Card>
          <Card className="stack-xs">
            <h2 className="t-tagline">4. Faollashtirish</h2>
            <Button
              disabled={!settings.candidate || !settings.candidateTestOk}
              loading={activate.isPending}
              onClick={() => activate.mutate()}
            >
              Faollashtirish
            </Button>
            <Button
              variant="danger"
              disabled={!settings.candidate}
              loading={clear.isPending}
              onClick={() => clear.mutate()}
            >
              Nomzodni bekor qilish
            </Button>
          </Card>
          {failure && (
            <p role="alert" className="t-caption error-text center-text">
              {errorMessage(failure)}
            </p>
          )}
        </div>
      )}
    </>
  )
}
