// Created by: Abdulbosit
import { Bell } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NotificationRow } from '@/features/notifications/components/NotificationRow'
import { useMarkAllRead, useNotifications, useUnreadCount } from '@/features/notifications/hooks'
import { errorMessage } from '@/shared/api/errors'
import { Button, EmptyState, PageHeader, Skeleton } from '@/shared/ui'
import s from './Notifications.module.css'

export function NotificationsPage() {
  const list = useNotifications()
  const { data, error, isSuccess, isFetchingNextPage, fetchNextPage, refetch } = list
  // Xatodan keyin o'zi qayta-qayta so'ramaydi: "Qayta urinish" bosiladi
  const hasNextPage = list.hasNextPage && !list.isFetchNextPageError
  const { data: unread } = useUnreadCount()
  const { mutate: markAllRead } = useMarkAllRead()

  // Yangi xabar kelib sahifalar surilsa, bitta xabar ikki sahifada takrorlanishi mumkin
  const items = [
    ...new Map(data?.pages.flatMap((p) => p.content).map((n) => [n.id, n] as const)).values(),
  ]

  // Avval ro'yxat olinadi (o'qilmaganlari belgili qoladi), keyin hammasi o'qilgan qilinadi
  useEffect(() => {
    if (isSuccess && unread) markAllRead()
  }, [isSuccess, unread, markAllRead])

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
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, items.length])

  return (
    <>
      <PageHeader title="Xabarlar" />
      {error && (
        <EmptyState
          title={errorMessage(error)}
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              Qayta urinish
            </Button>
          }
        />
      )}
      {!data && !error && <Skeleton height={240} />}
      {data && items.length === 0 && (
        <div className={s.empty}>
          <span className={s.icon}>
            <Bell size={32} aria-hidden />
          </span>
          <p className="t-headline">Hozircha xabar yo'q</p>
          <p className="muted">Kunlik eslatma va yangiliklar shu yerda sizni kutib turadi.</p>
        </div>
      )}
      {items.length > 0 && (
        <div className="stack-xs">
          {items.map((n) => (
            <NotificationRow key={n.id} notice={n} />
          ))}
          <div ref={sentinel} className={s.more} aria-live="polite">
            {isFetchingNextPage && <span className="t-caption muted">Yuklanmoqda…</span>}
          </div>
        </div>
      )}
    </>
  )
}
