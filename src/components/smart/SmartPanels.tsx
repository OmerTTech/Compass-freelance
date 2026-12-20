import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Columns3, FileText, LayoutGrid, Send, Sparkles, Star, Zap } from 'lucide-react'
import { CompareModal } from '@/components/smart/CompareModal'
import { LinkedInMark, PartBars, ProofBadges, ReqChips, ScoreRing } from '@/components/smart/SmartBits'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Display'
import { errorMessage, toast } from '@/components/ui/Toast'
import { compareNarrative, jobQuery, scoreTalent, talentFacts, type TalentMatch } from '@/lib/smartmatch'
import { cn, fullName } from '@/lib/utils'
import { inviteToJob } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { Job, Proposal, User } from '@/types'

/* ------------------------------------------------------------------ */
/* Elan sahibi üçün: müraciətlərin Smart Match müqayisəsi              */
/* ------------------------------------------------------------------ */

export function ApplicantSmartPanel({ job, proposals, onChoose, onShortlist }: { job: Job; proposals: Proposal[]; onChoose: (p: Proposal) => void; onShortlist: (p: Proposal) => void }) {
  const db = useDB()
  const nav = useNavigate()
  const [compareOpen, setCompareOpen] = useState(false)
  const rows = useMemo(() => {
    const q = jobQuery(job)
    return proposals
      .filter((p) => !['withdrawn', 'rejected'].includes(p.status))
      .map((p) => {
        const u = db.users.find((x) => x.id === p.freelancerId)
        return u ? { p, m: scoreTalent(db, u, q) } : null
      })
      .filter((x): x is { p: Proposal; m: TalentMatch } => Boolean(x))
      .sort((a, b) => b.m.score - a.m.score)
  }, [db, job, proposals])
  const narrative = useMemo(() => compareNarrative(rows.slice(0, 3).map((r) => r.m)), [rows])
  if (rows.length < 2) return null
  const top = rows[0]
  const acceptTop = () => {
    if (top.p.status !== 'shortlisted') onShortlist(top.p)
    toast.success(`Tövsiyə qəbul edildi: ${fullName(top.m.user)} — ${top.m.score.toFixed(1)}%`, 'Qısa siyahıya əlavə olundu. Seçib ödənişə keçmək sizin qərarınızdır.')
    document.getElementById(`proposal-${top.p.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  return (
    <section className="mb-6 overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-accent-50" aria-labelledby="smart-apps">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
            <Sparkles className="size-3.5" aria-hidden /> Smart Match
          </p>
          <h3 id="smart-apps" className="text-lg font-bold">
            {rows.length} müraciət sübutlara görə müqayisə edildi
          </h3>
          <p className="text-sm text-ink-soft">Hamı eyni sabit büdcə ilə müraciət edib — fərq CV, LinkedIn, portfolio postları və rəylərdədir.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<Columns3 className="size-4" />} onClick={() => setCompareOpen(true)}>
            Yan-yana müqayisə
          </Button>
          <Button size="sm" variant="dark" icon={<Zap className="size-4" />} onClick={acceptTop}>
            Vaxtım yoxdur — tövsiyəni qəbul et
          </Button>
        </div>
      </div>
      <ol className="grid gap-3 p-5 pt-2 md:grid-cols-2 xl:grid-cols-4">
        {rows.slice(0, 4).map(({ p, m }, i) => {
          const why = narrative.find((n) => n.userId === m.user.id)
          return (
            <li key={p.id} className={cn('flex flex-col rounded-2xl border bg-white p-4 shadow-card', i === 0 ? 'border-accent-300 ring-1 ring-accent-200' : 'border-line')}>
              <div className="flex items-center gap-3">
                <ScoreRing score={m.score} size={60} label="" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-muted">#{i + 1}{i === 0 ? ' · tövsiyə' : ''}</p>
                  <button type="button" onClick={() => nav(`/freelancers/${m.user.id}`)} className="block w-full truncate text-left font-semibold text-ink hover:text-brand-700" title={fullName(m.user)}>
                    {fullName(m.user)}
                  </button>
                  {m.facts.isNew && <p className="text-xs font-medium text-brand-700">Yeni hesab</p>}
                </div>
              </div>
              <p className="mt-3 min-h-[2.5rem] text-sm text-ink-soft">{why?.text ?? (m.highlights.join(' · ') || 'Tələblərin bir hissəsinə sübut var')}</p>
              <div className="mt-2">
                <ProofBadges match={m} />
              </div>
              <div className="mt-auto flex gap-2 pt-3">
                <Button size="sm" variant={i === 0 ? 'primary' : 'outline'} block onClick={() => onChoose(p)} iconRight={<ArrowRight className="size-4" />}>
                  Seç
                </Button>
              </div>
            </li>
          )
        })}
      </ol>
      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} list={rows.slice(0, 3).map((r) => r.m)} onOpenProfile={(id) => nav(`/freelancers/${id}`)} />
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Profil səhifəsi: müştəriyə görə uyğunluq                            */
/* ------------------------------------------------------------------ */

export function ProfileMatchPanel({ freelancer }: { freelancer: User }) {
  const db = useDB()
  const { user, role } = useAuth()
  const facts = talentFacts(db, freelancer)
  const jobs = useMemo(() => (user && role === 'client' ? db.jobs.filter((j) => j.clientId === user.id && j.status === 'open') : []), [db, user, role])
  const scored = useMemo(() => jobs.map((j) => ({ job: j, m: scoreTalent(db, freelancer, jobQuery(j)) })).sort((a, b) => b.m.score - a.m.score), [db, jobs, freelancer])
  const best = scored[0]
  const applied = best ? db.proposals.find((p) => p.jobId === best.job.id && p.freelancerId === freelancer.id && p.status !== 'withdrawn') : undefined
  const invited = best ? db.invitations.some((i) => i.jobId === best.job.id && i.freelancerId === freelancer.id) : false
  const invite = () => {
    try {
      inviteToJob(user!.id, freelancer.id, best!.job.id, 'Salam! Smart Match profilinizi elanıma çox uyğun göstərdi.')
      toast.success('Dəvət göndərildi')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-accent-50 p-5" aria-labelledby="profile-smart">
      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
        <Sparkles className="size-3.5" aria-hidden /> Smart Match
      </p>
      {best ? (
        <>
          <h2 id="profile-smart" className="mt-1 font-semibold">
            Elanınıza uyğunluq
          </h2>
          <div className="mt-3 flex items-center gap-3">
            <ScoreRing score={best.m.score} size={72} />
            <Link to={`/jobs/${best.job.id}`} className="min-w-0 text-sm font-medium text-ink hover:text-brand-700">
              {best.job.title}
            </Link>
          </div>
          <div className="mt-3">
            <ReqChips match={best.m} />
          </div>
          <div className="mt-4">
            <PartBars parts={best.m.parts} compact />
          </div>
          <div className="mt-4 grid gap-2">
            {applied ? (
              <LinkButton to={`/jobs/${best.job.id}`} size="sm" iconRight={<ArrowRight className="size-4" />}>
                Müraciətinə bax
              </LinkButton>
            ) : (
              <Button size="sm" onClick={invite} disabled={invited} icon={<Send className="size-4" />}>
                {invited ? 'Dəvət göndərilib' : 'Elanıma dəvət et'}
              </Button>
            )}
          </div>
          {scored.length > 1 && (
            <ul className="mt-4 space-y-1 border-t border-line pt-3 text-xs">
              {scored.slice(1, 4).map((s) => (
                <li key={s.job.id} className="flex items-center justify-between gap-2">
                  <Link to={`/jobs/${s.job.id}`} className="truncate text-ink-soft hover:underline">
                    {s.job.title}
                  </Link>
                  <span className="font-bold tabular-nums">{s.m.score.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <h2 id="profile-smart" className="mt-1 font-semibold">
            Bacarıqların sübutu
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <ProofRow icon={<FileText className="size-4 text-brand-600" />} label="CV" value={facts.hasCv ? 'yüklənib' : '—'} ok={facts.hasCv} />
            <ProofRow icon={<LinkedInMark />} label="LinkedIn" value={facts.hasLinkedIn ? 'bağlıdır' : '—'} ok={facts.hasLinkedIn} />
            <ProofRow icon={<LayoutGrid className="size-4 text-accent-600" />} label="Portfolio postları" value={String(facts.portfolioCount)} ok={facts.portfolioCount > 0} />
            <ProofRow icon={<Star className="size-4 text-amber-500" />} label="Rəylər" value={facts.reviewCount ? `${facts.ratingAvg?.toFixed(1)}★ · ${facts.reviewCount}` : 'hələ yoxdur'} ok={facts.reviewCount > 0} />
          </ul>
          {facts.isNew && (facts.hasCv || facts.hasLinkedIn) && <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs text-ink-soft">Compass-da yenidir, amma təcrübəsi CV və LinkedIn-də təsdiqlənir — Smart Match bunu nəzərə alır.</p>}
          <LinkButton to={user && role === 'client' ? '/jobs/new' : '/smart'} size="sm" variant="secondary" block className="mt-4" icon={<Sparkles className="size-4" />}>
            {user && role === 'client' ? 'Elan yerləşdir — uyğunluğu gör' : 'Smart Match ilə uyğunluğu yoxla'}
          </LinkButton>
        </>
      )}
    </section>
  )
}

function ProofRow({ icon, label, value, ok }: { icon: ReactNode; label: string; value: string; ok: boolean }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-2 text-ink-soft">
        {icon} {label}
      </span>
      <span className={cn('font-semibold', ok ? 'text-ink' : 'text-muted')}>{value}</span>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Müştəri paneli: Smart Match tövsiyəsi                                */
/* ------------------------------------------------------------------ */

export function ClientSmartCard({ user }: { user: User }) {
  const db = useDB()
  const job = useMemo(() => db.jobs.filter((j) => j.clientId === user.id && j.status === 'open').sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0], [db, user])
  const top = useMemo(() => {
    if (!job) return []
    const q = jobQuery(job)
    const applicants = db.proposals.filter((p) => p.jobId === job.id && !['withdrawn', 'rejected'].includes(p.status)).map((p) => p.freelancerId)
    return applicants
      .map((id) => db.users.find((u) => u.id === id))
      .filter((u): u is User => Boolean(u))
      .map((u) => scoreTalent(db, u, q))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
  }, [db, job])
  return (
    <section className="overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-accent-50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
            <Sparkles className="size-3.5" aria-hidden /> Smart Match tövsiyəsi
          </p>
          <h2 className="text-lg font-bold">{job ? job.title : 'Ehtiyacınızı yazın — ən uyğun insanı tapaq'}</h2>
          <p className="text-sm text-ink-soft">{job ? 'Müraciət edənlər CV, LinkedIn və portfolio sübutlarına görə sıralanıb.' : 'Pul və reklam yox — bacarıq və keyfiyyət sıralayır.'}</p>
        </div>
        <LinkButton to={job ? `/jobs/${job.id}` : '/smart?mode=talent'} size="sm" iconRight={<ArrowRight className="size-4" />}>
          {job ? 'Müqayisəyə bax' : 'Smart Match'}
        </LinkButton>
      </div>
      {top.length > 0 && (
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {top.map((m, i) => (
            <li key={m.user.id} className={cn('flex items-center gap-3 rounded-2xl bg-white p-3 ring-1', i === 0 ? 'ring-accent-300' : 'ring-line')}>
              <ScoreRing score={m.score} size={52} label="" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Avatar user={m.user} size={22} />
                  <Link to={`/freelancers/${m.user.id}`} className="truncate text-sm font-semibold hover:text-brand-700">
                    {fullName(m.user)}
                  </Link>
                </div>
                <p className="truncate text-xs text-muted">{m.facts.isNew ? 'Yeni hesab · güclü CV' : m.highlights[0] ?? m.user.headline}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
