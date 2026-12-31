// Created by: Abdulbosit
import { AlarmClock, Bell, ChevronRight, Megaphone, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDateTime } from '@/shared/lib/format'
import { internalPath } from '@/shared/lib/link'
import type { Notice } from '../api'
import s from './NotificationRow.module.css'

const ICONS: Record<string, LucideIcon> = { DAILY_REMINDER: AlarmClock, ANNOUNCEMENT: Megaphone }

export function NotificationRow({ notice }: { notice: Notice }) {
  const Icon = ICONS[notice.type] ?? Bell
  const path = internalPath(notice.link)
  const cls = `glass ${s.row} ${notice.read ? '' : s.unread}`
  const body = (
    <>
      <span className={s.icon}>
        <Icon size={20} aria-hidden />
      </span>
      <span className={s.text}>
        <span className="t-headline">
          {notice.title}
          {!notice.read && <span className={s.dot} role="img" aria-label="yangi" />}
        </span>
        <span className={`${s.body} t-subhead`}>{notice.body}</span>
        <span className="t-footnote muted num">{formatDateTime(notice.createdAt)}</span>
      </span>
      {path && <ChevronRight size={18} aria-hidden className="muted" />}
    </>
  )
  return path ? (
    <Link to={path} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
