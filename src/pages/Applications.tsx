import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlarmClock, ArrowRight, CalendarCheck, CheckCircle2, CircleSlash, Hourglass, Inbox, Lightbulb, PlayCircle, Undo2 } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { Badge, EmptyState, Notice, SectionHeader, Stat } from '@/components/ui/Display'
import { Modal } from '@/components/ui/Overlay'
import { Tabs } from '@/components/ui/Tabs'
import { toast, errorMessage } from '@/components/ui/Toast'
import { MatchRing } from '@/components/marketplace/Match'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { ACTIVE_STATUSES, APP_STATUS_LABEL, REJECT_LABEL, expireOverdue, simulateEmployerStep, withdrawApplication } from '@/store/actions2'
import { matchVacancy } from '@/lib/matching'
import { cn, formatDate, formatDateTime, timeAgo } from '@/lib/utils'
import type { ApplicationStatus, VacancyApplication } from '@/types'

const COLUMNS: { id: string; title: string; statuses: ApplicationStatus[]; icon: typeof Inbox }[] = [
  { id: 'sent', title: 'Göndərildi', statuses: ['sent'], icon: Inbox },
  { id: 'viewed', title: 'Baxıldı', statuses: ['viewed', 'shortlisted'], icon: Hourglass },
  { id: 'interview', title: 'Müsahibə', statuses: ['interview', 'offer'], icon: CalendarCheck },
  { id: 'done', title: 'Nəticə', statuses: ['hired', 'rejected', 'expired', 'withdrawn'], icon: CheckCircle2 },
]

const PROPOSAL_LABEL: Record<string, string> = { submitted: 'Göndərildi', viewed: 'Baxıldı', shortlisted: 'Qısa siyahı', accepted: 'Seçildi', rejected: 'Seçilmədi', withdrawn: 'Geri götürüldü' }

export default function Applications() {
  usePageTitle('Müraciətlərim')
  const db = useDB()
  const { user } = useAuth()
  const [tab, setTab] = useState<'vacancies' | 'gigs'>('vacancies')
  const [open, setOpen] = useState<VacancyApplication | null>(null)

  useEffect(() => {
    const n = expireOverdue()
    if (n) toast.info(`${n} müraciət cavabsız qaldı`, '7 gün zəmanəti işə düşdü — işəgötürənlərin reytinqi azaldı.')
  }, [])

  const mine = useMemo(() => db.applications.filter((a) => a.userId === user?.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [db, user])
  const proposals = useMemo(() => db.proposals.filter((p) => p.freelancerId === user?.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [db, user])
  if (!user) return null

  const responded = mine.filter((a) => a.timeline.some((e) => e.by === 'employer')).length
  const interviews = mine.filter((a) => a.timeline.some((e) => e.status === 'interview')).length
  const firstResponse = mine
    .map((a) => {
      const e = a.timeline.find((x) => x.by === 'employer')
      return e ? (new Date(e.at).getTime() - new Date(a.createdAt).getTime()) / 86400000 : undefined
    })
    .filter((x): x is number => x !== undefined)
  const avgDays = firstResponse.length ? (firstResponse.reduce((a, b) => a + b, 0) / firstResponse.length).toFixed(1) : '—'

  return (
    <div className="page py-8">
      <SectionHeader
        eyebrow="Müraciət izləmə"
        title="Müraciətlərim"
        description="Hər müraciətin yolu şəffafdır. İşəgötürən 7 gün ərzində cavab verməlidir — cavab olmasa müraciət avtomatik bağlanır və onun reytinqi düşür."
        action={<LinkButton to="/vacancies" iconRight={<ArrowRight className="size-4" />}>Vakansiyalar</LinkButton>}
      />
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <Stat label="Ümumi müraciət" value={mine.length + proposals.length} />
        <Stat label="Cavab dərəcəsi" value={mine.length ? `${Math.round((responded / mine.length) * 100)}%` : '—'} tone="brand" />
        <Stat label="Müsahibəyə dəvət" value={interviews} tone="success" />
        <Stat label="Orta ilk cavab" value={`${avgDays} gün`} />
      </div>

      <Tabs
        className="mt-6"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'vacancies', label: 'Vakansiyalar', count: mine.length },
          { value: 'gigs', label: 'Frilans müraciətlər', count: proposals.length },
        ]}
      />

      {tab === 'vacancies' && (
        <>
          {!mine.length ? (
            <EmptyState className="mt-6" icon={<Inbox className="size-6" />} title="Hələ vakansiyaya müraciət etməmisiniz" description="Canlı CV ilə bir kliklə müraciət edin." action={<LinkButton to="/vacancies">Vakansiyalara bax</LinkButton>} />
          ) : (
            <div className="mt-6 grid gap-4 lg:grid-cols-4">
              {COLUMNS.map((col) => {
                const items = mine.filter((a) => col.statuses.includes(a.status))
                return (
                  <section key={col.id} className="min-w-0 rounded-2xl bg-canvas p-3" aria-label={col.title}>
                    <h2 className="flex items-center justify-between px-1 pb-2 text-sm font-semibold text-ink">
                      <span className="flex items-center gap-1.5">
                        <col.icon className="size-4 text-muted" aria-hidden /> {col.title}
                      </span>
                      <span className="rounded-full bg-white px-2 text-xs text-muted">{items.length}</span>
                    </h2>
                    <div className="space-y-2">
                      {items.map((a) => (
                        <AppCard key={a.id} a={a} onOpen={() => setOpen(a)} />
                      ))}
                      {!items.length && <p className="px-1 py-4 text-center text-xs text-muted">Boşdur</p>}
                    </div>
                  </section>
                )
              })}
            </div>
          )}
        </>
      )}

      {tab === 'gigs' && (
        <div className="mt-6 space-y-2">
          {!proposals.length && <EmptyState icon={<Inbox className="size-6" />} title="Frilans müraciət yoxdur" action={<LinkButton to="/jobs?lane=starter">İlk gəlir zolağı</LinkButton>} />}
          {proposals.map((p) => {
            const job = db.jobs.find((j) => j.id === p.jobId)
            return (
              <Link key={p.id} to={`/jobs/${p.jobId}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 hover:border-brand-300">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{job?.title ?? 'İş elanı'}</span>
                  <span className="text-xs text-muted">
                    {job?.budget} AZN · {timeAgo(p.createdAt)}
                  </span>
                </span>
                <Badge tone={p.status === 'accepted' ? 'success' : p.status === 'rejected' ? 'danger' : 'brand'}>{PROPOSAL_LABEL[p.status] ?? p.status}</Badge>
              </Link>
            )
          })}
        </div>
      )}

      <Notice tone="info" className="mt-6" title="Demo idarəetmə">
        İşəgötürən cavabını görmək üçün kartdakı "▶" düyməsi ilə növbəti addımı simulyasiya edə bilərsiniz.
      </Notice>
      {open && <TimelineModal a={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

function AppCard({ a, onOpen }: { a: VacancyApplication; onOpen: () => void }) {
  const db = useDB()
  const v = db.vacancies.find((x) => x.id === a.vacancyId)
  const daysLeft = Math.ceil((new Date(a.respondBy).getTime() - Date.now()) / 86400000)
  const active = ACTIVE_STATUSES.includes(a.status)
  const last = a.timeline[a.timeline.length - 1]
  const awaiting = a.status === 'sent' || a.status === 'viewed'
  return (
    <article className="rounded-xl border border-line bg-white p-3 shadow-sm">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div className="flex items-start gap-2">
          <MatchRing score={a.matchScore} size={40} />
          <span className="min-w-0">
            <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{v?.title}</span>
            <span className="block truncate text-xs text-muted">{v?.company}</span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge tone={a.status === 'hired' || a.status === 'offer' ? 'success' : a.status === 'rejected' || a.status === 'expired' ? 'danger' : 'brand'}>{APP_STATUS_LABEL[a.status]}</Badge>
          {awaiting && (
            <span className={cn('inline-flex items-center gap-1 text-xs', daysLeft <= 2 ? 'text-danger' : 'text-muted')}>
              <AlarmClock className="size-3.5" aria-hidden /> {daysLeft > 0 ? `${daysLeft} gün qalıb` : 'vaxt bitir'}
            </span>
          )}
        </div>
        {a.status === 'interview' && a.interviewAt && <p className="mt-2 text-xs font-medium text-accent-800">Müsahibə: {formatDateTime(a.interviewAt)}</p>}
        {a.status === 'rejected' && a.rejectReason && (
          <p className="mt-2 flex gap-1.5 text-xs text-ink-soft">
            <Lightbulb className="size-3.5 shrink-0 text-warn" aria-hidden /> Səbəb: {REJECT_LABEL[a.rejectReason]} — növbəti addıma baxın
          </p>
        )}
        {a.status === 'expired' && <p className="mt-2 text-xs text-ink-soft">{last.note}</p>}
      </button>
      {active && (
        <div className="mt-2 flex gap-1 border-t border-line pt-2">
          {a.status !== 'offer' && (
            <button type="button" onClick={() => simulateEmployerStep(a.id)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-brand-700 hover:bg-brand-50" title="Demo: işəgötürənin növbəti addımı">
              <PlayCircle className="size-3.5" aria-hidden /> İşəgötürən
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              try {
                withdrawApplication(a.id, a.userId)
              } catch (e) {
                toast.error(errorMessage(e))
              }
            }}
            className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-ink/5"
          >
            <Undo2 className="size-3.5" aria-hidden /> Geri götür
          </button>
        </div>
      )}
    </article>
  )
}

function TimelineModal({ a, onClose }: { a: VacancyApplication; onClose: () => void }) {
  const db = useDB()
  const { user } = useAuth()
  const fresh = db.applications.find((x) => x.id === a.id) ?? a
  const v = db.vacancies.find((x) => x.id === fresh.vacancyId)!
  const match = user ? matchVacancy(db, user, v) : undefined
  return (
    <Modal open onClose={onClose} title={v.title} description={`${v.company} · cavab zəmanəti: ${formatDate(fresh.respondBy)}`} size="lg" footer={<LinkButton to={`/vacancies/${v.id}`}>Vakansiyaya keç</LinkButton>}>
      <ol className="relative space-y-4 border-l border-line pl-5">
        {fresh.timeline.map((e, i) => (
          <li key={i}>
            <span className={cn('absolute -left-[7px] mt-1 size-3 rounded-full', e.status === 'rejected' || e.status === 'expired' ? 'bg-danger' : e.by === 'system' ? 'bg-warn' : 'bg-brand-500')} />
            <p className="text-sm font-semibold text-ink">
              {APP_STATUS_LABEL[e.status]} <span className="font-normal text-muted">· {e.by === 'employer' ? 'işəgötürən' : e.by === 'system' ? 'sistem' : 'siz'}</span>
            </p>
            <p className="text-xs text-muted">{formatDateTime(e.at)}</p>
            {e.note && <p className="mt-1 text-sm text-ink-soft">{e.note}</p>}
          </li>
        ))}
      </ol>
      {(fresh.status === 'rejected' || fresh.status === 'expired') && match && match.gaps.length > 0 && (
        <div className="mt-5 rounded-2xl bg-canvas p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <CircleSlash className="size-4 text-muted" aria-hidden /> Növbəti dəfə şansını artır
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            {match.gaps.slice(0, 3).map((g) => (
              <li key={g.label}>
                • {g.action} <b className="text-accent-700">(+{g.gain}%)</b>
              </li>
            ))}
          </ul>
        </div>
      )}
      {fresh.status !== 'withdrawn' && ACTIVE_STATUSES.includes(fresh.status) && fresh.status !== 'offer' && (
        <Button
          variant="soft"
          className="mt-4"
          icon={<PlayCircle className="size-4" />}
          onClick={() => {
            simulateEmployerStep(fresh.id)
            toast.info('Demo: işəgötürən cavab verdi')
          }}
        >
          Demo: işəgötürənin növbəti addımı
        </Button>
      )}
    </Modal>
  )
}
