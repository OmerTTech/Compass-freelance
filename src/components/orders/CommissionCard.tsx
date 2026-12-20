import { Percent, Sparkles } from 'lucide-react'
import { ProgressRing } from '@/components/ui/Display'
import { RULES } from '@/config/app'
import type { CampaignStatus } from '@/lib/commission'
import { cn } from '@/lib/utils'

/** "İlk 20 sifarişində 0% komissiya!" vidceti — real sayğac (yalnız tamamlanmış sifarişlər) */
export function CommissionCard({ status, className, demoNote }: { status: CampaignStatus; className?: string; demoNote?: boolean }) {
  const ratio = status.usedFree / status.limit
  return (
    <section className={cn('relative overflow-hidden rounded-2xl bg-ink p-5 text-white', className)} aria-label="Komissiya kampaniyası">
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent-500/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 left-10 size-40 rounded-full bg-brand-500/25 blur-2xl" />
      <div className="relative flex items-center gap-5">
        <ProgressRing value={ratio} size={84} stroke={8}>
          <span className="text-center leading-none">
            <span className="block text-xl font-bold">{status.usedFree}</span>
            <span className="text-[11px] text-white/70">/ {status.limit}</span>
          </span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-2.5 py-0.5 text-xs font-bold text-ink">
            <Percent className="size-3" /> 0% komissiya
          </p>
          <h3 className="mt-2 text-lg font-bold leading-tight">İlk {RULES.commission.freeOrderLimit} sifarişində 0% komissiya!</h3>
          <p className="mt-1 text-sm text-white/75">
            {status.active
              ? `${status.usedFree} / ${status.limit} pulsuz sifariş tamamlandı · ${status.remainingFree} qalıb`
              : `Kampaniya tamamlandı — standart komissiya ${Math.round(status.standardRate * 100)}% (sifarişdən əvvəl göstərilir)`}
          </p>
        </div>
      </div>
      <p className="relative mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-white/65">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-accent-400" />
        Yalnız tamamlanmış sifarişlər sayılır; ləğv edilmiş sifarişlər sayılmır. Kampaniyadan sonra standart dərəcə {Math.round(RULES.commission.standardRate * 100)}% (demo dəyər) tətbiq olunur.
        {demoNote ? ' Sayğaca nümayiş üçün daxil edilmiş demo sifarişlər də daxildir.' : ''}
      </p>
    </section>
  )
}
