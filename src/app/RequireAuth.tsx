// Created by: Abdulbosit
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { Skeleton } from '@/shared/ui'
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
  return status === 'guest' ? <Navigate to="/kirish" replace /> : <Outlet />
}
