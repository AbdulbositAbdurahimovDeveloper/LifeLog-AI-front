// Created by: Abdulbosit
import { useSyncExternalStore } from 'react'

/** Admin ikki panel o'rtasida almashadi: oddiy foydalanuvchi ilovasi yoki admin paneli. */
export type Panel = 'user' | 'admin'

/** Har panelning bosh sahifasi: panel almashganda shu yerga o'tiladi. */
export const PANEL_HOME: Record<Panel, string> = { user: '/bugun', admin: '/admin/odamlar' }

const KEY = 'll.panel'
const listeners = new Set<() => void>()

export const getPanel = (): Panel => (localStorage.getItem(KEY) === 'admin' ? 'admin' : 'user')

export function setPanel(panel: Panel): void {
  if (getPanel() === panel) return
  if (panel === 'admin') localStorage.setItem(KEY, 'admin')
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export function usePanel(): Panel {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getPanel,
    () => 'user',
  )
}
