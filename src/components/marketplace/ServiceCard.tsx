import { Link } from 'react-router-dom'
import { Clock, Info, MapPin, Megaphone, Truck } from 'lucide-react'
import { Avatar, Badge, DemoBadge, RatingInline, Tooltip } from '@/components/ui/Display'
import { StoredImage } from '@/components/ui/StoredImage'
import { categoryLabel } from '@/config/categories'
import { formatKm } from '@/lib/geo'
import type { RankedService } from '@/lib/ranking'
import { cn, DELIVERY_SHORT, formatMoney, fullName, isLocalType } from '@/lib/utils'
import { recordSponsoredClick } from '@/store/actions'
import { FavoriteButton } from './FavoriteButton'
import { openProfile } from './ProfileDrawer'

interface Props {
  item: RankedService
  sponsoredCampaignId?: string
  showReasons?: boolean
  compact?: boolean
}

export function ServiceCard({ item, sponsoredCampaignId, showReasons = true, compact }: Props) {
  const { service: s, freelancer: f, stats, minPrice, minDays, distanceKm, reasons } = item
  const local = s.deliveryTypes.some(isLocalType)
  return (
    <article className={cn('group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-1 hover:shadow-lift', sponsoredCampaignId ? 'border-[#f7d98b]' : 'border-line')}>
      <Link
        to={`/services/${s.id}`}
        onClick={() => sponsoredCampaignId && recordSponsoredClick(sponsoredCampaignId)}
        className="absolute inset-0 z-[1] rounded-2xl"
        aria-label={s.title}
      />
      <div className="relative aspect-[16/10] overflow-hidden bg-canvas">
        <StoredImage src={s.gallery[0]} alt={s.title} className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.03]" />
        <div className="absolute left-3 top-3 z-[2] flex flex-wrap gap-1.5">
          {sponsoredCampaignId && (
            <Badge tone="sponsored" icon={<Megaphone className="size-3" />}>
              Sponsored / Sponsorlu
            </Badge>
          )}
          {stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
        </div>
        <div className="absolute right-3 top-3 z-[2]">
          <FavoriteButton kind="service" targetId={s.id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="relative z-[2] mb-2.5 flex items-center gap-2">
          <button type="button" onClick={() => f && openProfile(f.id)} className="flex min-w-0 items-center gap-2 rounded-full text-left hover:opacity-80" aria-label={`${fullName(f)} profilinə bax`}>
            <Avatar user={f} size={26} />
            <span className="truncate text-sm font-semibold text-ink">{fullName(f)}</span>
          </button>
          {f?.isDemoProfile && <DemoBadge />}
        </div>
        <h3 className={cn('line-clamp-2 font-semibold leading-snug text-ink', compact ? 'text-[15px]' : 'text-base')}>{s.title}</h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{s.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          <span className="rounded-md bg-canvas px-1.5 py-0.5 font-medium text-ink-soft">{categoryLabel(s.categoryId, s.subcategoryId)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {minDays} gün
          </span>
          {local ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {s.city}
              {s.district && s.district !== 'Mərkəz' ? `, ${s.district}` : ''}
              {distanceKm !== undefined && <span className="font-medium text-brand-700"> · {formatKm(distanceKm)}</span>}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Truck className="size-3.5" />
              {DELIVERY_SHORT.online}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} className="text-xs" />
          <div className="text-right">
            <span className="block text-[11px] uppercase tracking-wide text-muted">başlayır</span>
            <span className="text-lg font-bold text-ink">{formatMoney(minPrice)}</span>
          </div>
        </div>
        {showReasons && reasons.length > 0 && (
          <div className="relative z-[2] mt-3 border-t border-line pt-3">
            <Tooltip
              content={
                <span>
                  <span className="mb-1 block font-semibold">Niyə bu nəticə göstərilir?</span>
                  {reasons.map((r) => (
                    <span key={r} className="block">
                      • {r}
                    </span>
                  ))}
                  <span className="mt-1 block text-white/70">Sıralamada sifariş sayı istifadə olunmur.</span>
                </span>
              }
            >
              <span tabIndex={0} className="inline-flex cursor-help items-center gap-1 text-xs font-medium text-brand-700">
                <Info className="size-3.5" />
                {reasons[0]}
              </span>
            </Tooltip>
          </div>
        )}
      </div>
    </article>
  )
}
