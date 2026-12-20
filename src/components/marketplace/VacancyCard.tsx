import { Accessibility, Building2, Clock, GraduationCap, Home, Landmark, MapPin, Reply, Wifi } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MatchRing } from './Match'
import { Badge } from '@/components/ui/Display'
import { skillName } from '@/lib/skills'
import { cn, timeAgo } from '@/lib/utils'
import type { Vacancy } from '@/types'

export const VACANCY_TYPE: Record<Vacancy['type'], string> = { fulltime: 'Tam ştat', parttime: 'Part-time', internship: 'Təcrübə proqramı', project: 'Layihə' }
export const WORK_MODE: Record<Vacancy['mode'], string> = { office: 'Ofisdə', remote: 'Uzaqdan', hybrid: 'Hibrid' }

export function salaryText(v: Vacancy): string {
  return `${v.salaryMin}–${v.salaryMax} AZN${v.salaryPeriod === 'month' ? ' / ay' : ' / layihə'}`
}

export function VacancyCard({ v, score, applied, className }: { v: Vacancy; score?: number; applied?: boolean; className?: string }) {
  return (
    <article className={cn('relative flex gap-4 rounded-2xl border border-line bg-white p-5 transition hover:border-brand-200 hover:shadow-lift', className)}>
      <Link to={`/vacancies/${v.id}`} className="absolute inset-0 rounded-2xl" aria-label={`${v.title} — ${v.company}`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Badge tone="brand">{VACANCY_TYPE[v.type]}</Badge>
          <Badge tone="neutral" icon={v.mode === 'remote' ? <Wifi className="size-3" /> : <Building2 className="size-3" />}>
            {WORK_MODE[v.mode]}
          </Badge>
          {v.dmaReferral && <Badge tone="dark" icon={<Landmark className="size-3" />}>DMA yönləndirməsi</Badge>}
          {applied && <Badge tone="success">Müraciət etmisiniz</Badge>}
        </div>
        <h3 className="mt-2 text-[17px] font-semibold leading-snug text-ink">{v.title}</h3>
        <p className="mt-0.5 text-sm text-muted">
          {v.company} · {v.companyKind}
        </p>
        <p className="mt-2 text-[15px] font-semibold text-ink">{salaryText(v)}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {v.skills.map((s) => (
            <span key={s} className="rounded-md bg-canvas px-2 py-0.5 text-xs font-medium text-ink-soft">
              {skillName(s)}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          {v.city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden /> {v.city}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> həftədə {v.hoursPerWeek} saat
          </span>
          <span className="inline-flex items-center gap-1" title="İşəgötürənin cavab dərəcəsi (7 gün zəmanəti)">
            <Reply className="size-3.5" aria-hidden /> {Math.round(v.responseRate * 100)}% cavab verir
          </span>
          {v.studentFriendly && (
            <span className="inline-flex items-center gap-1 text-brand-700">
              <GraduationCap className="size-3.5" aria-hidden /> Tələbəyə uyğun
            </span>
          )}
          {v.homeFriendly && (
            <span className="inline-flex items-center gap-1">
              <Home className="size-3.5" aria-hidden /> Evdən
            </span>
          )}
          {v.accessible && (
            <span className="inline-flex items-center gap-1">
              <Accessibility className="size-3.5" aria-hidden /> Əlçatan
            </span>
          )}
          <span>{timeAgo(v.createdAt)}</span>
        </div>
      </div>
      {typeof score === 'number' && (
        <div className="flex flex-col items-center gap-1">
          <MatchRing score={score} />
          <span className="text-[11px] font-medium text-muted">uyğunluq</span>
        </div>
      )}
    </article>
  )
}
