import { Clapperboard, Code2, FileSpreadsheet, GraduationCap, Languages, Megaphone, Palette, Sparkles, Store } from 'lucide-react'
import type { CategoryIcon as CI } from '@/config/categories'

const MAP: Record<CI, typeof Palette> = {
  palette: Palette,
  code: Code2,
  sheet: FileSpreadsheet,
  cap: GraduationCap,
  video: Clapperboard,
  megaphone: Megaphone,
  store: Store,
  languages: Languages,
  sparkles: Sparkles,
}

export function CategoryIcon({ icon, className }: { icon: CI; className?: string }) {
  const Icon = MAP[icon]
  return <Icon className={className} aria-hidden />
}
