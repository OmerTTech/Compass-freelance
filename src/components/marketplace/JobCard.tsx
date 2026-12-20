import { Link } from 'react-router-dom'
import { CalendarDays, MapPin, Users, Wallet } from 'lucide-react'
import { Avatar, Badge, DemoBadge } from '@/components/ui/Display'
import { categoryLabel } from '@/config/categories'
import { cn, DELIVERY_SHORT, formatDate, formatMoney, fullName, timeAgo, truncate } from '@/lib/utils'
import type { Job, User } from '@/types'
import { JobStatusBadge } from './StatusBadge'

export function JobCard({ job, client, applications, mine, applied }: { job: Job; client?: User; applications: number; mine?: boolean; applied?: boolean }) {
  return (
    <article className={cn('relative rounded-2xl border bg-white p-5 transition hover:shadow-lift', mine ? 'border-brand-200' : 'border-line')}>
      <Link to={`/jobs/${job.id}`} className="absolute inset-0 rounded-2xl" aria-label={job.title} />
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">{categoryLabel(job.categoryId, job.subcategoryId)}</span>
        <JobStatusBadge status={job.status} />
        {mine && <Badge tone="dark">Sizin elan</Badge>}
        {applied && <Badge tone="success">Müraciət etmisiniz</Badge>}
        {job.isDemo && <DemoBadge />}
        <span className="ml-auto text-muted">{timeAgo(job.createdAt)}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">{job.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{truncate(job.description.replace(/\n+/g, ' '), 170)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <Wallet className="size-4 text-accent-600" /> {formatMoney(job.budget)} <span className="font-normal text-muted">sabit büdcə</span>
        </span>
        {job.deadline && (
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <CalendarDays className="size-4 text-muted" /> {formatDate(job.deadline)}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-ink-soft">
          <MapPin className="size-4 text-muted" />
          {job.deliveryType === 'online' ? DELIVERY_SHORT.online : `${job.city ?? ''}${job.district && job.district !== 'Mərkəz' ? `, ${job.district}` : ''}`}
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink-soft">
          <Users className="size-4 text-muted" /> {applications} müraciət
        </span>
      </div>
      {client && (
        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-sm text-muted">
          <Avatar user={client} size={24} />
          {fullName(client)}
          {client.headline && <span className="hidden sm:inline">· {client.headline}</span>}
        </div>
      )}
    </article>
  )
}
