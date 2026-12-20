// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { formatDateTime } from '@/shared/lib/format'
import { Button, Card } from '@/shared/ui'
import { useUserAudit } from '../../hooks'
import { ACTION_LABEL, auditDetails } from './auditText'
import s from './user.module.css'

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
      {data && data.content.length === 0 && <p className="muted">Hali amal yo'q.</p>}
      {data?.content.map((e) => {
        const text = auditDetails(e.details)
        return (
          <div key={e.id} className={s.audit}>
            <div className={s.auditHead}>
              <b>{ACTION_LABEL[e.action] ?? e.action}</b>
              <span className="t-caption muted">{formatDateTime(e.createdAt)}</span>
            </div>
            {text && <span className="t-caption muted">{text}</span>}
          </div>
        )
      })}
      {data && data.totalPages > 1 && (
        <div className={s.pager}>
          <Button variant="text" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Yangiroq
          </Button>
          <span className="t-caption muted num">
            {page + 1} / {data.totalPages}
          </span>
          <Button
            variant="text"
            size="sm"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Eskiroq
          </Button>
        </div>
      )}
    </Card>
  )
}
