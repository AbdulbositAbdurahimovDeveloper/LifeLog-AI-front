// Created by: Abdulbosit
import { useContext } from 'react'
import { AuthContext, type AuthValue } from './authContext'

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth faqat AuthProvider ichida ishlaydi')
  return ctx
}
