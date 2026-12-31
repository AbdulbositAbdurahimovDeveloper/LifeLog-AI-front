// Created by: Abdulbosit

export function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className={`t-footnote num ${value.length > max ? 'error-text' : 'muted'}`}>
      {value.length}/{max}
    </span>
  )
}
