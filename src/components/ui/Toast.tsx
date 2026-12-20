import { useEffect, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastKind = 'success' | 'error' | 'info'
interface ToastItem {
  id: number
  kind: ToastKind
  title: string
  body?: string
}

let push: ((t: Omit<ToastItem, 'id'>) => void) | null = null
let counter = 0

export const toast = {
  success: (title: string, body?: string) => push?.({ kind: 'success', title, body }),
  error: (title: string, body?: string) => push?.({ kind: 'error', title, body }),
  info: (title: string, body?: string) => push?.({ kind: 'info', title, body }),
}

/** Xəta obyektindən oxunaqlı mesaj */
export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Gözlənilməz xəta baş verdi.'
}

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([])
  useEffect(() => {
    push = (t) => {
      const id = ++counter
      setItems((prev) => [...prev.slice(-2), { ...t, id }])
      window.setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== id)), t.kind === 'error' ? 6000 : 3400)
    }
    return () => {
      push = null
    }
  }, [])
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-[90] flex flex-col items-center gap-2 px-3 sm:left-auto sm:right-5 sm:items-end">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className={cn('pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-pop', t.kind === 'error' ? 'border-[#fcd4d4]' : 'border-line')}
        >
          <span className={cn('mt-0.5', t.kind === 'success' ? 'text-accent-600' : t.kind === 'error' ? 'text-danger' : 'text-brand-600')}>
            {t.kind === 'success' ? <CircleCheck className="size-5" /> : t.kind === 'error' ? <CircleAlert className="size-5" /> : <Info className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            {t.body && <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.body}</p>}
          </div>
          <button type="button" aria-label="Bağla" onClick={() => setItems((p) => p.filter((x) => x.id !== t.id))} className="rounded-md p-0.5 text-muted hover:text-ink">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
