// Created by: Abdulbosit
import { Link } from 'react-router-dom'
import type { Page } from '@/shared/api/types'
import { formatDateTime } from '@/shared/lib/format'
import { Button } from '@/shared/ui'
import type { AuditEntry } from '../../api'
import { ACTION_LABEL, auditDetails } from './auditText'
import s from './user.module.css'

type Props = {
  data: Page<AuditEntry>
  page: number
  onPage: (page: number) => void
  /** Amal kimga tegishli ekani ham ko'rsatiladi (umumiy jurnal) */
  showTarget?: boolean
}

/** Admin amallari ro'yxati (yangisi birinchi), sahifalab. */
export function AuditList({ data, page, onPage, showTarget }: Props) {
  return (
    <>
      {data.content.length === 0 && <p className="muted">Hali amal yo'q.</p>}
      {data.content.map((e) => {
        const text = auditDetails(e.details)
        return (
          <div key={e.id} className={s.audit}>
            <div className={s.auditHead}>
              <b>{ACTION_LABEL[e.action] ?? e.action}</b>
              <span className="t-caption muted">{formatDateTime(e.createdAt)}</span>
            </div>
            <span className="t-caption">
              Admin: {e.adminName ?? (e.adminId ? `#${e.adminId}` : "o'chirilgan")}
              {showTarget && e.targetUserId && (
                <>
                  {' → '}
                  <Link to={`/admin/users/${e.targetUserId}`} className="link-text">
                    {e.targetName ?? `#${e.targetUserId}`}
                  </Link>
                </>
              )}
            </span>
            {text && <span className="t-caption muted">{text}</span>}
          </div>
        )
      })}
      {data.totalPages > 1 && (
        <div className={s.pager}>
          <Button variant="text" size="sm" disabled={page === 0} onClick={() => onPage(page - 1)}>
            Yangiroq
          </Button>
          <span className="t-caption muted num">
            {page + 1} / {data.totalPages}
          </span>
          <Button
            variant="text"
            size="sm"
            disabled={page + 1 >= data.totalPages}
            onClick={() => onPage(page + 1)}
          >
            Eskiroq
          </Button>
        </div>
      )}
    </>
  )
}
