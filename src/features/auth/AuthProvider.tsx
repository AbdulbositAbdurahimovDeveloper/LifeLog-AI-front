// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { pushInbox } from '@/features/push/inbox'
import { detachPush } from '@/features/push/messaging'
import { isSessionRejected } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { tokenStore } from '@/shared/api/tokenStore'
import type { TokenDTO } from '@/shared/api/types'
import { authApi, type Me } from './api'
import { AuthContext, type AuthValue } from './authContext'
import { clearPendingVerifications } from './pendingVerification'
import { clearTelegramCode } from './telegramCode'
import { miniAppInitData } from './telegramWebApp'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [me, setMe] = useState<Me | null>(null)
  const [autoLoginError, setAutoLoginError] = useState<string | null>(null)
  const [status, setStatus] = useState<AuthValue['status']>(
    tokenStore.getRefresh() || miniAppInitData() ? 'loading' : 'guest',
  )

  const reset = useCallback(() => {
    tokenStore.clear()
    queryClient.clear()
    pushInbox.clear()
    setMe(null)
    setStatus('guest')
  }, [queryClient])

  const reloadMe = useCallback(async () => {
    setMe(await authApi.me())
    setStatus('authed')
  }, [])

  useEffect(() => {
    tokenStore.onSessionExpired(reset)
    // access token xotirada yo'q: birinchi so'rov 401 oladi va client o'zi refresh qiladi
    if (!tokenStore.getRefresh()) {
      // Telegram Mini App ichida: login so'ramasdan initData orqali kiramiz
      const initData = miniAppInitData()
      if (!initData) return
      void authApi
        .telegramWebApp(initData)
        .then((t) => {
          tokenStore.setTokens(t)
          return reloadMe()
        })
        .catch((e) => {
          setAutoLoginError(errorMessage(e))
          reset()
        })
      return
    }
    void (async () => {
      try {
        await reloadMe()
      } catch (e) {
        if (isSessionRejected(e)) reset()
        else setStatus('offline')
      }
    })()
  }, [reset, reloadMe])

  const enter = useCallback(
    async (t: TokenDTO) => {
      // Havola eski seans ustiga ochilishi mumkin: oldingi odamning ma'lumoti qolmasin
      queryClient.clear()
      pushInbox.clear()
      setMe(null)
      setStatus('guest')
      tokenStore.setTokens(t)
      clearPendingVerifications()
      clearTelegramCode()
      await reloadMe()
    },
    [queryClient, reloadMe],
  )

  const value = useMemo<AuthValue>(
    () => ({
      status,
      me,
      autoLoginError,
      reloadMe,
      login: async (email, password) => enter(await authApi.login(email, password)),
      verifyEmail: async (email, code) => enter(await authApi.verifyEmail(email, code)),
      verifyEmailLink: async (token) => enter(await authApi.verifyEmailLink(token)),
      resetPassword: async (email, code, newPassword) =>
        enter(await authApi.resetPassword(email, code, newPassword)),
      loginTelegram: async (data) => enter(await authApi.telegram(data)),
      verifyTelegramCode: async (requestId, code) =>
        enter(await authApi.verifyTelegramCode(requestId, code)),
      loginTelegramCode: async (code) => enter(await authApi.loginTelegramCode(code)),
      loginGoogle: async (idToken) => enter(await authApi.google(idToken)),
      logout: async () => {
        await detachPush()
        const refresh = tokenStore.getRefresh()
        if (refresh) await authApi.logout(refresh).catch(() => undefined)
        clearPendingVerifications()
        reset()
      },
    }),
    [status, me, autoLoginError, reloadMe, enter, reset],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
