// Created by: Abdulbosit
import { useQuery } from '@tanstack/react-query'
import { isMiniApp, openExternal } from '@/features/auth/telegramWebApp'

const REPO = 'AbdulbositAbdurahimovDeveloper/LifeLog-Ai-mobile'
export const RELEASES_URL = `https://github.com/${REPO}/releases`

export const isAndroid = (): boolean => /android/i.test(navigator.userAgent)

export type Apk = { version: string; url: string; sizeMb: number }

type Release = {
  tag_name: string
  assets: { name: string; size: number; browser_download_url: string }[]
}

async function latestApk(): Promise<Apk> {
  // /latest pre-release va draft'larni bermaydi; tokensiz limit soatiga 60 so'rov (har IP uchun)
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
  if (!res.ok) throw new Error(`GitHub ${res.status}`)
  const release = (await res.json()) as Release
  const file = release.assets.find((a) => a.name.endsWith('.apk'))
  if (!file) throw new Error('APK topilmadi')
  return {
    version: release.tag_name,
    url: file.browser_download_url,
    sizeMb: Math.round(file.size / 1024 / 1024),
  }
}

export const useLatestApk = () =>
  useQuery({ queryKey: ['latest-apk'], queryFn: latestApk, staleTime: 3_600_000, retry: 1 })

/** Telegram Mini App ichida fayl yuklanmaydi: tashqi brauzerda ochamiz. */
export const openDownload = (url: string): void => {
  if (isMiniApp()) openExternal(url)
  else window.location.assign(url)
}
