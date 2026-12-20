// Created by: Abdulbosit
import { useState } from 'react'
import { Sheet } from '@/shared/ui'
import { isProfileComplete } from '../api'
import { useProfile } from '../hooks'
import { BodyForm } from './BodyForm'

const KEY = 'onboarding-skipped'

/** Ma'lumotlar to'liq bo'lmasa, kirgach darrov so'raydi (yopilsa, shu seansda qayta so'ramaydi). */
export function OnboardingSheet() {
  const { data: profile } = useProfile()
  const [skipped, setSkipped] = useState(() => sessionStorage.getItem(KEY) === '1')
  if (!profile) return null

  const open = !skipped && !isProfileComplete(profile)
  const onOpenChange = (o: boolean) => {
    if (o) return
    sessionStorage.setItem(KEY, '1')
    setSkipped(true)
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
