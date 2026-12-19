// Created by: Abdulbosit
import { useState } from 'react'
import { useAdminUsers, type AdminUser } from '@/features/admin'
import { UserSheet } from '@/features/admin/components/UserSheet'
import { UsersTable } from '@/features/admin/components/UsersTable'
import { ROLE_LABEL, userContact, userName } from '@/features/admin/labels'
import { errorMessage } from '@/shared/api/errors'
import { Button, EmptyState, ListRow, PageHeader, Skeleton } from '@/shared/ui'
import s from './AdminUsers.module.css'

export function AdminUsersPage() {
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<AdminUser | null>(null)
  const { data, error } = useAdminUsers(page)

  return (
    <>
      <PageHeader title="Odamlar" />
      {error && <EmptyState title={errorMessage(error)} />}
      {!data && !error && <Skeleton height={240} />}
      {data && (
        <div className="stack-sm">
          <div className={s.list}>
            <div className="stack-xs">
              {data.content.map((u) => (
                <ListRow
                  key={u.id}
                  title={userName(u)}
                  subtitle={userContact(u)}
                  trailing={ROLE_LABEL[u.role]}
                  onClick={() => setSelected(u)}
                />
              ))}
            </div>
          </div>
          <UsersTable users={data.content} onOpen={setSelected} />
          <div className={s.pager}>
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Oldingi
            </Button>
            <span className="t-caption muted num">
              {page + 1} / {Math.max(data.totalPages, 1)}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page + 1 >= data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Keyingi
            </Button>
          </div>
        </div>
      )}
      <UserSheet key={selected?.id} user={selected} onClose={() => setSelected(null)} />
    </>
  )
}
