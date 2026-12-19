// Created by: Abdulbosit
import { FreePoolForm } from '@/features/admin/components/FreePoolForm'
import { StatCards } from '@/features/admin/components/StatCards'
import { usePeopleCounts, useStats } from '@/features/admin/hooks'
import { errorMessage } from '@/shared/api/errors'
import { EmptyState, PageHeader, Skeleton } from '@/shared/ui'

export function AdminStatsPage() {
  const { data: stats, error } = useStats()
  const { data: counts } = usePeopleCounts()
  return (
    <>
      <PageHeader title="Statistika" />
      <div className="stack-sm">
        {error && <EmptyState title={errorMessage(error)} />}
        {!stats && !error && <Skeleton height={240} />}
        {stats && <StatCards stats={stats} counts={counts} />}
        <FreePoolForm />
      </div>
    </>
  )
}
