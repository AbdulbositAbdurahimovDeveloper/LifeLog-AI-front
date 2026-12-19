// Created by: Abdulbosit
import { useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import { useSetPrices } from '../hooks'

const valid = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1000

export function PriceForm({ disabled }: { disabled: boolean }) {
  const set = useSetPrices()
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const a = Number(input.replace(',', '.'))
  const b = Number(output.replace(',', '.'))
  const ok = input !== '' && output !== '' && valid(a) && valid(b)

  return (
    <div className="stack-xs">
      <Input
        label="Kirish narxi (USD / 1M token)"
        inputMode="decimal"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <Input
        label="Chiqish narxi (USD / 1M token)"
        inputMode="decimal"
        value={output}
        onChange={(e) => setOutput(e.target.value)}
      />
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
