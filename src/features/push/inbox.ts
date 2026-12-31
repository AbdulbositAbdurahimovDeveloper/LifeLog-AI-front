// Created by: Abdulbosit
import { useSyncExternalStore } from 'react'

export type PushMessage = { id: number; title: string; body?: string; at: Date }
type Inbox = { messages: PushMessage[]; unread: number }

const EMPTY: Inbox = { messages: [], unread: 0 }

let inbox = EMPTY
let nextId = 1
const listeners = new Set<() => void>()

function set(next: Inbox) {
  inbox = next
  listeners.forEach((l) => l())
}

/** Sayt ochiq turganda kelgan xabarlar: faqat xotirada, sahifa yangilansa tozalanadi. */
export const pushInbox = {
  add: (title: string, body?: string) =>
    set({
      messages: [{ id: nextId++, title, body, at: new Date() }, ...inbox.messages],
      unread: inbox.unread + 1,
    }),
  markRead: () => set({ ...inbox, unread: 0 }),
  clear: () => set(EMPTY),
}

export const usePushInbox = (): Inbox =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => inbox,
  )
