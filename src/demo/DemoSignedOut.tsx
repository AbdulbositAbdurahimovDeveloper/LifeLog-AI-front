// Created by: Abdulbosit
import { Button, EmptyState } from '@/shared/ui'

/** Namunada "Chiqish" bosilganda: kirish sahifasi o'rniga qaytadan ochish taklif qilinadi. */
export function DemoSignedOut() {
  return (
    <EmptyState
      title="Namunadan chiqdingiz."
      action={<Button onClick={() => location.reload()}>Qaytadan ochish</Button>}
    />
  )
}
