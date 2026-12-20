import { BadgeCheck, CreditCard, Fingerprint, Link2, Mail, Phone, ThumbsUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { DemoBadge, ProgressBar, Stars, Tooltip } from '@/components/ui/Display'
import type { FreelancerStats, Metric } from '@/lib/metrics'
import { cn, pct } from '@/lib/utils'
import type { User, VerificationState } from '@/types'

const NO_DATA = 'Bu göstərici üçün hələ kifayət qədər məlumat yoxdur.'

function MetricRow({ label, metric, hint }: { label: string; metric: Metric; hint: string }) {
  const has = metric.value !== undefined
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <Tooltip content={hint}>
          <span tabIndex={0} className="cursor-help text-ink-soft underline decoration-line decoration-dotted underline-offset-4">
            {label}
          </span>
        </Tooltip>
        <span className={cn('font-semibold', has ? 'text-ink' : 'text-xs font-normal text-muted')}>{has ? pct(metric.value!) : 'Yetərli məlumat yoxdur'}</span>
      </div>
      {has ? <ProgressBar value={metric.value!} tone={metric.value! >= 0.85 ? 'success' : 'brand'} label={label} /> : <div className="h-2 rounded-full border border-dashed border-line" title={NO_DATA} />}
    </div>
  )
}

export function StatsPanel({ stats, compact }: { stats: FreelancerStats; compact?: boolean }) {
  const { ratingAvg, reviewCount, distribution, metrics } = stats
  const total = Math.max(1, reviewCount)
  const anyMetric = Object.values(metrics).some((m) => m.value !== undefined)
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-5">
        <div className="min-w-[112px]">
          {reviewCount ? (
            <>
              <p className="text-4xl font-bold tracking-tight text-ink">
                {ratingAvg!.toFixed(1)}
                <span className="text-lg font-semibold text-muted"> / 5</span>
              </p>
              <Stars value={ratingAvg!} size={16} className="mt-1" />
              <p className="mt-1 text-sm text-muted">{reviewCount} rəy</p>
            </>
          ) : (
            <div className="rounded-xl bg-accent-50 px-3 py-2.5 text-sm font-medium leading-snug text-accent-800">Yeni freelancer — hələ rəy yoxdur.</div>
          )}
        </div>
        {reviewCount > 0 && (
          <div className="flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-2 text-xs text-muted">
                <span className="w-3 text-right">{star}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]">
                  <div className="h-full rounded-full bg-warn" style={{ width: `${(distribution[star - 1] / total) * 100}%` }} />
                </div>
                <span className="w-5 text-right">{distribution[star - 1]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {stats.demoReviewCount > 0 && (
        <p className="text-xs text-muted">
          <DemoBadge label="Demo nümunə" /> Rəylərin {stats.demoReviewCount}-i nümayiş üçün yaradılmış sintetik məlumatdır.
        </p>
      )}

      <div className={cn('grid gap-4', !compact && 'sm:grid-cols-2')}>
        <MetricRow label="Vaxtında təhvil" metric={metrics.onTime} hint="Son tarixdən əvvəl və ya vaxtında təhvil verilmiş sifarişlərin payı." />
        <MetricRow label="Büdcəyə uyğunluq" metric={metrics.budget} hint="Razılaşdırılmış məbləğdə tamamlanan sifarişlərin payı." />
        <MetricRow label="Cavab dərəcəsi" metric={metrics.response} hint="Gələn mesajların neçəsinə cavab verilib." />
        <MetricRow label="Təkrar müştəri" metric={metrics.repeat} hint="Yenidən sifariş verən müştərilərin payı." />
        <MetricRow label="Müraciətin seçilməsi" metric={metrics.proposalAcceptance} hint="Göndərilən müraciətlərdən neçəsi müştəri tərəfindən seçilib." />
        <div className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2.5 text-sm">
          <span className="inline-flex items-center gap-2 text-ink-soft">
            <ThumbsUp className="size-4 text-accent-600" /> Müştəri tövsiyələri
          </span>
          <span className="font-semibold">{metrics.recommendations.count ?? 0}</span>
        </div>
      </div>
      {anyMetric && stats.isDemoProfile && (
        <p className="text-xs leading-relaxed text-muted">
          <DemoBadge /> Bu göstəricilər nümayiş məqsədli nümunə dəyərlərdir, real platforma statistikası deyil.
        </p>
      )}
      {!stats.isDemoProfile && (
        <p className="text-xs leading-relaxed text-muted">Göstəricilər yalnız platformadakı real sifariş, mesaj və rəy məlumatlarından hesablanır. Heç bir rəqəm uydurulmur.</p>
      )}
    </div>
  )
}

const VERIF: Array<{ key: keyof User['verification']; label: string; icon: ReactNode }> = [
  { key: 'email', label: 'E-poçt', icon: <Mail className="size-4" /> },
  { key: 'phone', label: 'Telefon', icon: <Phone className="size-4" /> },
  { key: 'identity', label: 'Şəxsiyyət', icon: <Fingerprint className="size-4" /> },
  { key: 'payment', label: 'Ödəniş üsulu', icon: <CreditCard className="size-4" /> },
  { key: 'links', label: 'Peşəkar linklər', icon: <Link2 className="size-4" /> },
]

function stateText(s: VerificationState, key: string): { text: string; ok: boolean } {
  if (s === 'demo') return { text: 'Demo doğrulaması', ok: true }
  if (s === 'added') return { text: key === 'links' ? 'Əlavə edilib (təsdiqlənməyib)' : 'Əlavə edilib', ok: false }
  return { text: 'Təsdiqlənməyib', ok: false }
}

/** Doğrulama nişanları: yalnız doğrulama baş veribsə işarə göstərilir; demo doğrulamalar açıq şəkildə qeyd olunur */
export function VerificationList({ user, inline }: { user: User; inline?: boolean }) {
  if (inline) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {VERIF.map((v) => {
          const st = stateText(user.verification[v.key], v.key)
          return (
            <Tooltip key={v.key} content={`${v.label}: ${st.text}`}>
              <span tabIndex={0} aria-label={`${v.label}: ${st.text}`} className={cn('flex size-8 items-center justify-center rounded-lg border', st.ok ? 'border-accent-100 bg-accent-50 text-accent-700' : 'border-line bg-white text-muted/60')}>
                {v.icon}
              </span>
            </Tooltip>
          )
        })}
      </div>
    )
  }
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {VERIF.map((v) => {
        const st = stateText(user.verification[v.key], v.key)
        return (
          <li key={v.key} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
            <span className="inline-flex items-center gap-2.5 text-ink-soft">
              <span className={st.ok ? 'text-accent-700' : 'text-muted/60'}>{v.icon}</span>
              {v.label}
            </span>
            <span className={cn('inline-flex items-center gap-1 text-xs font-medium', st.ok ? 'text-accent-700' : 'text-muted')}>
              {st.ok && <BadgeCheck className="size-4" />}
              {st.text}
            </span>
          </li>
        )
      })}
      <li className="px-3.5 py-2 text-[11px] leading-relaxed text-muted">Prototipdə real şəxsiyyət yoxlaması aparılmır və dövlət sistemləri ilə inteqrasiya yoxdur.</li>
    </ul>
  )
}
