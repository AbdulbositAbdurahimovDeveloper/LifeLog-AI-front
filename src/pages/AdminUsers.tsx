// Created by: Abdulbosit
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminUsers, type AdminUser } from '@/features/admin'
import { UsersToolbar } from '@/features/admin/components/UsersToolbar'
import { SORTS, type RoleFilter, type SortKey } from '@/features/admin/usersFilters'
import { UsersTable } from '@/features/admin/components/UsersTable'
import { ROLE_LABEL, userContact, userName } from '@/features/admin/labels'
import { errorMessage } from '@/shared/api/errors'
import { EmptyState, ListRow, PageHeader, Skeleton } from '@/shared/ui'
import s from './AdminUsers.module.css'

const PAGE_SIZE = 10

export function AdminUsersPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('')
  const [sort, setSort] = useState<SortKey>('createdAt,desc')
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useAdminUsers({
    size: PAGE_SIZE,
    query,
    role: role || undefined,
    sort: sort in SORTS ? sort : undefined,
  })

  const users = data?.pages.flatMap((p) => p.content) ?? []
  const total = data?.pages[0]?.totalElements ?? 0

  // Ro'yxat oxiri ko'rinishga kelganda keyingi sahifa olinadi
  const sentinel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasNextPage) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !isFetchingNextPage) void fetchNextPage()
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, users.length])

  const open = (u: AdminUser) => navigate(`/admin/users/${u.id}`)

  return (
    <>
      <div className={s.title}>
        <PageHeader title="Foydalanuvchilar" />
      </div>
      <div className="stack-sm">
        <UsersToolbar
          onQuery={setQuery}
          role={role}
          onRole={setRole}
          sort={sort}
          onSort={setSort}
        />
        {error && <EmptyState title={errorMessage(error)} />}
        {!data && !error && <Skeleton height={240} />}
        {data && users.length === 0 && <EmptyState title="Hech kim topilmadi." />}
        {users.length > 0 && (
          <>
            <p className="t-caption muted num">Jami: {total} ta</p>
            <div className={s.list}>
              <div className="stack-xs">
                {users.map((u) => (
                  <ListRow
                    key={u.id}
                    title={userName(u)}
                    subtitle={userContact(u)}
                    trailing={u.role === 'USER' ? undefined : ROLE_LABEL[u.role]}
                    onClick={() => open(u)}
                  />
                ))}
              </div>
            </div>
            <UsersTable users={users} onOpen={open} />
            <div ref={sentinel} className={s.more} aria-live="polite">
              {isFetchingNextPage && <span className="t-caption muted">Yuklanmoqda…</span>}
              {!hasNextPage && users.length > PAGE_SIZE && (
                <span className="t-caption muted">Hammasi ko'rsatildi</span>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
