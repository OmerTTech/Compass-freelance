import { ArrowUpRight, Check, Sparkles, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { MatchResult } from '@/lib/matching'
import { cn } from '@/lib/utils'

const TONE = {
  success: { ring: '#04D492', text: 'text-accent-700', bg: 'bg-accent-50' },
  brand: { ring: '#3683FF', text: 'text-brand-700', bg: 'bg-brand-50' },
  warn: { ring: '#F59E0B', text: 'text-amber-700', bg: 'bg-amber-50' },
} as const

export function tone(score: number): keyof typeof TONE {
  return score >= 75 ? 'success' : score >= 50 ? 'brand' : 'warn'
}

/** Dairəvi uyğunluq göstəricisi */
export function MatchRing({ score, size = 52, label = true }: { score: number; size?: number; label?: boolean }) {
  const t = TONE[tone(score)]
  const r = size / 2 - 5
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`Uyğunluq ${score}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E8EEF6" strokeWidth={5} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={t.ring} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <span className={cn('absolute text-[13px] font-bold', t.text)}>{score}%</span>
      {label && <span className="sr-only">uyğunluq</span>}
    </div>
  )
}

/** Səbəblər + boşluq bağlayıcı ("X% olmaq üçün") */
export function MatchExplain({ match, compact }: { match: MatchResult; compact?: boolean }) {
  const t = TONE[tone(match.score)]
  return (
    <div className={cn('rounded-2xl border border-line bg-white', compact ? 'p-4' : 'p-5')}>
      <div className="flex items-center gap-4">
        <MatchRing score={match.score} size={compact ? 52 : 64} />
        <div className="min-w-0">
          <p className="font-semibold text-ink">Sənə {match.score}% uyğundur</p>
          {match.potential > match.score && (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
              <TrendingUp className="size-4 text-accent-600" aria-hidden /> {match.gaps.length} addımla <b className={t.text}>{match.potential}%</b> ola bilər
            </p>
          )}
        </div>
      </div>
      {match.reasons.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {match.reasons.slice(0, compact ? 3 : 5).map((r) => (
            <li key={r} className="flex gap-2 text-ink-soft">
              <Check className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden /> {r}
            </li>
          ))}
        </ul>
      )}
      {match.gaps.length > 0 && (
        <div className="mt-4 rounded-xl bg-canvas p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Sparkles className="size-3.5 text-brand-600" aria-hidden /> Boşluq bağlayıcı
          </p>
          <ul className="space-y-2 text-sm">
            {match.gaps.slice(0, compact ? 2 : 4).map((g) => (
              <li key={g.label} className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-medium text-ink">{g.label}</span>
                  <span className="block text-muted">
                    {g.link ? (
                      <Link to={g.link} className="inline-flex items-center gap-0.5 text-brand-700 hover:underline">
                        {g.action} <ArrowUpRight className="size-3.5" aria-hidden />
                      </Link>
                    ) : (
                      g.action
                    )}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-accent-50 px-1.5 py-0.5 text-xs font-bold text-accent-700">+{g.gain}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
