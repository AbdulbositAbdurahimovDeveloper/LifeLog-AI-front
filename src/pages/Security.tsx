// Created by: Abdulbosit
import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SecuritySection } from '@/features/profile/components/SecuritySection'
import { PageHeader } from '@/shared/ui'

export function SecurityPage() {
  return (
    <>
      <PageHeader title="Xavfsizlik" />
      <Link to="/profile" className="link-text">
        <ChevronLeft size={18} aria-hidden /> Profilga qaytish
      </Link>
      <div className="stack-sm">
        <SecuritySection />
      </div>
    </>
  )
}
