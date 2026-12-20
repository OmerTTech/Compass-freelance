import { Globe } from 'lucide-react'
import { getLang, setLang, type Lang } from '@/i18n/lang'
import { cn } from '@/lib/utils'

/** AZ / EN dil seçimi. Seçim yadda qalır; paylaşmaq üçün link: ?lang=en */
export function LangSwitch({ className, floating }: { className?: string; floating?: boolean }) {
  const lang = getLang()
  return (
    <div
      translate="no"
      role="group"
      aria-label="Dil / Language"
      className={cn(
        'notranslate items-center gap-0.5 rounded-full bg-white p-0.5 text-xs font-bold ring-1 ring-line',
        // Üzən variantın görünməsini className idarə edir (məs. "hidden lg:inline-flex") — mobil alt menyu ilə üst-üstə düşməsin
        floating ? 'fixed bottom-4 left-4 z-30 shadow-lift' : 'inline-flex',
        className,
      )}
    >
      <Globe className="mx-1 size-3.5 text-muted" aria-hidden />
      {(['az', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn('rounded-full px-2.5 py-1 uppercase transition', lang === l ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink')}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
