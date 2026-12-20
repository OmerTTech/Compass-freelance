import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, Lock, ShieldCheck } from 'lucide-react'
import { LinkButton } from '@/components/ui/Button'
import { EmptyState, Notice } from '@/components/ui/Display'
import { CvPaper } from '@/components/profile/CvPaper'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { buildCv } from '@/lib/cvbuilder'
import { passportUrl } from './CvBuilder'

/** Paylaşılan "Bacarıq pasportu": yalnız sahibi icazə veribsə görünür */
export default function CvPassport() {
  const { id } = useParams()
  const db = useDB()
  const { user } = useAuth()
  const owner = db.users.find((u) => u.id === id)
  usePageTitle(owner ? `${owner.firstName} ${owner.lastName} — Bacarıq pasportu` : 'Bacarıq pasportu')
  const cv = useMemo(() => (owner ? buildCv(db, owner) : null), [db, owner])
  if (!owner || !cv) return <div className="page py-16"><EmptyState title="Pasport tapılmadı" /></div>
  const allowed = owner.privacy.cvPublic || user?.id === owner.id
  if (!allowed)
    return (
      <div className="page py-16">
        <EmptyState icon={<Lock className="size-6" />} title="Bu bacarıq pasportu gizlidir" description="Sahibi paylaşımı açmayıb. Compass-da CV-lər standart olaraq gizlidir." action={<LinkButton to={`/freelancers/${owner.id}`}>Açıq profilə bax</LinkButton>} />
      </div>
    )
  return (
    <div className="page py-8">
      <div className="mx-auto max-w-[820px]">
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-accent-200 bg-accent-50 p-4">
          <ShieldCheck className="size-6 text-accent-700" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">Compass tərəfindən yoxlanılıb · {cv.verifyCode}</p>
            <p className="text-sm text-ink-soft">
              <BadgeCheck className="mr-1 inline size-4 text-accent-700" aria-hidden />
              {cv.verifiedWork.length} iş Compass-da real sifariş kimi tamamlanıb və təsdiqlənib.
            </p>
          </div>
          <Link to={`/freelancers/${owner.id}`} className="text-sm font-medium text-brand-700 hover:underline">
            Profil
          </Link>
        </div>
        <CvPaper cv={cv} lang="az" template="modern" verifyUrl={passportUrl(owner.id)} />
        <Notice tone="info" className="mt-4">
          Bacarıq pasportunda e-poçt, telefon və dəqiq ünvan göstərilmir. Əlaqə Compass mesajları ilə qurulur.
        </Notice>
      </div>
    </div>
  )
}
