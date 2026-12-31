// Created by: Abdulbosit
import {
  BarChart3,
  CalendarDays,
  CircleUser,
  Gauge,
  Megaphone,
  Plus,
  Scale,
  ScrollText,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { NavLink, useMatch, useNavigate } from 'react-router-dom'
import { PANEL_HOME, setPanel, usePanel } from '@/shared/lib/panel'
import s from './TabBar.module.css'

/** `short`: telefondagi tor katakka sig'adigan nom */
type Tab = { to: string; label: string; short?: string; Icon: LucideIcon }

const DOUBLE_TAP_MS = 400

const PROFILE: Tab = { to: '/profile', label: 'Profil', Icon: CircleUser }

// Profil har ikkala panelda eng o'ngda; "+" faqat foydalanuvchi panelida, o'rtada
const USER_LEFT: Tab[] = [
  { to: '/today', label: 'Bugun', Icon: Gauge },
  { to: '/history', label: 'Tarix', Icon: CalendarDays },
]
const USER_RIGHT: Tab[] = [{ to: '/weight', label: 'Vazn', Icon: Scale }, PROFILE]
const ADMIN: Tab[] = [
  { to: '/admin/users', label: 'Foydalanuvchilar', short: 'Odamlar', Icon: Users },
  { to: '/admin/stats', label: 'Statistika', Icon: BarChart3 },
  { to: '/admin/ai', label: 'AI model', Icon: Sparkles },
  { to: '/admin/notifications', label: "E'lon", Icon: Megaphone },
  { to: '/admin/journal', label: 'Jurnal', Icon: ScrollText },
  PROFILE,
]

type Props = { isAdmin: boolean; onAdd: () => void; addOpen?: boolean; onDismiss?: () => void }

export function TabBar({ isAdmin, onAdd, addOpen, onDismiss }: Props) {
  const inAdmin = useMatch('/admin/*') !== null
  const onProfile = useMatch('/profile/*') !== null
  const stored = usePanel()
  const navigate = useNavigate()
  const lastProfileTap = useRef(0)
  // Profil ikkala panelga tegishli: u yerda oxirgi tanlangan panel; boshqa sahifalar panelni o'zi belgilaydi
  const panel = !isAdmin ? 'user' : inAdmin ? 'admin' : onProfile ? stored : 'user'

  useEffect(() => {
    if (!onProfile) setPanel(panel)
  }, [onProfile, panel])

  // Admin Profil tugmasini ikki marta bossa panel almashadi (sichqoncha ham, barmoq ham)
  const onProfileTap = (e: MouseEvent) => {
    if (!isAdmin) return
    const now = Date.now()
    const isDouble = now - lastProfileTap.current < DOUBLE_TAP_MS
    lastProfileTap.current = isDouble ? 0 : now
    if (!isDouble) return
    e.preventDefault()
    const next = panel === 'admin' ? 'user' : 'admin'
    setPanel(next)
    navigate(PANEL_HOME[next])
  }

  const link = ({ to, label, short, Icon }: Tab) => (
    <NavLink
      key={to}
      to={to}
      className={({ isActive }) => `${s.tab} ${isActive ? s.on : ''}`}
      onClick={to === PROFILE.to ? onProfileTap : undefined}
    >
      <Icon size={22} aria-hidden />
      <span className={`${s.label} ${short ? s.full : ''}`}>{label}</span>
      {short && <span className={`${s.label} ${s.short}`}>{short}</span>}
    </NavLink>
  )

  return (
    <nav
      className={`${s.bar} ${panel === 'admin' ? s.adminBar : ''} ${addOpen ? s.locked : ''}`}
      // Yelpig'ich ochiq: boshqa tugmalar bosilmaydi, ularga tegilsa yelpig'ich yopiladi
      onClick={(e) => {
        if (addOpen && !(e.target as Element).closest(`.${s.add}`)) onDismiss?.()
      }}
      aria-label={panel === 'admin' ? 'Admin menyusi' : 'Asosiy menyu'}
    >
      {panel === 'admin' ? (
        ADMIN.map(link)
      ) : (
        <>
          {USER_LEFT.map(link)}
          <button
            type="button"
            className={`${s.add} ${addOpen ? s.addOpen : ''}`}
            onClick={onAdd}
            aria-label={addOpen ? 'Yopish' : "Ovqat qo'shish"}
            aria-expanded={addOpen}
          >
            <Plus size={28} strokeWidth={2.5} aria-hidden />
          </button>
          {USER_RIGHT.map(link)}
        </>
      )}
    </nav>
  )
}
