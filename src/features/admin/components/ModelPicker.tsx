// Created by: Abdulbosit
import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/shared/api/errors'
import { Chip, Input, ListRow, Skeleton } from '@/shared/ui'
import type { Provider } from '../api'
import { useModels, useSetCandidate } from '../hooks'

const PROVIDERS: Provider[] = ['OPENAI', 'OPENROUTER', 'ANTHROPIC', 'GEMINI']

export function ModelPicker({ onPicked }: { onPicked?: () => void }) {
  const [provider, setProvider] = useState<Provider>('OPENAI')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('') // so'rovga faqat yozish to'xtagach ketadi
  const { data, error, isFetching, hasNextPage, isFetchingNextPage, fetchNextPage } = useModels(
    provider,
    search,
  )
  const models = data?.pages.flatMap((p) => p.models) ?? []
  const pick = useSetCandidate()

  useEffect(() => {
    const t = setTimeout(() => setSearch(query.trim()), 500)
    return () => clearTimeout(t)
  }, [query])

  // Ro'yxat oxiri ko'rinishga kelganda keyingi sahifa olinadi
  const sentinel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasNextPage) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !isFetchingNextPage) void fetchNextPage()
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, models.length])

  return (
    <div className="stack-sm">
      <div className="cluster">
        {PROVIDERS.map((p) => (
          <Chip key={p} selected={provider === p} onClick={() => setProvider(p)}>
            {p}
          </Chip>
        ))}
      </div>
      <Input label="Model qidirish" value={query} onChange={(e) => setQuery(e.target.value)} />
      {error && (
        <p role="alert" className="t-caption error-text">
          {errorMessage(error)}
        </p>
      )}
      {!data && isFetching && <Skeleton height={120} />}
      <div className="stack-xs">
        {models.map((m) => (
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
      <div ref={sentinel} aria-live="polite" style={{ minHeight: 24, textAlign: 'center' }}>
        {isFetchingNextPage && <span className="t-caption muted">Yuklanmoqda…</span>}
        {data && models.length === 0 && <span className="t-caption muted">Model topilmadi.</span>}
      </div>
    </div>
  )
}
