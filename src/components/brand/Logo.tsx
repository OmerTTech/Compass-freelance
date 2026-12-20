import { BRAND } from '@/config/brand'
import { cn } from '@/lib/utils'

/** Compass loqosu — orijinal kompas əqrəbi işarəsi (mavi + yaşıl). Redaktə oluna bilən SVG: public/brand/ */
export function LogoMark({ size = 32, dark = false, className }: { size?: number; dark?: boolean; className?: string }) {
  const blue = dark ? '#5B9BFF' : BRAND.colors.primary
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={cn('shrink-0', className)} aria-hidden>
      <circle cx="24" cy="24" r="19.5" fill="none" stroke={blue} strokeWidth="4" />
      <polygon points="33.9,14.1 26.9,26.9 21.1,21.1" fill={BRAND.colors.secondary} />
      <polygon points="14.1,33.9 26.9,26.9 21.1,21.1" fill={blue} />
      <circle cx="24" cy="24" r="2.4" fill={dark ? '#182230' : '#FFFFFF'} />
    </svg>
  )
}

export function Logo({ dark = false, size = 30, className }: { dark?: boolean; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark size={size} dark={dark} />
      <span className={cn('text-[21px] font-bold tracking-[-0.03em]', dark ? 'text-white' : 'text-ink')}>{BRAND.name}</span>
    </span>
  )
}
