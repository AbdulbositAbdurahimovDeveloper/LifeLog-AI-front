// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useSetPrices } from '../hooks'

const valid = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1000

/** Faqat raqam va bitta ajratgich; "," yoki "." bilan boshlansa "0," qo'yiladi; kasr ≤ 4 xona. */
function cleanPrice(raw: string): string {
  let t = raw.replace(/[^\d.,]/g, '').replace(/\./g, ',')
  const first = t.indexOf(',')
  if (first !== -1) t = t.slice(0, first + 1) + t.slice(first + 1).replace(/,/g, '')
  if (t.startsWith(',')) t = '0' + t
  if (!t.includes(',')) return t.replace(/^0+(?=\d)/, '')
  const [whole = '', frac = ''] = t.split(',')
  return `${whole.replace(/^0+(?=\d)/, '')},${frac.slice(0, 4)}`
}

export function PriceForm({ disabled }: { disabled: boolean }) {
  const set = useSetPrices()
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const a = Number(input.replace(',', '.'))
  const b = Number(output.replace(',', '.'))
  const ok = input !== '' && output !== '' && valid(a) && valid(b)
  const range = (text: string, n: number) =>
    text !== '' && !valid(n) ? "0 dan 1000 gacha bo'lsin" : undefined

  return (
    <div className="stack-xs">
      <Input
        label="Kirish narxi (USD / 1M token)"
        inputMode="decimal"
        value={input}
        placeholder="0,00"
        error={range(input, a)}
        onChange={(e) => setInput(cleanPrice(e.target.value))}
      />
      <Input
        label="Chiqish narxi (USD / 1M token)"
        inputMode="decimal"
        value={output}
        placeholder="0,00"
        error={range(output, b)}
        onChange={(e) => setOutput(cleanPrice(e.target.value))}
      />
      {disabled && (
        <p className="t-caption muted">
          Narxni saqlash uchun avval 1-qadamda nomzod model tanlang va sinovdan o'tkazing.
        </p>
      )}
      {set.error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(set.error)}
        </p>
      )}
      <Button
        variant="secondary"
        disabled={disabled || !ok}
        loading={set.isPending}
        onClick={() => set.mutate({ input: a, output: b })}
      >
        Narxni saqlash
      </Button>
    </div>
  )
}
