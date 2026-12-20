import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { CoverArt } from '@/components/art/CoverArt'
import { resolveRef } from '@/lib/idb'
import { cn } from '@/lib/utils'

/**
 * Şəkil istinadlarını göstərir:
 *  - 'gen:<mövzu>:<seed>' → generasiya olunan SVG örtük
 *  - 'idb:<açar>' → istifadəçinin yüklədiyi şəkil (IndexedDB, yalnız bu brauzerdə)
 *  - adi URL / data URL
 */
export function StoredImage({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | undefined>(src && !src.startsWith('idb:') && !src.startsWith('gen:') ? src : undefined)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    setFailed(false)
    if (!src || src.startsWith('gen:')) return
    if (!src.startsWith('idb:')) {
      setUrl(src)
      return
    }
    resolveRef(src).then((u) => {
      if (!alive) return
      if (u) setUrl(u)
      else setFailed(true)
    })
    return () => {
      alive = false
    }
  }, [src])

  if (src?.startsWith('gen:')) return <CoverArt spec={src} className={cn('block', className)} label={alt} />
  if (!src || failed) {
    return (
      <div className={cn('flex items-center justify-center bg-canvas text-muted', className)} role="img" aria-label={alt}>
        <ImageOff className="size-6" aria-hidden />
      </div>
    )
  }
  if (!url) return <div className={cn('animate-pulse bg-ink/[0.06]', className)} aria-hidden />
  return <img src={url} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />
}
