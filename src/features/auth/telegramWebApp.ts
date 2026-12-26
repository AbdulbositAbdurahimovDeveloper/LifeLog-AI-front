// Created by: Abdulbosit
type WebApp = {
  initData: string
  ready: () => void
  expand: () => void
  openLink: (url: string) => void
}

const webApp = (): WebApp | undefined =>
  (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp

/** Telegram Mini App ichida ochilgan bo'lsa imzolangan initData, aks holda bo'sh qator. */
export const miniAppInitData = (): string => webApp()?.initData ?? ''

export const isMiniApp = (): boolean => miniAppInitData() !== ''

export const openExternal = (url: string): void => webApp()?.openLink(url)

/** Telegram'ga ilova tayyorligini aytadi va to'liq balandlikka yoyadi. */
export function initMiniApp(): void {
  const app = webApp()
  if (!app || !app.initData) return
  app.ready()
  app.expand()
}
