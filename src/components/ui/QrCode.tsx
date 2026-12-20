import { useMemo } from 'react'
import { create } from 'qrcode'

/** Oflayn QR kod (SVG). Xarici xidmətə sorğu göndərilmir. */
export function QrCode({ value, size = 112, className, label }: { value: string; size?: number; className?: string; label?: string }) {
  const path = useMemo(() => {
    const qr = create(value, { errorCorrectionLevel: 'M' })
    const n = qr.modules.size
    let d = ''
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.modules.get(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`
    return { d, n: n + 4 }
  }, [value])
  return (
    <svg viewBox={`0 0 ${path.n} ${path.n}`} width={size} height={size} className={className} role="img" aria-label={label ?? 'QR kod'} shapeRendering="crispEdges">
      <rect width={path.n} height={path.n} fill="#fff" />
      <path d={path.d} fill="#0B1B33" />
    </svg>
  )
}
