// Created by: Abdulbosit
import { useEffect, useState } from 'react'
import type { Role } from '@/shared/api/types'
import { Chip, Input } from '@/shared/ui'
import { ROLE_LABEL } from '../labels'
import { SORTS, type RoleFilter, type SortKey } from '../usersFilters'
import s from './UsersToolbar.module.css'

type Props = {
  onQuery: (q: string) => void
  role: RoleFilter
  onRole: (r: RoleFilter) => void
  sort: SortKey
  onSort: (s: SortKey) => void
}

/** Qidiruv (kechiktirib yuboriladi), rol filtri va saralash. */
export function UsersToolbar({ onQuery, role, onRole, sort, onSort }: Props) {
  const [text, setText] = useState('')
  useEffect(() => {
    const t = setTimeout(() => onQuery(text), 300)
    return () => clearTimeout(t)
  }, [text, onQuery])

  const roles: [RoleFilter, string][] = [
    ['', 'Hammasi'],
    ...(Object.keys(ROLE_LABEL) as Role[]).map((r): [RoleFilter, string] => [r, ROLE_LABEL[r]]),
  ]

  return (
    <div className="stack-xs">
      <Input
        label="Qidirish (ism, email, username, Telegram id)"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={s.row}>
        <div className="cluster" role="group" aria-label="Rol bo'yicha">
          {roles.map(([value, label]) => (
            <Chip key={value || 'all'} selected={role === value} onClick={() => onRole(value)}>
              {label}
            </Chip>
          ))}
        </div>
        <div className="cluster" role="group" aria-label="Saralash">
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <Chip key={k} selected={sort === k} onClick={() => onSort(k)}>
              {SORTS[k]}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  )
}
