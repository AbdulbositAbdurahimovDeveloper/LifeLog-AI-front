// Created by: Abdulbosit
import { useEffect, useRef } from 'react'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const SRC = 'https://accounts.google.com/gsi/client'

type Google = {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void
      renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
    }
  }
}

let loader: Promise<Google> | null = null

function loadGis(): Promise<Google> {
  loader ??= new Promise((resolve, reject) => {
    const done = () => resolve((window as unknown as { google: Google }).google)
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`)
    if (existing) {
      existing.addEventListener('load', done)
      return
    }
    const s = document.createElement('script')
    s.src = SRC
    s.async = true
    s.onload = done
    s.onerror = () => {
      loader = null
      reject(new Error('GIS yuklanmadi'))
    }
    document.head.append(s)
  })
  return loader
}

type Props = {
  onCredential: (idToken: string) => void
  text?: 'signin_with' | 'continue_with'
  /** 'icon': faqat yumaloq Google belgisi */
  variant?: 'wide' | 'icon'
}

/** Google Identity Services tugmasi. VITE_GOOGLE_CLIENT_ID bo'sh bo'lsa hech narsa ko'rsatilmaydi. */
export function GoogleButton({ onCredential, text = 'continue_with', variant = 'wide' }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const cb = useRef(onCredential)

  useEffect(() => {
    cb.current = onCredential
  }, [onCredential])

  useEffect(() => {
    const host = box.current
    if (!CLIENT_ID || !host) return
    let cancelled = false
    loadGis()
      .then((g) => {
        if (cancelled) return
        g.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (r) => cb.current(r.credential),
        })
        g.accounts.id.renderButton(
          host,
          variant === 'icon'
            ? { type: 'icon', theme: 'outline', size: 'large', shape: 'circle' }
            : {
                type: 'standard',
                theme: 'outline',
                size: 'large',
                shape: 'pill',
                text,
                width: Math.min(host.clientWidth || 320, 400),
              },
        )
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      host.replaceChildren()
    }
  }, [text, variant])

  // color-scheme: light — aks holda qorong'i rejimda Google iframe'i oq kvadrat fon bilan chiqadi
  return CLIENT_ID ? (
    <div ref={box} className="center-row" style={{ colorScheme: 'light' }} />
  ) : null
}
