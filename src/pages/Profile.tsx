// Created by: Abdulbosit
import { AccountSection } from '@/features/profile/components/AccountSection'
import { LimitsCard } from '@/features/profile/components/LimitsCard'
import { NormSection } from '@/features/profile/components/NormSection'
import { ProfileHeader } from '@/features/profile/components/ProfileHeader'
import { ReminderSection } from '@/features/profile/components/ReminderSection'
import { useProfile } from '@/features/profile'
import { useAuth } from '@/features/auth'
import { errorMessage } from '@/shared/api/errors'
import { Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'
import { PanelSwitch } from './profile/PanelSwitch'
import s from './Profile.module.css'

export function ProfilePage() {
  const { data: profile, error } = useProfile()
  const { me } = useAuth()
  return (
    <>
      <PageHeader title="Profil" />
      {error && <EmptyState title={errorMessage(error)} />}
      {!profile && !error && <Skeleton height={320} />}
      {profile && (
        <div className={s.stack}>
          <ProfileHeader profile={profile} />
          {me?.role === 'ADMIN' && <PanelSwitch />}
          <Card className={s.section}>
            <h2 className="t-tagline">Kunlik norma</h2>
            <NormSection profile={profile} />
          </Card>
          <Card className={s.section}>
            <h2 className="t-tagline">Eslatma</h2>
            <ReminderSection profile={profile} />
          </Card>
          <Card className={s.section}>
            <h2 className="t-tagline">AI limiti</h2>
            <LimitsCard />
          </Card>
          <Card className={s.section}>
            <h2 className="t-tagline">Sozlamalar</h2>
            <AccountSection />
          </Card>
        </div>
      )}
    </>
  )
}
