// Created by: Abdulbosit
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { tokenStore } from '@/shared/api/tokenStore'
import type { TokenDTO } from '@/shared/api/types'
import { authApi, type Me } from './api'
import { miniAppInitData } from './telegramWebApp'
import { AuthContext, type AuthValue } from './authContext'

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
      } catch {
        reset()
      }
    })()
  }, [reset, reloadMe])

  const enter = useCallback(
    async (t: TokenDTO) => {
      tokenStore.setTokens(t)
      await reloadMe()
    },
    [reloadMe],
  )

  const value = useMemo<AuthValue>(
    () => ({
      status,
      me,
      autoLoginError,
      reloadMe,
      login: async (email, password) => enter(await authApi.login(email, password)),
      register: async (email, password, firstName) =>
        enter(await authApi.register(email, password, firstName)),
      loginTelegram: async (data) => enter(await authApi.telegram(data)),
      loginGoogle: async (idToken) => enter(await authApi.google(idToken)),
      logout: async () => {
        const refresh = tokenStore.getRefresh()
        if (refresh) await authApi.logout(refresh).catch(() => undefined)
        reset()
      },
    }),
    [status, me, autoLoginError, reloadMe, enter, reset],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
