// Created by: Abdulbosit
import s from './Skeleton.module.css'

export function Skeleton({ height = 64 }: { height?: number | string }) {
  return <div className={s.sk} style={{ height }} aria-hidden />
}
