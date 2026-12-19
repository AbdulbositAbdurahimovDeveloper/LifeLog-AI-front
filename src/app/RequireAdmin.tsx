// Created by: Abdulbosit
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth'

export function RequireAdmin() {
  const { me } = useAuth()
  return me?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/bugun" replace />
}
