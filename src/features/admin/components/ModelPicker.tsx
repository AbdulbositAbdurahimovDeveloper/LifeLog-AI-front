// Created by: Abdulbosit
import { useEffect, useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Button, Chip, Input, ListRow, Skeleton } from '@/shared/ui'
import type { Provider } from '../api'
import { useModels, useSetCandidate } from '../hooks'

const PROVIDERS: Provider[] = ['OPENAI', 'OPENROUTER', 'ANTHROPIC', 'GEMINI']

export function ModelPicker({ onPicked }: { onPicked?: () => void }) {
  const [provider, setProvider] = useState<Provider>('OPENAI')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('') // so'rovga faqat yozish to'xtagach ketadi
  const [page, setPage] = useState(0)
  const { data, error, isFetching } = useModels(provider, search, page)
  const pick = useSetCandidate()

  useEffect(() => {
    const t = setTimeout(() => setSearch(query.trim()), 500)
    return () => clearTimeout(t)
  }, [query])

  return (
    <div className="stack-sm">
      <div className="cluster">
        {PROVIDERS.map((p) => (
          <Chip
            key={p}
            selected={provider === p}
            onClick={() => {
              setProvider(p)
              setPage(0)
            }}
          >
            {p}
          </Chip>
        ))}
      </div>
      <Input
        label="Model qidirish"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setPage(0)
        }}
      />
      {error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(error)}
        </p>
      )}
      {!data && isFetching && <Skeleton height={120} />}
      <div className="stack-xs">
        {data?.models.map((m) => (
          <ListRow
            key={m}
            title={m}
            onClick={() => pick.mutate({ provider, model: m }, { onSuccess: onPicked })}
          />
        ))}
      </div>
      {pick.error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(pick.error)}
        </p>
      )}
      {data && data.totalPages > 1 && (
        <div className="cluster">
          <Button
            size="sm"
            variant="secondary"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Oldingi
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Keyingi
          </Button>
        </div>
      )}
    </div>
  )
}
