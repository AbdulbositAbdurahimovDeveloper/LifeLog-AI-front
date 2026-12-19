// Created by: Abdulbosit
import type { ButtonHTMLAttributes } from 'react'
import s from './Chip.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }

export function Chip({ selected = false, className, ...rest }: Props) {
  const cls = [s.chip, selected && s.selected, className].filter(Boolean).join(' ')
  return <button type="button" className={cls} aria-pressed={selected} {...rest} />
}
