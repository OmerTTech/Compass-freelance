import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { Avatar, Badge, DemoBadge, RatingInline } from '@/components/ui/Display'
import { formatKm } from '@/lib/geo'
import type { FreelancerStats } from '@/lib/metrics'
import { formatMoney, fullName } from '@/lib/utils'
import type { User } from '@/types'
import { FavoriteButton } from './FavoriteButton'
import { openProfile } from './ProfileDrawer'

export function FreelancerCard({ user, stats, distanceKm, servicesCount }: { user: User; stats: FreelancerStats; distanceKm?: number; servicesCount?: number }) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-line bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-1 hover:shadow-lift">
      <div className="absolute right-4 top-4 z-[2]">
        <FavoriteButton kind="freelancer" targetId={user.id} tone="plain" />
      </div>
      <button type="button" onClick={() => openProfile(user.id)} className="flex items-center gap-3 text-left" aria-label={`${fullName(user)} — profil panelini aç`}>
        <div className="relative">
          <Avatar user={user} size={56} />
          {user.demo?.online && <span className="absolute bottom-0.5 right-0.5 size-3.5 rounded-full border-2 border-white bg-accent-500" title="Onlayn (demo)" />}
        </div>
        <div className="min-w-0 pr-8">
          <p className="truncate font-semibold text-ink group-hover:text-brand-700">{fullName(user)}</p>
          <p className="line-clamp-2 text-sm leading-snug text-muted">{user.headline}</p>
        </div>
      </button>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
        {user.isDemoProfile && <DemoBadge />}
        {user.city && (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <MapPin className="size-3.5" />
            {user.city}
            {distanceKm !== undefined && ` · ${formatKm(distanceKm)}`}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {user.skills.slice(0, 4).map((s) => (
          <span key={s} className="rounded-lg bg-canvas px-2 py-1 text-xs font-medium text-ink-soft">
            {s}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-4 mt-5">
        <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} className="text-xs" />
        {stats.startingPrice !== undefined && (
          <span className="text-right text-sm">
            <span className="text-muted">başlayır </span>
            <span className="font-bold text-ink">{formatMoney(stats.startingPrice)}</span>
          </span>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => openProfile(user.id)} className="flex-1 rounded-xl bg-brand-50 py-2 text-sm font-semibold text-brand-700 transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-brand-100">
          Statistika
        </button>
        <Link to={`/freelancers/${user.id}`} className="flex-1 rounded-xl border border-line py-2 text-center text-sm font-semibold text-ink-soft transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:border-brand-300">
          Profil{servicesCount ? ` · ${servicesCount} xidmət` : ''}
        </Link>
      </div>
    </article>
  )
}
