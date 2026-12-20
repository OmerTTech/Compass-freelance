import { BadgeCheck, Globe, Mail, MapPin, Star } from 'lucide-react'
import { QrCode } from '@/components/ui/QrCode'
import { CV_LABELS, type CvLang, type CvModel, type CvTemplate } from '@/lib/cvbuilder'
import { cn, formatDate } from '@/lib/utils'

/** Çapa hazır CV vərəqi (3 şablon, 2 dil) */
export function CvPaper({ cv, lang, template, verifyUrl }: { cv: CvModel; lang: CvLang; template: CvTemplate; verifyUrl: string }) {
  const L = CV_LABELS[lang]
  const ats = template === 'ats'
  const modern = template === 'modern'
  const H = ({ children }: { children: string }) => (
    <h3 className={cn('mb-2 mt-5 text-[11px] font-bold uppercase tracking-[0.14em]', modern ? 'text-brand-700' : 'text-ink', !ats && 'border-b border-line pb-1')}>{children}</h3>
  )
  return (
    <article className={cn('cv-paper mx-auto w-full max-w-[820px] bg-white text-[13.5px] leading-relaxed text-ink shadow-pop print:shadow-none', ats ? 'p-8 font-sans' : 'p-0')} aria-label="CV">
      <header className={cn(ats ? '' : modern ? 'bg-gradient-to-br from-brand-700 to-brand-500 p-8 text-white' : 'border-b-4 border-ink p-8')}>
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h2 className={cn('text-[28px] font-bold leading-tight tracking-tight', ats && 'text-[24px]')}>{cv.name}</h2>
            <p className={cn('mt-1 text-[15px]', modern ? 'text-white/85' : 'text-ink-soft')}>{cv.headline}</p>
            <p className={cn('mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]', modern ? 'text-white/80' : 'text-muted')}>
              {cv.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden /> {cv.city}
                </span>
              )}
              {cv.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="size-3.5" aria-hidden /> {cv.email}
                </span>
              )}
              {cv.links.slice(0, 2).map((l) => (
                <span key={l} className="inline-flex items-center gap-1">
                  <Globe className="size-3.5" aria-hidden /> {l.replace(/^https?:\/\//, '')}
                </span>
              ))}
              {cv.student && (
                <span className="inline-flex items-center gap-1">
                  {L.student}: {cv.student.university}
                  {cv.student.verified && <BadgeCheck className="size-3.5" aria-label="Demo doğrulama" />}
                </span>
              )}
            </p>
          </div>
          {!ats && (
            <div className={cn('shrink-0 rounded-xl p-1.5 text-center', modern ? 'bg-white' : 'border border-line')}>
              <QrCode value={verifyUrl} size={84} label="CV yoxlama QR kodu" />
              <p className="mt-1 font-mono text-[9.5px] text-ink">{cv.verifyCode}</p>
            </div>
          )}
        </div>
        {!ats && cv.stats.completed > 0 && (
          <div className={cn('mt-5 grid grid-cols-3 gap-3 text-center', modern ? 'text-white' : '')}>
            <div className={cn('rounded-xl px-2 py-2', modern ? 'bg-white/15' : 'bg-canvas')}>
              <p className="text-lg font-bold">{cv.stats.completed}</p>
              <p className="text-[11px] opacity-80">{L.completed}</p>
            </div>
            <div className={cn('rounded-xl px-2 py-2', modern ? 'bg-white/15' : 'bg-canvas')}>
              <p className="text-lg font-bold">{cv.stats.rating ? cv.stats.rating.toFixed(1) : '—'}</p>
              <p className="text-[11px] opacity-80">{L.rating}</p>
            </div>
            <div className={cn('rounded-xl px-2 py-2', modern ? 'bg-white/15' : 'bg-canvas')}>
              <p className="text-lg font-bold">{cv.stats.onTime !== undefined ? `${Math.round(cv.stats.onTime * 100)}%` : '—'}</p>
              <p className="text-[11px] opacity-80">{L.onTime}</p>
            </div>
          </div>
        )}
      </header>

      <div className={cn(ats ? '' : 'grid gap-x-8 p-8 sm:grid-cols-[minmax(0,1fr)_210px]')}>
        <div className="min-w-0">
          {cv.summary && (
            <>
              <H>{L.summary}</H>
              <p className="text-ink-soft">{cv.summary}</p>
            </>
          )}
          {cv.verifiedWork.length > 0 && (
            <>
              <H>{L.verified}</H>
              <ul className="space-y-2.5">
                {cv.verifiedWork.map((w) => (
                  <li key={w.id}>
                    <p className="flex flex-wrap items-center gap-x-2 font-semibold">
                      {!ats && <BadgeCheck className="size-4 text-accent-600" aria-label="Compass-da təsdiqlənib" />}
                      {w.title}
                    </p>
                    <p className="text-[12.5px] text-muted">
                      {w.category} · {w.client} · {formatDate(w.date)}
                      {w.rating ? ` · ${w.rating}★` : ''}
                      {w.onTime ? ` · ${L.onTimeShort}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
          {cv.experience.length > 0 && (
            <>
              <H>{L.experience}</H>
              <ul className="space-y-2.5">
                {cv.experience.map((e) => (
                  <li key={`${e.title}${e.company}`}>
                    <p className="font-semibold">
                      {e.title} — {e.company}
                    </p>
                    <p className="text-[12.5px] text-muted">{e.period}</p>
                    {e.description && <p className="text-ink-soft">{e.description}</p>}
                  </li>
                ))}
              </ul>
            </>
          )}
          {cv.portfolio.length > 0 && (
            <>
              <H>{L.portfolio}</H>
              <ul className="space-y-1">
                {cv.portfolio.map((p) => (
                  <li key={p.title}>
                    <b>{p.title}</b> <span className="text-muted">· {p.type}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {cv.quotes.length > 0 && !ats && (
            <>
              <H>{L.quotes}</H>
              {cv.quotes.map((q) => (
                <blockquote key={q.text} className="mb-2 border-l-2 border-accent-400 pl-3 text-ink-soft">
                  “{q.text}”
                  <footer className="mt-0.5 flex items-center gap-1 text-[12px] text-muted">
                    — {q.author} · {q.rating}
                    <Star className="size-3 fill-current text-amber-400" aria-hidden />
                  </footer>
                </blockquote>
              ))}
            </>
          )}
        </div>
        <div className="min-w-0">
          <H>{L.skills}</H>
          <ul className="space-y-1">
            {cv.skills.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-2">
                <span>{s.name}</span>
                {!ats && s.evidence > 0 && (
                  <span className={cn('rounded px-1.5 text-[10.5px] font-semibold', s.verified ? 'bg-accent-50 text-accent-800' : 'bg-canvas text-muted')}>
                    {s.evidence} {L.evidence}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {cv.education.length > 0 && (
            <>
              <H>{L.education}</H>
              {cv.education.map((e) => (
                <p key={e.school} className="mb-1.5">
                  <b>{e.school}</b>
                  <span className="block text-[12.5px] text-muted">
                    {e.degree} · {e.period}
                  </span>
                </p>
              ))}
            </>
          )}
          <H>{L.languages}</H>
          <p className="text-ink-soft">{cv.languages.join(', ')}</p>
          {cv.certificates.length > 0 && (
            <>
              <H>{L.certificates}</H>
              <ul className="space-y-1 text-ink-soft">
                {cv.certificates.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      {!ats && (
        <footer className="border-t border-line px-8 py-3 text-[11px] text-muted">
          {L.verifyHint}: <span className="font-mono">{cv.verifyCode}</span>
        </footer>
      )}
    </article>
  )
}
