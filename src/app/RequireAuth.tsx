// Created by: Abdulbosit
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { Button, EmptyState, Skeleton } from '@/shared/ui'
import s from './RequireAuth.module.css'

export function RequireAuth() {
  const { status } = useAuth()
  if (status === 'loading') {
    return (
      <div className={s.wait}>
        <Skeleton height={180} />
      </div>
    )
  }
  if (status === 'offline') {
    return (
      <div className={s.wait}>
        <EmptyState
          title="Serverga ulanib bo'lmadi. Birozdan keyin qayta urinib ko'ring."
          action={<Button onClick={() => location.reload()}>Qayta urinish</Button>}
        />
      </div>
    )
  }
  return status === 'guest' ? <Navigate to="/login" replace /> : <Outlet />
}
