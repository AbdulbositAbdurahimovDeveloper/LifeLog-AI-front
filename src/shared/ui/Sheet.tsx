// Created by: Abdulbosit
import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useRef, type FocusEvent, type ReactNode } from 'react'
import s from './Sheet.module.css'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}

/**
 * Oynani ko'rinib turgan qism (visualViewport) ichiga joylaydi: klaviatura chiqsa, uning ustida qoladi.
 * Faqat `offsetTop` va `height` ishlatiladi: Telegram Mini App WebView'i o'zi kichrayganda ham
 * klaviatura balandligi ikki marta ayirilmaydi.
 */
function useVisualViewport(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const vv = window.visualViewport
    if (!open || !vv) return
    const update = () => {
      const el = ref.current
      if (!el) return
      el.style.setProperty('--vv-top', `${vv.offsetTop}px`)
      el.style.setProperty('--vv-h', `${vv.height}px`)
    }
    update()
    // Portal birinchi kadrda hali chizilmagan bo'lishi mumkin
    const raf = requestAnimationFrame(update)
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      cancelAnimationFrame(raf)
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [open])
  return ref
}

/** Klaviatura ochilib bo'lgach, fokusdagi maydonni ko'rinadigan joyga suradi. */
function keepFocusedVisible(e: FocusEvent<HTMLDivElement>) {
  const target = e.target
  if (!(target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement)) return
  window.setTimeout(() => target.scrollIntoView({ block: 'nearest' }), 300)
}

export function Sheet({ open, onOpenChange, title, children }: Props) {
  const ref = useVisualViewport(open)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <div ref={ref} className={s.frame}>
          <Dialog.Content
            className={s.content}
            aria-describedby={undefined}
            // Ochilganda maydonga fokus bermaymiz: iOS klaviaturani o'zi chiqarmasin
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              ;(e.currentTarget as HTMLElement | null)?.focus({ preventScroll: true })
            }}
            onFocus={keepFocusedVisible}
          >
            <div className={s.grabber} aria-hidden />
            <Dialog.Title className={`${s.title} t-tagline`}>{title}</Dialog.Title>
            <div className={s.body}>{children}</div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
