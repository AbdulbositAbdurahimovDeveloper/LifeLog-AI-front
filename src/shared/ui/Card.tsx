// Created by: Abdulbosit
import type { HTMLAttributes } from 'react'
import s from './Card.module.css'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={['glass', s.card, className].filter(Boolean).join(' ')} {...rest} />
}
