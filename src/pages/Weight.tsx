// Created by: Abdulbosit
import { lastPerDay, useWeightHistory } from '@/features/weight'
import { WeightChart } from '@/features/weight/components/WeightChart'
import { WeightForm } from '@/features/weight/components/WeightForm'
import { errorMessage } from '@/shared/api/errors'
import { formatDate, formatKg, formatSigned } from '@/shared/lib/format'
import { Card, EmptyState, ListRow, PageHeader, Skeleton } from '@/shared/ui'

export function WeightPage() {
  const { data, error } = useWeightHistory()
  const points = data ? lastPerDay(data) : []
  const current = points.at(-1)
  const first = points[0]
  const change = current && first && points.length > 1 ? current.kg - first.kg : null

  return (
    <>
      <PageHeader title="Vazn" />
      <div className="stack-sm">
        {error && <EmptyState title={errorMessage(error)} />}
        {!data && !error && <Skeleton height={160} />}
        {data && (
          <Card className="stack center-text">
            {current ? (
              <>
                <p className="t-number-xl">{formatKg(current.kg)}</p>
                {change !== null && <p className="muted">{formatSigned(change)} kg boshidan</p>}
              </>
            ) : (
              <p className="t-headline muted">Birinchi vaznni yozing</p>
            )}
            <WeightChart points={points} />
          </Card>
        )}
        <Card>
          <WeightForm />
        </Card>
        <div className="stack-xs">
          {[...points]
            .reverse()
            .slice(0, 10)
            .map((p) => (
              <ListRow key={p.date} title={formatDate(p.date)} trailing={formatKg(p.kg)} />
            ))}
        </div>
      </div>
    </>
  )
}
