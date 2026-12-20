import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TabItem<T extends string> {
  value: T
  label: ReactNode
  count?: number
  icon?: ReactNode
}

/** Klaviatura ilə idarə olunan tablar (sol/sağ ox) */
export function Tabs<T extends string>({ items, value, onChange, className, size = 'md' }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; className?: string; size?: 'sm' | 'md' }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length
    refs.current[next]?.focus()
    onChange(items[next].value)
  }
  return (
    <div role="tablist" className={cn('no-scrollbar flex gap-1 overflow-x-auto border-b border-line', className)}>
      {items.map((t, i) => {
        const on = t.value === value
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            type="button"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChange(t.value)}
            className={cn(
              '-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 font-medium transition',
              size === 'sm' ? 'px-2.5 py-2 text-sm' : 'px-3.5 py-3 text-[15px]',
              on ? 'border-brand-600 text-brand-700' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {t.icon}
            {t.label}
            {t.count !== undefined && <span className={cn('rounded-full px-1.5 py-0.5 text-xs', on ? 'bg-brand-50 text-brand-700' : 'bg-canvas text-muted')}>{t.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Segmented<T extends string>({ items, value, onChange, className }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="radiogroup" className={cn('inline-flex rounded-xl border border-line bg-white p-1', className)}>
      {items.map((t) => (
        <button
          key={t.value}
          type="button"
          role="radio"
          aria-checked={t.value === value}
          onClick={() => onChange(t.value)}
          className={cn('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition', t.value === value ? 'bg-ink text-white shadow-sm' : 'text-muted hover:text-ink')}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
  return (
    <nav aria-label="Səhifələr" className="mt-8 flex items-center justify-center gap-1">
      <button type="button" aria-label="Əvvəlki səhifə" disabled={page === 1} onClick={() => onChange(page - 1)} className="flex size-10 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand-300 disabled:opacity-40">
        <ChevronLeft className="size-4" />
      </button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <button
            type="button"
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onChange(n)}
            className={cn('flex size-10 items-center justify-center rounded-xl text-sm font-semibold transition', n === page ? 'bg-ink text-white' : 'border border-line bg-white text-ink-soft hover:border-brand-300')}
          >
            {n}
          </button>
        </span>
      ))}
      <button type="button" aria-label="Növbəti səhifə" disabled={page === pages} onClick={() => onChange(page + 1)} className="flex size-10 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand-300 disabled:opacity-40">
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
