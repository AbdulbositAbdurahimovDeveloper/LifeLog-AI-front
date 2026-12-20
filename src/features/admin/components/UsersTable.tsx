// Created by: Abdulbosit
import type { AdminUser } from '../api'
import { ROLE_LABEL, userContact, userName } from '../labels'
import s from './UsersTable.module.css'

type Props = { users: AdminUser[]; onOpen: (u: AdminUser) => void }

/** Faqat ≥ 900px da ko'rinadi (CSS); telefonda ro'yxat qatorlari ishlatiladi. */
export function UsersTable({ users, onOpen }: Props) {
  return (
    <table className={s.table}>
      <thead>
        <tr>
          <th>Ism</th>
          <th>Aloqa</th>
          <th>Rol</th>
          <th>Tarif</th>
          <th>Bugun</th>
          <th>AI limiti</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr
            key={u.id}
            tabIndex={0}
            onClick={() => onOpen(u)}
            onKeyDown={(e) => e.key === 'Enter' && onOpen(u)}
          >
            <td>{userName(u)}</td>
            <td className="muted">{userContact(u)}</td>
            <td className={u.blocked ? 'error-text' : undefined}>{ROLE_LABEL[u.role]}</td>
            <td>{u.plan}</td>
            <td className="num">{u.usedToday ?? '—'}</td>
            <td className="num">{u.dailyAiLimit ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
