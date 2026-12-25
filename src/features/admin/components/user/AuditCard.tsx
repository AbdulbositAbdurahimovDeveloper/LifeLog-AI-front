// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Card } from '@/shared/ui'
import { useUserAudit } from '../../hooks'
import { AuditList } from './AuditList'

/** So'nggi admin amallari (yangisi birinchi). */
export function AuditCard({ id }: { id: number }) {
  const [page, setPage] = useState(0)
  const { data, error } = useUserAudit(id, page)

  return (
    <Card className="stack-xs">
      <h2 className="t-tagline">Amallar tarixi</h2>
      {error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(error)}
        </p>
      )}
      {data && <AuditList data={data} page={page} onPage={setPage} />}
    </Card>
  )
}
