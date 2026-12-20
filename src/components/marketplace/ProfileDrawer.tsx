import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Globe2, MapPin, MessageSquare, Percent } from 'lucide-react'
import { Avatar, Badge, DemoBadge, RatingInline } from '@/components/ui/Display'
import { Button, LinkButton } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Overlay'
import { toast, errorMessage } from '@/components/ui/Toast'
import { campaignStatus } from '@/lib/commission'
import { computeFreelancerStats } from '@/lib/metrics'
import { fullName } from '@/lib/utils'
import { ensureConversation } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import { ReviewList } from './ReviewList'
import { StatsPanel, VerificationList } from './StatsPanel'

let setOpenId: ((id: string | null) => void) | null = null

/** İstənilən yerdən freelancer profil panelini açır (ad, avatar, profil düyməsinə klik) */
export function openProfile(id: string) {
  setOpenId?.(id)
}

export function ProfileDrawerHost() {
  const [id, setId] = useState<string | null>(null)
  useEffect(() => {
    setOpenId = setId
    return () => {
      setOpenId = null
    }
  }, [])
  return <ProfileDrawer id={id} onClose={() => setId(null)} />
}

function ProfileDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const db = useDB()
  const { user: me } = useAuth()
  const nav = useNavigate()
  const user = db.users.find((u) => u.id === id)
  const stats = useMemo(() => (id ? computeFreelancerStats(db, id) : null), [db, id])
  const reviews = useMemo(() => db.reviews.filter((r) => r.freelancerId === id), [db, id])
  const services = useMemo(() => db.services.filter((s) => s.freelancerId === id && s.status === 'active'), [db, id])
  if (!user || !stats) return <Drawer open={false} onClose={onClose}>{null}</Drawer>
  const camp = campaignStatus(db, user.id)
  const message = () => {
    if (!me) {
      onClose()
      nav('/login')
      return
    }
    try {
      const cid = ensureConversation(me.id, user.id)
      onClose()
      nav(`/messages/${cid}`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Drawer
      open={Boolean(id)}
      onClose={onClose}
      title="Freelancer profili"
      width="max-w-xl"
      footer={
        <div className="flex gap-2">
          <LinkButton to={`/freelancers/${user.id}`} onClick={onClose} className="flex-1">
            Tam profilə bax
          </LinkButton>
          {me?.id !== user.id && (
            <Button variant="secondary" onClick={message} icon={<MessageSquare className="size-4" />}>
              Mesaj yaz
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6 p-5">
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar user={user} size={72} />
            {user.demo?.online && <span className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-white bg-accent-500" title="Onlayn (demo vizual)" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold tracking-tight">{fullName(user)}</h3>
              {user.isDemoProfile && <DemoBadge label="Demo profil" />}
            </div>
            <p className="mt-0.5 text-sm text-ink-soft">{user.headline}</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {user.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" /> {user.city}
                  {user.privacy.showDistrict && user.district && user.district !== 'Mərkəz' ? `, ${user.district}` : ''} (təxmini)
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Globe2 className="size-3.5" /> {user.languages.join(', ')}
              </span>
              {user.demo && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" /> Orta cavab: {user.demo.responseTime} (demo)
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
              {camp.active && (
                <Badge tone="brand" icon={<Percent className="size-3" />}>
                  0% komissiya: {camp.completed}/{camp.limit}
                </Badge>
              )}
            </div>
          </div>
        </div>
        {user.bio && <p className="text-sm leading-relaxed text-ink-soft">{user.bio}</p>}
        <section className="card p-4">
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Reytinq və göstəricilər</h4>
          <StatsPanel stats={stats} compact />
        </section>
        <section>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">Doğrulamalar</h4>
          <VerificationList user={user} />
        </section>
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted">Rəylər</h4>
            <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} className="text-xs" />
          </div>
          <ReviewList reviews={reviews} pageSize={3} />
        </section>
        <p className="text-xs text-muted">
          {services.length} aktiv xidmət · {stats.completedOrders} tamamlanmış sifariş{user.demo ? ' (demo)' : ''}. Sifariş sayı sıralamaya təsir etmir.
        </p>
      </div>
    </Drawer>
  )
}
