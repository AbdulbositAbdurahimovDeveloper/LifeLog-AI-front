// Created by: Abdulbosit
import { Card } from '@/shared/ui'
import type { AiSettings, ModelRef } from '../api'

const fmt = (m: ModelRef | null) => (m ? `${m.provider} · ${m.model}` : "yo'q")

export function AiStatus({ settings }: { settings: AiSettings }) {
  return (
    <Card className="stack-xs">
      <p className="t-caption muted">Faol model</p>
      <p className="t-headline">{fmt(settings.active)}</p>
      <p className="t-caption muted">Nomzod</p>
      <p className="t-headline">{fmt(settings.candidate)}</p>
      {settings.candidate && (
        <p className="t-caption muted">
          {settings.candidateTestOk ? "Sinovdan o'tgan" : "Sinovdan o'tmagan"}
        </p>
      )}
    </Card>
  )
}
