import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Star } from 'lucide-react'
import { cn, hashStr, initials } from '@/lib/utils'
import { StoredImage } from './StoredImage'

/* ---------------- Badge ---------------- */

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warn' | 'danger' | 'dark' | 'outline' | 'sponsored'

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-canvas text-ink-soft border border-line',
  brand: 'bg-brand-50 text-brand-700 border border-brand-100',
  success: 'bg-accent-50 text-accent-800 border border-accent-100',
  warn: 'bg-warn-soft text-[#9a5b00] border border-[#fde3b4]',
  danger: 'bg-danger-soft text-[#b42318] border border-[#fcd4d4]',
  dark: 'bg-ink text-white border border-ink',
  outline: 'bg-white text-ink-soft border border-line',
  sponsored: 'bg-[#fff8e6] text-[#8a5300] border border-[#f7d98b]',
}

export function Badge({ tone = 'neutral', children, icon, className, title }: { tone?: BadgeTone; children: ReactNode; icon?: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold', TONES[tone], className)}>
      {icon}
      {children}
    </span>
  )
}

/** Demo məlumatlarını açıq şəkildə işarələyən nişan */
export function DemoBadge({ label = 'Demo', title = 'Nümayiş məqsədli sintetik məlumat' }: { label?: string; title?: string }) {
  return (
    <Badge tone="warn" title={title} className="font-medium">
      {label}
    </Badge>
  )
}

/* ---------------- Avatar ---------------- */

const AVATAR_GRADIENTS = [
  ['#3683FF', '#04D492'],
  ['#1F6BEB', '#5B9BFF'],
  ['#04D492', '#058A61'],
  ['#7C5CFF', '#3683FF'],
  ['#F5A623', '#F97066'],
  ['#0EA5E9', '#04D492'],
  ['#182230', '#3683FF'],
  ['#E04F8A', '#F5A623'],
]

export function Avatar({ user, size = 40, className, ring }: { user?: { id: string; firstName: string; lastName: string; avatar?: string } | null; size?: number; className?: string; ring?: boolean }) {
  const [a, b] = AVATAR_GRADIENTS[hashStr(user?.id ?? 'x') % AVATAR_GRADIENTS.length]
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.36) }
  const ringCls = ring ? 'ring-4 ring-white' : ''
  if (user?.avatar) {
    return (
      <span className={cn('relative inline-block shrink-0 overflow-hidden rounded-full bg-canvas', ringCls, className)} style={style}>
        <StoredImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="size-full object-cover" />
      </span>
    )
  }
  return (
    <span
      role="img"
      aria-label={user ? `${user.firstName} ${user.lastName}` : 'İstifadəçi'}
      className={cn('inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold tracking-wide text-white', ringCls, className)}
      style={{ ...style, background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      {initials(user?.firstName, user?.lastName)}
    </span>
  )
}

/* ---------------- Rating ---------------- */

export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${value.toFixed(1)} / 5 ulduz`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star className="absolute inset-0 text-line" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="text-warn" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

export function RatingInline({ avg, count, isNew, className }: { avg?: number; count: number; isNew?: boolean; className?: string }) {
  if (!count || avg === undefined) {
    return <span className={cn('text-xs font-medium text-accent-700', className)}>{isNew ? 'Yeni freelancer — hələ rəy yoxdur' : 'Hələ rəy yoxdur'}</span>
  }
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm', className)}>
      <Star className="size-4 text-warn" fill="currentColor" strokeWidth={0} aria-hidden />
      <span className="font-semibold text-ink">{avg.toFixed(1)}</span>
      <span className="text-muted">/ 5 · {count} rəy</span>
    </span>
  )
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0)
  const labels = ['', 'Çox zəif', 'Zəif', 'Orta', 'Yaxşı', 'Əla']
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Reytinq" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} ulduz`}
            onMouseEnter={() => setHover(i)}
            onClick={() => onChange(i)}
            className="rounded-md p-0.5 transition hover:scale-110"
          >
            <Star className={cn('size-8', (hover || value) >= i ? 'text-warn' : 'text-line')} fill="currentColor" strokeWidth={0} />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-ink-soft">{labels[hover || value]}</span>
    </div>
  )
}

/* ---------------- Progress ---------------- */

export function ProgressBar({ value, tone = 'brand', className, label }: { value: number; tone?: 'brand' | 'success' | 'warn'; className?: string; label?: string }) {
  const color = tone === 'success' ? 'bg-accent-500' : tone === 'warn' ? 'bg-warn' : 'bg-brand-500'
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-ink/[0.07]', className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}>
      <div className={cn('h-full rounded-full transition-all duration-700', color)} style={{ width: `${v * 100}%` }} />
    </div>
  )
}

export function ProgressRing({ value, size = 64, stroke = 7, children, tone = 'success' }: { value: number; size?: number; stroke?: number; children?: ReactNode; tone?: 'success' | 'brand' }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-white/15" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone === 'success' ? '#04D492' : '#3683FF'} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

/* ---------------- Empty / Skeleton ---------------- */

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 px-6 py-12 text-center', className)}>
      {icon && <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">{icon}</div>}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-ink/[0.06]', className)} />
}

/* ---------------- Tooltip ---------------- */

export function Tooltip({ content, children, side = 'top', className }: { content: ReactNode; children: ReactNode; side?: 'top' | 'bottom'; className?: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <span
      ref={ref}
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-describedby={open ? id : undefined}
    >
      {children}
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute left-1/2 z-50 w-max max-w-[260px] -translate-x-1/2 animate-fade-in rounded-xl bg-ink px-3 py-2 text-left text-xs font-normal leading-relaxed text-white shadow-pop',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}

/* ---------------- Misc ---------------- */

export function Stat({ label, value, hint, icon, tone = 'default' }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: 'default' | 'brand' | 'success' }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        {icon && <span className={cn('flex size-9 items-center justify-center rounded-xl', tone === 'success' ? 'bg-accent-50 text-accent-700' : 'bg-brand-50 text-brand-600')}>{icon}</span>}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  )
}

export function SectionHeader({ eyebrow, title, description, action, className }: { eyebrow?: string; title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="section-title text-balance">{title}</h2>
        {description && <p className="mt-2 text-[15px] leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Notice({ tone = 'info', icon, title, children, className }: { tone?: 'info' | 'warn' | 'success' | 'danger'; icon?: ReactNode; title?: ReactNode; children?: ReactNode; className?: string }) {
  const cls = {
    info: 'bg-brand-50/70 border-brand-100 text-ink-soft',
    warn: 'bg-warn-soft border-[#fde3b4] text-[#7a4a00]',
    success: 'bg-accent-50 border-accent-100 text-accent-900',
    danger: 'bg-danger-soft border-[#fcd4d4] text-[#912018]',
  }[tone]
  return (
    <div className={cn('flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed', cls, className)} role={tone === 'danger' ? 'alert' : undefined}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
      </div>
    </div>
  )
}

export function KeyValue({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-ink">{children}</span>
    </div>
  )
}
