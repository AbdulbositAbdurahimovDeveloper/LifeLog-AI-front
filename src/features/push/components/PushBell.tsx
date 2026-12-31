// Created by: Abdulbosit
import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth'
import { ListRow, Sheet } from '@/shared/ui'
import { pushInbox, usePushInbox } from '../inbox'
import { isPushEnabled, resendPushToken, startPush } from '../messaging'
import s from './PushBell.module.css'

const BANNER_MS = 6000

const clock = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Ochiq saytga kelgan xabar: tepada qisqa ko'rinadi va 🔔 da qoladi. Xabar kelmaguncha 🔔 ham ko'rinmaydi. */
export function PushBell() {
  const { me } = useAuth()
  const { messages, unread } = usePushInbox()
  const [open, setOpen] = useState(false)
  const [hiddenId, setHiddenId] = useState(0)
  const tokenRequired = me?.pushTokenRequired === true
  const latest = messages[0]
  const latestId = latest?.id ?? 0

  useEffect(() => {
    if (!isPushEnabled()) return
    // Jimgina: muvaffaqiyatsiz bo'lsa keyingi ochilishda yana urinamiz
    void (tokenRequired ? resendPushToken() : startPush()).catch(() => undefined)
  }, [tokenRequired])

  useEffect(() => {
    if (!latestId) return
    const timer = window.setTimeout(() => setHiddenId(latestId), BANNER_MS)
    return () => clearTimeout(timer)
  }, [latestId])

  if (!latest) return null

  const show = () => {
    setHiddenId(latestId)
    pushInbox.markRead()
    setOpen(true)
  }

  return (
    <>
      <button
        type="button"
        className={s.bell}
        onClick={show}
        aria-label={unread ? `Xabarlar: ${unread} ta yangi` : 'Xabarlar'}
      >
        <Bell size={20} aria-hidden />
        {unread > 0 && <span className={`${s.count} t-footnote num`}>{unread}</span>}
      </button>
      {!open && latestId > hiddenId && (
        <button type="button" role="status" className={s.banner} onClick={show}>
          <span className="t-headline">{latest.title}</span>
          {latest.body && <span className="t-subhead">{latest.body}</span>}
        </button>
      )}
      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          pushInbox.markRead()
        }}
        title="Xabarlar"
      >
        <div className="stack-sm">
          {messages.map((m) => (
            <ListRow
              key={m.id}
              // ListRow kichik yozuvni tepada chizadi: sarlavha tepada, xabar matni pastda
              title={m.body ?? m.title}
              subtitle={m.body && m.title}
              trailing={<span className="t-caption muted num">{clock(m.at)}</span>}
            />
          ))}
        </div>
      </Sheet>
    </>
  )
}
