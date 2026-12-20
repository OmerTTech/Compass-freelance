import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

let openCount = 0

/** Açılan pəncərədə fokusu saxlayır, Esc ilə bağlayır, arxa fon sürüşməsini bloklayır */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    openCount++
    document.body.style.overflow = 'hidden'
    const node = ref.current
    const t = window.setTimeout(() => {
      const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus()
    }, 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
      } else if (e.key === 'Tab' && node) {
        const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    node?.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      node?.removeEventListener('keydown', onKey)
      openCount = Math.max(0, openCount - 1)
      if (!openCount) document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [open])
  return ref
}

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  hideClose?: boolean
  className?: string
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', hideClose, className }: ModalProps) {
  const ref = useDialog(open, onClose)
  const titleId = useId()
  if (!open) return null
  const w = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }[size]
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn('relative flex max-h-[92vh] w-full animate-slide-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop sm:rounded-3xl', w, className)}
      >
        {(title || !hideClose) && (
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
                  {title}
                </h2>
              )}
              {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
            </div>
            {!hideClose && (
              <button type="button" onClick={onClose} aria-label="Bağla" className="-mr-1 rounded-lg p-1.5 text-muted transition hover:bg-ink/5 hover:text-ink">
                <X className="size-5" />
              </button>
            )}
          </div>
        )}
        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas/60 px-5 py-3.5 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  footer?: ReactNode
  width?: string
  side?: 'right' | 'left'
}

export function Drawer({ open, onClose, title, children, footer, width = 'max-w-lg', side = 'right' }: DrawerProps) {
  const ref = useDialog(open, onClose)
  const titleId = useId()
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[65] flex" style={{ justifyContent: side === 'right' ? 'flex-end' : 'flex-start' }}>
      <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} className={cn('relative flex h-full w-full animate-slide-left flex-col bg-white shadow-pop', width)}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div id={titleId} className="min-w-0 text-base font-semibold text-ink">
            {title}
          </div>
          <button type="button" onClick={onClose} aria-label="Bağla" className="rounded-lg p-1.5 text-muted transition hover:bg-ink/5 hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-line bg-white px-5 py-3.5">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

interface ConfirmOptions {
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
}

type ConfirmState = ConfirmOptions & { resolve: (v: boolean) => void }
let pushConfirm: ((s: ConfirmState) => void) | null = null

/** Təsdiq dialoqu: `if (await confirm({...})) ...` */
export function confirm(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!pushConfirm) resolve(window.confirm(opts.title))
    else pushConfirm({ ...opts, resolve })
  })
}

export function ConfirmHost() {
  const [state, setState] = useState<ConfirmState | null>(null)
  useEffect(() => {
    pushConfirm = setState
    return () => {
      pushConfirm = null
    }
  }, [])
  const close = (v: boolean) => {
    state?.resolve(v)
    setState(null)
  }
  return (
    <Modal
      open={Boolean(state)}
      onClose={() => close(false)}
      title={state?.title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            {state?.cancelLabel ?? 'İmtina'}
          </Button>
          <Button variant={state?.tone === 'danger' ? 'danger' : 'primary'} onClick={() => close(true)} data-autofocus>
            {state?.confirmLabel ?? 'Təsdiqlə'}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-ink-soft">{state?.description}</div>
    </Modal>
  )
}
