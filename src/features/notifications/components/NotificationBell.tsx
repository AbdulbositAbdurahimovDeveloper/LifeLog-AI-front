// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePushSync } from '@/features/push/hooks'
import { onPushEvent, type PushEvent } from '@/features/push/messaging'
import { NOTIFICATIONS_KEY, useUnreadCount } from '../hooks'
import s from './NotificationBell.module.css'

const BANNER_MS = 6000

/** 🔔 va o'qilmaganlar soni; sayt ochiq turganda kelgan xabar tepada qisqa ko'rinadi. */
export function NotificationBell() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { data: count = 0 } = useUnreadCount()
  const [banner, setBanner] = useState<Extract<PushEvent, { kind: 'message' }> | null>(null)
  usePushSync()

  useEffect(
    () =>
      onPushEvent((e) => {
        void qc.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
        if (e.kind === 'click') void navigate(e.path)
        else setBanner(e)
      }),
    [qc, navigate],
  )

  useEffect(() => {
    if (!banner) return
    const timer = window.setTimeout(() => setBanner(null), BANNER_MS)
    return () => clearTimeout(timer)
  }, [banner])

  return (
    <>
      <Link
        to="/notifications"
        className={s.bell}
        aria-label={count > 0 ? `Bildirishnomalar, ${count} ta yangi` : 'Bildirishnomalar'}
      >
        <Bell size={20} aria-hidden />
        {count > 0 && (
          <span className={`${s.count} t-footnote num`}>{count > 99 ? '99+' : count}</span>
        )}
      </Link>
      {banner && (
        <button
          type="button"
          className={s.banner}
          onClick={() => {
            setBanner(null)
            void navigate(banner.path ?? '/notifications')
          }}
        >
          <span role="status" className={s.text}>
            <span className="t-headline">{banner.title}</span>
            {banner.body && <span className={`${s.body} t-subhead`}>{banner.body}</span>}
          </span>
        </button>
      )}
    </>
  )
}
