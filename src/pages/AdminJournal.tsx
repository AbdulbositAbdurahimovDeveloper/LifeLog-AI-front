// Created by: Abdulbosit
import { useState } from 'react'
import { AuditList } from '@/features/admin/components/user/AuditList'
import { useJournal } from '@/features/admin/hooks'
import { errorMessage } from '@/shared/api/errors'
import { Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

export function AdminJournalPage() {
  const [page, setPage] = useState(0)
  const { data, error } = useJournal(page)

  return (
    <>
      <PageHeader title="Jurnal" />
      <div className="stack-sm">
        {error && <EmptyState title={errorMessage(error)} />}
        {!data && !error && <Skeleton height={240} />}
        {data && (
          <Card className="stack-xs">
            <AuditList data={data} page={page} onPage={setPage} showTarget />
          </Card>
        )}
      </div>
    </>
  )
}
