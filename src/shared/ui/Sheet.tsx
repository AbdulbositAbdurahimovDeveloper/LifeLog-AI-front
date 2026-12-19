// Created by: Abdulbosit
import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useRef, type ReactNode } from 'react'
import s from './Sheet.module.css'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}

/** iOS klaviaturasi chiqqanda oyna uning ustida qolishi uchun pastki bo'shliqni o'lchaydi. */
function useKeyboardOffset(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const vv = window.visualViewport
    if (!open || !vv) return
    const update = () => {
      const gap = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      ref.current?.style.setProperty('--kb', `${gap}px`)
    }
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [open])
  return ref
}

export function Sheet({ open, onOpenChange, title, children }: Props) {
  const ref = useKeyboardOffset(open)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content ref={ref} className={s.content} aria-describedby={undefined}>
          <div className={s.grabber} aria-hidden />
          <Dialog.Title className={`${s.title} t-tagline`}>{title}</Dialog.Title>
          <div className={s.body}>{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
