// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, Card, Input, Skeleton } from '@/shared/ui'
import { useFreePool, useSetFreePool } from '../hooks'

export function FreePoolForm() {
  const { data } = useFreePool()
  const set = useSetFreePool()
  const [text, setText] = useState<string | null>(null)
  if (!data) return <Skeleton height={120} />
  const value = text ?? String(data.tokens)
  const n = Number(value)
  const valid = Number.isInteger(n) && n >= 0 && n <= 9_999_999_999

  return (
    <Card className="stack-xs">
      <h2 className="t-tagline">Bepul umumiy chegara</h2>
      <p className="muted num">Bugun ishlatildi: {data.usedToday} token</p>
      <Input
        label="Kunlik token chegarasi"
        inputMode="numeric"
        value={value}
        onChange={(e) => setText(e.target.value)}
        error={valid ? undefined : '0 dan 9 999 999 999 gacha butun son'}
      />
      {set.error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(set.error)}
        </p>
      )}
      <Button
        disabled={!valid}
        loading={set.isPending}
        onClick={() => set.mutate(n, { onSuccess: () => setText(null) })}
      >
        Saqlash
      </Button>
    </Card>
  )
}
