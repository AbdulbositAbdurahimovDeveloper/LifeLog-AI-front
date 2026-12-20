// Created by: Abdulbosit
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminUsers, type AdminUser } from '@/features/admin'
import { UsersToolbar } from '@/features/admin/components/UsersToolbar'
import { SORTS, type RoleFilter, type SortKey } from '@/features/admin/usersFilters'
import { UsersTable } from '@/features/admin/components/UsersTable'
import { ROLE_LABEL, userContact, userName } from '@/features/admin/labels'
import { errorMessage } from '@/shared/api/errors'
import { Button, EmptyState, ListRow, PageHeader, Skeleton } from '@/shared/ui'
import s from './AdminUsers.module.css'

export function AdminUsersPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('')
  const [sort, setSort] = useState<SortKey>('createdAt,desc')
  const { data, error } = useAdminUsers({
    page,
    size: 20,
    query,
    role: role || undefined,
    sort: sort in SORTS ? sort : undefined,
  })

  const open = (u: AdminUser) => navigate(`/admin/users/${u.id}`)
  const filter =
    <V,>(set: (v: V) => void) =>
    (v: V) => {
      set(v)
      setPage(0)
    }

  return (
    <>
      <PageHeader title="Foydalanuvchilar" />
      <div className="stack-sm">
        <UsersToolbar
          onQuery={filter(setQuery)}
          role={role}
          onRole={filter(setRole)}
          sort={sort}
          onSort={filter(setSort)}
        />
        {error && <EmptyState title={errorMessage(error)} />}
        {!data && !error && <Skeleton height={240} />}
        {data && data.content.length === 0 && <EmptyState title="Hech kim topilmadi." />}
        {data && data.content.length > 0 && (
          <>
            <div className={s.list}>
              <div className="stack-xs">
                {data.content.map((u) => (
                  <ListRow
                    key={u.id}
                    title={userName(u)}
                    subtitle={userContact(u)}
                    trailing={ROLE_LABEL[u.role]}
                    onClick={() => open(u)}
                  />
                ))}
              </div>
            </div>
            <UsersTable users={data.content} onOpen={open} />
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
                {page + 1} / {Math.max(data.totalPages, 1)} · {data.totalElements} ta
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
          </>
        )}
      </div>
    </>
  )
}
