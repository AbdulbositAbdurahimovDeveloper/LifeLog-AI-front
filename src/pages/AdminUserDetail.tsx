// Created by: Abdulbosit
import { ChevronLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { useAdminUser } from '@/features/admin/hooks'
import { userName } from '@/features/admin/labels'
import { AccessCard } from '@/features/admin/components/user/AccessCard'
import { AuditCard } from '@/features/admin/components/user/AuditCard'
import { BasicCard } from '@/features/admin/components/user/BasicCard'
import { DangerCard } from '@/features/admin/components/user/DangerCard'
import { LinkedCard } from '@/features/admin/components/user/LinkedCard'
import { ManageCard } from '@/features/admin/components/user/ManageCard'
import { ProfileCard } from '@/features/admin/components/user/ProfileCard'
import { SummaryCard } from '@/features/admin/components/user/SummaryCard'
import { UsageCard } from '@/features/admin/components/user/UsageCard'
import { errorMessage } from '@/shared/api/errors'
import { EmptyState, PageHeader, Skeleton } from '@/shared/ui'

export function AdminUserDetailPage() {
  const id = Number(useParams().id)
  const { me } = useAuth()
  const { data: user, error } = useAdminUser(id)
  const isSelf = me?.id === id

  return (
    <>
      <PageHeader title={user ? userName(user) : 'Foydalanuvchi'} />
      <Link to="/admin/users" className="link-text">
        <ChevronLeft size={18} aria-hidden /> Foydalanuvchilarga qaytish
      </Link>
      <div className="stack-sm">
        {!Number.isInteger(id) && <EmptyState title="Noto'g'ri manzil." />}
        {error && <EmptyState title={errorMessage(error)} />}
        {!user && !error && Number.isInteger(id) && <Skeleton height={240} />}
        {user && (
          <>
            <SummaryCard user={user} />
            <BasicCard key={`b${user.id}`} user={user} />
            {user.profile && <ProfileCard user={user} profile={user.profile} />}
            {user.usage && <UsageCard user={user} usage={user.usage} />}
            {user.linked && <LinkedCard linked={user.linked} />}
            <ManageCard key={`m${user.id}`} user={user} isSelf={isSelf} />
            <AccessCard user={user} isSelf={isSelf} />
            <AuditCard id={user.id} />
            {!isSelf && <DangerCard user={user} />}
          </>
        )}
      </div>
    </>
  )
}
