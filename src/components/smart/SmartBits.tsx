import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Award, Briefcase, Check, FileText, LayoutGrid, Sparkles, Star, Store, UserRound, X } from 'lucide-react'
import { PART_LABEL, SOURCE_LABEL, type Evidence, type EvidenceSource, type ScoreParts, type TalentMatch } from '@/lib/smartmatch'
import { cn } from '@/lib/utils'

/* ---------------- Bal halqası ---------------- */

function useCountUp(target: number, ms = 900) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setV(target)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(target * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

export function ScoreRing({ score, size = 76, label = 'uyğunluq', className }: { score: number; size?: number; label?: string; className?: string }) {
  const v = useCountUp(score)
  const stroke = Math.max(5, Math.round(size / 11))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const id = `sg${Math.round(score * 10)}${size}`
  const tone = score >= 90 ? ['#04D492', '#3683FF'] : score >= 70 ? ['#3683FF', '#7C5CFF'] : ['#F5A524', '#F97316']
  return (
    <div className={cn('relative inline-flex shrink-0 items-center justify-center', className)} style={{ width: size, height: size }} role="img" aria-label={`${score.toFixed(1)}% ${label}`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tone[0]} />
            <stop offset="100%" stopColor={tone[1]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-ink/[0.07]" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-extrabold tabular-nums text-ink" style={{ fontSize: size * 0.25 }}>
          {v.toFixed(1)}
        </span>
        {size >= 80 && label && <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">{label}</span>}
      </div>
    </div>
  )
}

/* ---------------- Komponent zolaqları ---------------- */

const PART_ORDER: Array<keyof ScoreParts> = ['coverage', 'domain', 'depth', 'stack', 'quality', 'seniority', 'trust']

export function PartBars({ parts, compact, best }: { parts: ScoreParts; compact?: boolean; best?: Partial<Record<keyof ScoreParts, boolean>> }) {
  return (
    <dl className={cn('grid content-start gap-x-5 gap-y-2', compact ? 'grid-cols-1' : 'sm:grid-cols-2')}>
      {PART_ORDER.map((k) => (
        <div key={k} className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs">
            <dt className="truncate text-muted">{PART_LABEL[k]}</dt>
            <dd className={cn('font-semibold tabular-nums', best?.[k] ? 'text-accent-700' : 'text-ink-soft')}>{Math.round(parts[k] * 100)}%</dd>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
            <div className={cn('h-full rounded-full transition-all duration-700', best?.[k] ? 'bg-accent-500' : 'bg-brand-500')} style={{ width: `${Math.round(parts[k] * 100)}%` }} />
          </div>
        </div>
      ))}
    </dl>
  )
}

/* ---------------- Sübut mənbələri ---------------- */

export function LinkedInMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex size-4 items-center justify-center rounded-[3px] bg-[#0A66C2] text-[10px] font-black leading-none text-white', className)}>
      in
    </span>
  )
}

export function SourceIcon({ source, className }: { source: EvidenceSource; className?: string }) {
  const cls = cn('size-4', className)
  switch (source) {
    case 'portfolio':
      return <LayoutGrid className={cn(cls, 'text-accent-600')} aria-hidden />
    case 'order':
      return <Award className={cn(cls, 'text-brand-600')} aria-hidden />
    case 'review':
      return <Star className={cn(cls, 'text-amber-500')} aria-hidden />
    case 'experience':
      return <Briefcase className={cn(cls, 'text-ink-soft')} aria-hidden />
    case 'cv':
      return <FileText className={cn(cls, 'text-brand-600')} aria-hidden />
    case 'linkedin':
      return <LinkedInMark className={className} />
    case 'service':
      return <Store className={cn(cls, 'text-ink-soft')} aria-hidden />
    default:
      return <UserRound className={cn(cls, 'text-muted')} aria-hidden />
  }
}

export function EvidenceList({ items, max = 6 }: { items: Evidence[]; max?: number }) {
  const [all, setAll] = useState(false)
  const shown = all ? items : items.slice(0, max)
  return (
    <ul className="space-y-2">
      {shown.map((e, i) => {
        const body = (
          <>
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-canvas">
              <SourceIcon source={e.source} />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted">{SOURCE_LABEL[e.source]}</span>
              <span className="block text-sm font-medium text-ink">{e.title}</span>
              {e.detail && <span className="line-clamp-2 block text-xs text-muted">{e.detail}</span>}
            </span>
          </>
        )
        return (
          <li key={`${e.source}-${i}`}>
            {e.link ? (
              <Link to={e.link} className="flex gap-2.5 rounded-xl p-1.5 transition hover:bg-canvas">
                {body}
              </Link>
            ) : (
              <div className="flex gap-2.5 p-1.5">{body}</div>
            )}
          </li>
        )
      })}
      {items.length > max && (
        <li>
          <button type="button" onClick={() => setAll((v) => !v)} className="px-1.5 text-xs font-semibold text-brand-700 hover:underline">
            {all ? 'Daha az göstər' : `Bütün sübutlar (${items.length})`}
          </button>
        </li>
      )}
    </ul>
  )
}

/* ---------------- Tələb çipləri ---------------- */

export function ReqChips({ match }: { match: TalentMatch }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tələblər">
      {match.hits.map((h) => (
        <li key={h.req.id} className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-xs font-medium text-accent-800" title={`${h.evidence.length} sübut`}>
          <Check className="size-3.5" aria-hidden /> {h.req.label}
          <span className="text-accent-700/70">· {h.evidence.length}</span>
        </li>
      ))}
      {match.missing.map((r) => (
        <li key={r.id} className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-muted line-through decoration-muted/40">
          <X className="size-3.5" aria-hidden /> {r.label}
        </li>
      ))}
    </ul>
  )
}

/* ---------------- Sübut nişanları ---------------- */

export function ProofBadges({ match }: { match: TalentMatch }) {
  const f = match.facts
  const items: Array<{ key: string; node: ReactNode; tone: string }> = []
  if (match.newButStrong)
    items.push({ key: 'new', tone: 'bg-gradient-to-r from-brand-600 to-accent-600 text-white', node: <><Sparkles className="size-3.5" aria-hidden /> Yeni hesab · güclü sübut</> })
  else if (f.isNew) items.push({ key: 'new', tone: 'bg-brand-50 text-brand-700', node: <>Yeni hesab</> })
  if (f.hasCv) items.push({ key: 'cv', tone: 'bg-white text-ink-soft ring-1 ring-line', node: <><FileText className="size-3.5 text-brand-600" aria-hidden /> CV</> })
  if (f.hasLinkedIn) items.push({ key: 'li', tone: 'bg-white text-ink-soft ring-1 ring-line', node: <><LinkedInMark /> LinkedIn</> })
  if (f.portfolioCount) items.push({ key: 'pf', tone: 'bg-white text-ink-soft ring-1 ring-line', node: <><LayoutGrid className="size-3.5 text-accent-600" aria-hidden /> {f.portfolioCount} portfolio postu</> })
  if (f.reviewCount) items.push({ key: 'rv', tone: 'bg-white text-ink-soft ring-1 ring-line', node: <><Star className="size-3.5 text-amber-500" aria-hidden /> {f.ratingAvg?.toFixed(1)} · {f.reviewCount} rəy</> })
  if (f.years) items.push({ key: 'yr', tone: 'bg-white text-ink-soft ring-1 ring-line', node: <><Briefcase className="size-3.5 text-ink-soft" aria-hidden /> {f.years} il təcrübə</> })
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <li key={i.key} className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', i.tone)}>
          {i.node}
        </li>
      ))}
    </ul>
  )
}
