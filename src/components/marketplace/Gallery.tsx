import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { StoredImage } from '@/components/ui/StoredImage'
import { cn } from '@/lib/utils'

/** Böyük önizləmə + miniatür zolağı + lightbox (klaviatura: ← → Esc) */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [idx, setIdx] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const n = images.length
  const go = useCallback((d: number) => setIdx((i) => (i + d + n) % n), [n])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, go])

  if (!n) return null
  return (
    <div>
      <div className="group relative overflow-hidden rounded-2xl border border-line bg-canvas">
        <button type="button" onClick={() => setLightbox(true)} className="block w-full" aria-label="Şəkli böyüt">
          <StoredImage src={images[idx]} alt={`${title} — şəkil ${idx + 1}`} className="aspect-[16/10] w-full object-cover" />
        </button>
        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-ink/60 px-2 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
          <Expand className="size-3.5" /> Böyüt
        </span>
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Əvvəlki şəkil" className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Növbəti şəkil" className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white">
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-lg bg-ink/60 px-2 py-0.5 text-xs font-medium text-white">
              {idx + 1} / {n}
            </span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Şəkillər">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Şəkil ${i + 1}`}
              onClick={() => setIdx(i)}
              className={cn('w-24 shrink-0 overflow-hidden rounded-xl border-2 transition sm:w-28', i === idx ? 'border-brand-500' : 'border-transparent opacity-70 hover:opacity-100')}
            >
              <StoredImage src={img} alt="" className="aspect-[16/10] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {lightbox &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center bg-ink/90 p-4" role="dialog" aria-modal="true" aria-label={`${title} — qalereya`} onClick={() => setLightbox(false)}>
            <button type="button" onClick={() => setLightbox(false)} aria-label="Bağla" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" autoFocus>
              <X className="size-6" />
            </button>
            <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <StoredImage src={images[idx]} alt={`${title} — şəkil ${idx + 1}`} className="max-h-[80vh] w-full rounded-2xl object-contain" />
              <p className="mt-3 text-center text-sm text-white/80">
                {idx + 1} / {n} · ← → düymələri ilə keçid
              </p>
            </div>
            {n > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Əvvəlki" className="absolute left-4 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Növbəti" className="absolute right-4 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
