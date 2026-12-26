// Created by: Abdulbosit
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi, useAuth, type TelegramAuthData } from '@/features/auth'
import { profileApi, type ProfilePatch } from './api'

export const useProfile = () => useQuery({ queryKey: ['profile'], queryFn: profileApi.get })

export const useLimits = () => useQuery({ queryKey: ['limits'], queryFn: profileApi.limits })

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ProfilePatch) => profileApi.patch(body),
    onSuccess: (profile) => {
      qc.setQueryData(['profile'], profile)
      void qc.invalidateQueries({ queryKey: ['days'] })
      void qc.invalidateQueries({ queryKey: ['weight'] })
    },
  })
}

export function useSetCredentials() {
  const { reloadMe } = useAuth()
  return useMutation({
    mutationFn: (v: { email: string; password: string }) =>
      profileApi.setCredentials(v.email, v.password),
    onSuccess: (r) => (r.verificationRequired ? undefined : reloadMe()),
  })
}

export function useVerifyCredentials() {
  const { reloadMe } = useAuth()
  return useMutation({
    mutationFn: (code: string) => profileApi.verifyCredentials(code),
    onSuccess: reloadMe,
  })
}

export function useChangePassword() {
  const { logout } = useAuth()
  return useMutation({
    mutationFn: (v: { currentPassword: string; newPassword: string }) =>
      profileApi.changePassword(v.currentPassword, v.newPassword),
    onSuccess: logout, // backend hamma seansni bekor qiladi
  })
}

export function useLinkGoogle() {
  const { reloadMe } = useAuth()
  return useMutation({
    mutationFn: (idToken: string) => authApi.linkGoogle(idToken),
    onSuccess: reloadMe,
  })
}

export function useLinkTelegram() {
  const { reloadMe } = useAuth()
  return useMutation({
    mutationFn: (data: TelegramAuthData) => authApi.linkTelegram(data),
    onSuccess: reloadMe,
  })
}
