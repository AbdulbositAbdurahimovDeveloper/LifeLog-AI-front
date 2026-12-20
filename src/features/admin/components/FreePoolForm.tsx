// Created by: Abdulbosit
import { useState } from 'react'
import { SectionCard } from '@/features/profile/components/SectionCard'
import { errorMessage } from '@/shared/api/errors'
import { groupDigits } from '@/shared/lib/format'
import { Button, Input, Skeleton } from '@/shared/ui'
import { useFreePool, useSetFreePool } from '../hooks'

const MAX = 9_999_999_999

/** Bepul umumiy chegara: odatda faqat o'qiladi, "O'zgartirish" bosilganda tahrirlanadi. */
export function FreePoolForm() {
  const { data } = useFreePool()
  const set = useSetFreePool()
  const [text, setText] = useState<string | null>(null)
  if (!data) return <Skeleton height={120} />

  const editing = text !== null
  const n = Number((text ?? '').replace(/\D/g, ''))
  const valid = (text ?? '') !== '' && Number.isInteger(n) && n >= 0 && n <= MAX
  const used = Math.min(data.usedToday, data.tokens)
  const pct = data.tokens > 0 ? Math.round((used / data.tokens) * 100) : 0

  return (
    <SectionCard
      title="Bepul umumiy chegara"
      editing={editing}
      onEdit={() => {
        set.reset()
        setText(groupDigits(String(data.tokens)))
      }}
    >
      {!editing ? (
        <div className="stack-xs">
          <p className="t-headline num">{groupDigits(String(data.tokens))} token / kun</p>
          <p className="muted num">
            Bugun ishlatildi: {groupDigits(String(data.usedToday))} token ({pct}%)
          </p>
        </div>
      ) : (
        <div className="stack-xs">
          <Input
            label="Kunlik token chegarasi"
            inputMode="numeric"
            autoFocus
            value={text}
            onChange={(e) => setText(groupDigits(e.target.value).slice(0, 14))}
            error={valid ? undefined : '0 dan 9 999 999 999 gacha butun son'}
          />
          {set.error && (
            <p role="alert" className="t-caption error-text">
              {errorMessage(set.error)}
            </p>
          )}
          <div className="cluster">
            <Button
              disabled={!valid}
              loading={set.isPending}
              onClick={() => set.mutate(n, { onSuccess: () => setText(null) })}
            >
              Saqlash
            </Button>
            <Button variant="text" onClick={() => setText(null)}>
              Bekor qilish
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  )
}
