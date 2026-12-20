// Created by: Abdulbosit
import { useState } from 'react'
import { useAuth } from '@/features/auth'
import { Sheet } from '@/shared/ui'
import { isProfileComplete } from '../api'
import { useProfile } from '../hooks'
import { BodyForm } from './BodyForm'

const key = (id: number) => `onboarding-skipped-${id}`

/** Ma'lumotlar to'liq bo'lmasa, kirgach darrov so'raydi (yopilsa, shu seansda qayta so'ramaydi). */
export function OnboardingSheet() {
  const { data: profile } = useProfile()
  const { me } = useAuth()
  const [dismissed, setDismissed] = useState<number | null>(null)
  if (!profile || !me) return null

  // Yopilgani har bir foydalanuvchi uchun alohida: boshqa akkauntga o'tilsa, qayta so'raladi
  const skipped = dismissed === me.id || sessionStorage.getItem(key(me.id)) === '1'

  const open = !skipped && !isProfileComplete(profile)
  const onOpenChange = (o: boolean) => {
    if (o) return
    sessionStorage.setItem(key(me.id), '1')
    setDismissed(me.id)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Ma'lumotlaringizni kiriting">
      <p className="t-caption muted">
        Kunlik kaloriya normangiz yosh, bo'y, vazn va maqsadingizga qarab hisoblanadi.
      </p>
      <BodyForm profile={profile} onSaved={() => onOpenChange(false)} />
    </Sheet>
  )
}
