import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FieldProps {
  label?: ReactNode
  help?: ReactNode
  error?: string
  required?: boolean
  children: (id: string, describedBy?: string) => ReactNode
  className?: string
}

/** Etiket, köməkçi mətn və xəta mesajı ilə forma sahəsi (ekran oxuyucu üçün əlaqələndirilir) */
export function Field({ label, help, error, required, children, className }: FieldProps) {
  const id = useId()
  const helpId = help ? `${id}-help` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [helpId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
          {required && (
            <>
              <span className="ml-0.5 text-danger" aria-hidden>
                *
              </span>
              <span className="sr-only"> (vacib)</span>
            </>
          )}
        </label>
      )}
      {children(id, describedBy)}
      {error ? (
        <p id={errId} className="mt-1.5 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : help ? (
        <p id={helpId} className="help">
          {help}
        </p>
      ) : null}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; leading?: ReactNode; trailing?: ReactNode }>(
  function Input({ className, invalid, leading, trailing, ...rest }, ref) {
    if (leading || trailing) {
      return (
        <div className="relative">
          {leading && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">{leading}</span>}
          <input ref={ref} aria-invalid={invalid || undefined} className={cn('field', leading && 'pl-10', trailing && 'pr-14', invalid && 'field-error', className)} {...rest} />
          {trailing && <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted">{trailing}</span>}
        </div>
      )
    }
    return <input ref={ref} aria-invalid={invalid || undefined} className={cn('field', invalid && 'field-error', className)} {...rest} />
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, rows = 4, ...rest }, ref) {
    return <textarea ref={ref} rows={rows} aria-invalid={invalid || undefined} className={cn('field resize-y leading-relaxed', invalid && 'field-error', className)} {...rest} />
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(
  function Select({ className, invalid, children, ...rest }, ref) {
    return (
      <div className="relative">
        <select ref={ref} aria-invalid={invalid || undefined} className={cn('field appearance-none pr-10', invalid && 'field-error', className)} {...rest}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    )
  },
)

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  description?: ReactNode
}

export function Checkbox({ label, description, className, id, ...rest }: CheckboxProps) {
  const auto = useId()
  const cid = id ?? auto
  return (
    <label htmlFor={cid} className={cn('group flex cursor-pointer items-start gap-3', className)}>
      <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
        <input id={cid} type="checkbox" className="peer size-5 cursor-pointer appearance-none rounded-md border border-line bg-white transition checked:border-brand-600 checked:bg-brand-600 focus-visible:ring-4 focus-visible:ring-brand-500/20" {...rest} />
        <Check className="pointer-events-none absolute size-3.5 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden />
      </span>
      <span className="text-sm leading-relaxed text-ink-soft">
        <span className="font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
    </label>
  )
}

export function Toggle({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode; disabled?: boolean }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="text-sm">
        <span className="font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-brand-600' : 'bg-line', disabled && 'opacity-50')}
      >
        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  )
}

interface OptionCardsProps<T extends string> {
  value: T | T[] | undefined
  options: Array<{ value: T; label: ReactNode; description?: ReactNode; icon?: ReactNode }>
  onChange: (v: T) => void
  multiple?: boolean
  columns?: 1 | 2 | 3 | 4
  name: string
  size?: 'md' | 'lg'
}

/** Böyük, klikləməsi rahat seçim kartları (radio/checkbox semantikası ilə) */
export function OptionCards<T extends string>({ value, options, onChange, multiple, columns = 2, name, size = 'md' }: OptionCardsProps<T>) {
  const selected = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v)
  const cols = { 1: 'grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'grid-cols-2 lg:grid-cols-4' }[columns]
  return (
    <div role={multiple ? 'group' : 'radiogroup'} aria-label={name} className={cn('grid gap-2.5', cols)}>
      {options.map((o) => {
        const on = selected(o.value)
        return (
          <button
            key={o.value}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex items-start gap-3 rounded-xl border bg-white text-left transition',
              size === 'lg' ? 'p-4' : 'px-3.5 py-3',
              on ? 'border-brand-500 bg-brand-50/60 ring-4 ring-brand-500/10' : 'border-line hover:border-brand-300 hover:bg-brand-50/30',
            )}
          >
            <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center border transition', multiple ? 'rounded-md' : 'rounded-full', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white')}>
              {on && (multiple ? <Check className="size-3.5" strokeWidth={3} /> : <span className="size-2 rounded-full bg-white" />)}
            </span>
            {o.icon && <span className="mt-0.5 text-brand-600">{o.icon}</span>}
            <span className="min-w-0">
              <span className="block text-[15px] font-medium text-ink">{o.label}</span>
              {o.description && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{o.description}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function Chip({ active, onClick, children, count }: { active?: boolean; onClick?: () => void; children: ReactNode; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition',
        active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-300 hover:text-ink',
      )}
    >
      {children}
      {count !== undefined && <span className={cn('rounded-full px-1.5 text-xs', active ? 'bg-white/20' : 'bg-canvas text-muted')}>{count}</span>}
    </button>
  )
}

/** Teq siyahısı daxil etmə (Enter və ya vergül ilə əlavə) */
export function TagInput({ value, onChange, placeholder, max = 12, id }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; max?: number; id?: string }) {
  const add = (raw: string) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean)
    if (!parts.length) return
    const next = [...value]
    for (const p of parts) if (!next.some((x) => x.toLowerCase() === p.toLowerCase()) && next.length < max) next.push(p)
    onChange(next)
  }
  return (
    <div className="field flex min-h-11 flex-wrap items-center gap-1.5 py-1.5">
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-sm font-medium text-brand-700">
          {t}
          <button type="button" aria-label={`${t} sil`} onClick={() => onChange(value.filter((x) => x !== t))} className="rounded text-brand-700/70 hover:text-brand-800">
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        className="min-w-[8rem] flex-1 bg-transparent py-1 text-[15px] outline-none placeholder:text-muted/70"
        placeholder={value.length >= max ? '' : placeholder}
        disabled={value.length >= max}
        onKeyDown={(e) => {
          const el = e.currentTarget
          if ((e.key === 'Enter' || e.key === ',') && el.value.trim()) {
            e.preventDefault()
            add(el.value)
            el.value = ''
          } else if (e.key === 'Backspace' && !el.value && value.length) {
            onChange(value.slice(0, -1))
          }
        }}
        onBlur={(e) => {
          if (e.currentTarget.value.trim()) {
            add(e.currentTarget.value)
            e.currentTarget.value = ''
          }
        }}
      />
    </div>
  )
}
