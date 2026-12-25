// Created by: Abdulbosit
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import type { ReactNode } from 'react'

/** Kirgan odam tanishtiruvchi sahifa va kirish sahifasiga kirsa ilovaga o'tkaziladi. */
export function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  return status === 'authed' || status === 'offline' ? <Navigate to="/today" replace /> : children
}
