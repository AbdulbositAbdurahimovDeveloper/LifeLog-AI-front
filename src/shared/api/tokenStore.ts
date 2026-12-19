// Created by: Abdulbosit
import type { TokenDTO } from './types'

const REFRESH_KEY = 'll.refresh'

let access: string | null = null
let expiredHandler: (() => void) | null = null

export const tokenStore = {
  getAccess: (): string | null => access,
  getRefresh: (): string | null => localStorage.getItem(REFRESH_KEY),
  setTokens(t: TokenDTO): void {
    access = t.accessToken
    localStorage.setItem(REFRESH_KEY, t.refreshToken)
  },
  clear(): void {
    access = null
    localStorage.removeItem(REFRESH_KEY)
  },
  onSessionExpired(cb: () => void): void {
    expiredHandler = cb
  },
  notifyExpired(): void {
    expiredHandler?.()
  },
}
