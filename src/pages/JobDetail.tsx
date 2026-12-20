import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Columns3,
  Eye,
  LayoutList,
  Lock,
  MapPin,
  MessageSquare,
  Pencil,
  Scale,
  Send,
  Sparkles,
  Star,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { AttachmentChip, AttachmentUploader } from '@/components/forms/Uploaders'
import { ApplicantSmartPanel } from '@/components/smart/SmartPanels'
import { openProfile } from '@/components/marketplace/ProfileDrawer'
import { JobStatusBadge, ProposalStatusBadge } from '@/components/marketplace/StatusBadge'
import { TermsCard, TermsEditor } from '@/components/orders/Terms'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, DemoBadge, EmptyState, Notice, RatingInline } from '@/components/ui/Display'
import { Checkbox, Field, Input, Select, TagInput, Textarea } from '@/components/ui/Form'
import { confirm, Modal } from '@/components/ui/Overlay'
import { StoredImage } from '@/components/ui/StoredImage'
import { Segmented } from '@/components/ui/Tabs'
import { errorMessage, toast } from '@/components/ui/Toast'
import { categoryLabel } from '@/config/categories'
import { CITIES, findCity } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { rankProposals, sortProposals, type ProposalSort, type RankedProposal } from '@/lib/ranking'
import { freelancerConsentText, STANDARD_TERMS, termsSummary, TERMS_MODE_LABEL } from '@/lib/terms'
import { cn, DELIVERY_LABELS, formatDate, formatMoney, fullName, timeAgo } from '@/lib/utils'
import { ensureConversation, markProposalsViewed, recordJobView, setJobStatus, setProposalStatus, simulateProposals, submitProposal, switchRole, updateJob } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { AgreementTerms, Attachment, DeliveryType, Job, Proposal } from '@/types'

export default function JobDetail() {
  const { id } = useParams()
  const db = useDB()
  const { user, role } = useAuth()
  const nav = useNavigate()
  const job = db.jobs.find((j) => j.id === id)
  usePageTitle(job?.title ?? 'İş elanı')
  const client = db.users.find((u) => u.id === job?.clientId)
  const isOwner = Boolean(user && job && user.id === job.clientId)
  const proposals = useMemo(() => db.proposals.filter((p) => p.jobId === id), [db, id])
  const mine = user ? proposals.find((p) => p.freelancerId === user.id && p.status !== 'withdrawn') : undefined
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    if (!job) return
    recordJobView(job.id)
    if (user && job.clientId === user.id) markProposalsViewed(job.id, user.id)
  }, [job?.id, user?.id, proposals.length]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!job) {
    return (
      <div className="page py-16">
        <EmptyState title="Elan tapılmadı" description="Bu elan silinmiş ola bilər." action={<LinkButton to="/jobs">Elanlara qayıt</LinkButton>} />
      </div>
    )
  }
  const daysLeft = job.deadline ? Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000) : undefined
  const activeCount = proposals.filter((p) => p.status !== 'withdrawn').length

  return (
    <div className="page py-8">
      <button type="button" onClick={() => nav(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Geri
      </button>
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <header className="card p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">{categoryLabel(job.categoryId, job.subcategoryId)}</span>
              <JobStatusBadge status={job.status} />
              {job.isDemo && <DemoBadge />}
              <span className="text-muted">
                {timeAgo(job.createdAt)} · <Eye className="inline size-3.5" /> {job.views} baxış
              </span>
            </div>
            <h1 className="mt-3 text-balance text-2xl font-bold tracking-tight sm:text-3xl">{job.title}</h1>
            <div className="mt-5 grid gap-3 sm:grid-cols-4">
              <InfoTile icon={<Wallet className="size-4" />} label="Sabit büdcə" value={formatMoney(job.budget)} />
              <InfoTile icon={<CalendarDays className="size-4" />} label="Son tarix" value={job.deadline ? `${formatDate(job.deadline)}${daysLeft !== undefined ? ` (${daysLeft > 0 ? `${daysLeft} gün` : 'bitib'})` : ''}` : '—'} />
              <InfoTile icon={<MapPin className="size-4" />} label="İş forması" value={job.deliveryType === 'online' ? 'Onlayn' : `${DELIVERY_LABELS[job.deliveryType]} · ${job.city ?? ''}${job.district && job.district !== 'Mərkəz' ? `, ${job.district}` : ''}`} />
              <InfoTile icon={<Users className="size-4" />} label="Müraciətlər" value={String(activeCount)} />
            </div>
            <h2 className="mt-6 font-semibold">Təsvir</h2>
            <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{job.description}</p>
            {job.requirements.length > 0 && (
              <>
                <h2 className="mt-6 font-semibold">Strukturlaşdırılmış tələblər</h2>
                <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {job.requirements.map((r) => (
                    <div key={r.questionId} className="flex justify-between gap-3 border-b border-line/70 py-2 text-sm">
                      <dt className="text-muted">{r.label}</dt>
                      <dd className="text-right font-medium">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </header>

          {isOwner ? (
            <OwnerApplications job={job} proposals={proposals} />
          ) : (
            <FreelancerApplySection job={job} mine={mine} role={role} loggedIn={Boolean(user)} />
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Müştəri</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar user={client} size={44} />
              <div className="min-w-0">
                <p className="font-semibold">{fullName(client)}</p>
                <p className="text-sm text-muted">{client?.headline}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
              {client?.city && (
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 text-muted" /> {client.city} (təxmini)
                </li>
              )}
              <li className="flex items-center gap-2">
                <CheckCircle2 className={cn('size-4', client?.verification.payment !== 'none' ? 'text-accent-600' : 'text-muted')} /> Ödəniş üsulu: {client?.verification.payment !== 'none' ? 'demo doğrulaması' : 'əlavə edilməyib'}
              </li>
              <li className="flex items-center gap-2">
                <Users className="size-4 text-muted" /> {db.jobs.filter((j) => j.clientId === client?.id).length} elan yerləşdirib
              </li>
            </ul>
            {user && !isOwner && client && (
              <Button
                variant="secondary"
                block
                className="mt-4"
                icon={<MessageSquare className="size-4" />}
                onClick={() => {
                  try {
                    nav(`/messages/${ensureConversation(user.id, client.id, { jobId: job.id })}`)
                  } catch (e) {
                    toast.error(errorMessage(e))
                  }
                }}
              >
                Sual ver
              </Button>
            )}
          </div>
          {isOwner && (
            <div className="card space-y-2 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Elanı idarə et</p>
              <Button variant="secondary" block icon={<Pencil className="size-4" />} onClick={() => setEditOpen(true)} disabled={job.status === 'hired'}>
                Elanı redaktə et
              </Button>
              {job.status === 'open' ? (
                <Button
                  variant="danger"
                  block
                  icon={<Lock className="size-4" />}
                  onClick={async () => {
                    if (await confirm({ title: 'Elan bağlansın?', description: 'Yeni müraciət qəbul edilməyəcək, gözləyən müraciətlər “Seçilmədi” statusuna keçəcək.', confirmLabel: 'Bağla', tone: 'danger' })) {
                      setJobStatus(job.id, user!.id, 'closed')
                      toast.success('Elan bağlandı')
                    }
                  }}
                >
                  Elanı bağla
                </Button>
              ) : job.status === 'closed' ? (
                <Button variant="secondary" block onClick={() => { setJobStatus(job.id, user!.id, 'open'); toast.success('Elan yenidən açıldı') }}>
                  Elanı yenidən aç
                </Button>
              ) : (
                <p className="text-sm text-muted">Freelancer seçilib — sifarişi idarə paneldən izləyin.</p>
              )}
            </div>
          )}
          <Notice tone="success" icon={<Scale className="size-4" />} title="Qiymət yarışı yoxdur">
            Büdcə sabitdir — müraciətlər keyfiyyət, yanaşma və şərtlərə görə müqayisə olunur.
          </Notice>
        </aside>
      </div>
      {isOwner && editOpen && <EditJobModal job={job} hasApplications={activeCount > 0} onClose={() => setEditOpen(false)} />}
    </div>
  )
}

function InfoTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-canvas px-3 py-2.5">
      <p className="inline-flex items-center gap-1.5 text-xs text-muted">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Müştəri: müraciətlərin müqayisəsi                                   */
/* ------------------------------------------------------------------ */

function OwnerApplications({ job, proposals }: { job: Job; proposals: Proposal[] }) {
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()
  const [sort, setSort] = useState<ProposalSort>('recommended')
  const [view, setView] = useState<'cards' | 'table'>('cards')
  const [hideRejected, setHideRejected] = useState(true)
  const ranked = useMemo(() => sortProposals(rankProposals(db, job, proposals), sort), [db, job, proposals, sort])
  const shown = ranked.filter((r) => r.proposal.status !== 'withdrawn' && (!hideRejected || r.proposal.status !== 'rejected'))

  const simulate = () => {
    try {
      const n = simulateProposals(job.id)
      if (n) toast.success(`${n} demo müraciət əlavə edildi`, 'Hamısı eyni büdcə ilə — fərq keyfiyyətdədir.')
      else toast.info('Simulyasiya üçün yeni freelancer qalmayıb')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  const choose = (p: Proposal) => nav(`/checkout?proposal=${p.id}`)
  const act = (p: Proposal, status: 'shortlisted' | 'rejected' | 'viewed') => {
    setProposalStatus(p.id, user!.id, status)
    toast.success(status === 'shortlisted' ? 'Qısa siyahıya əlavə edildi' : status === 'rejected' ? 'Müraciət seçilmədi kimi qeyd olundu' : 'Qısa siyahıdan çıxarıldı')
  }
  const message = (p: Proposal) => nav(`/messages/${ensureConversation(user!.id, p.freelancerId, { jobId: job.id })}`)

  return (
    <section aria-labelledby="apps-title">
      <ApplicantSmartPanel job={job} proposals={shown.map((r) => r.proposal)} onChoose={choose} onShortlist={(p) => act(p, 'shortlisted')} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="apps-title" className="text-xl font-bold">
            Müraciətlər ({shown.length})
          </h2>
          <p className="text-sm text-muted">Hamı {formatMoney(job.budget)} sabit büdcə ilə müraciət edib — seçimi keyfiyyətə görə edin. Smart Match tövsiyə edir, son qərar sizindir.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Sıralama" value={sort} onChange={(e) => setSort(e.target.value as ProposalSort)} className="h-10 w-52 py-1.5 text-sm">
            <option value="recommended">Tövsiyə olunan</option>
            <option value="rating">Ən yüksək reytinq</option>
            <option value="fastest">Ən tez təhvil</option>
            <option value="new">Yeni freelancerlər</option>
          </Select>
          <Segmented
            value={view}
            onChange={setView}
            items={[
              { value: 'cards', label: 'Kartlar', icon: <LayoutList className="size-4" /> },
              { value: 'table', label: 'Müqayisə', icon: <Columns3 className="size-4" /> },
            ]}
          />
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Checkbox label="Seçilməyənləri gizlət" checked={hideRejected} onChange={(e) => setHideRejected(e.target.checked)} />
        {job.status === 'open' && (
          <Button variant="outline" size="sm" icon={<Sparkles className="size-4" />} onClick={simulate}>
            Demo: freelancer müraciətlərini simulyasiya et
          </Button>
        )}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="Hələ müraciət yoxdur"
          description="Freelancerlər elanınızı görür. Demo zamanı gözləməmək üçün müraciətləri simulyasiya edə bilərsiniz."
          action={job.status === 'open' ? <Button onClick={simulate} icon={<Sparkles className="size-4" />}>Müraciətləri simulyasiya et</Button> : undefined}
        />
      ) : view === 'cards' ? (
        <div className="space-y-4">
          {shown.map((r) => (
            <ApplicationCard key={r.proposal.id} r={r} job={job} onChoose={choose} onAct={act} onMessage={message} />
          ))}
        </div>
      ) : (
        <ComparisonTable rows={shown} job={job} onChoose={choose} />
      )}
    </section>
  )
}

function ApplicationCard({ r, job, onChoose, onAct, onMessage }: { r: RankedProposal; job: Job; onChoose: (p: Proposal) => void; onAct: (p: Proposal, s: 'shortlisted' | 'rejected' | 'viewed') => void; onMessage: (p: Proposal) => void }) {
  const db = useDB()
  const p = r.proposal
  const f = r.freelancer
  const portfolio = db.portfolio.filter((x) => p.portfolioIds.includes(x.id))
  const open = job.status === 'open' && !['accepted', 'rejected'].includes(p.status)
  return (
    <article id={`proposal-${p.id}`} className={cn('card scroll-mt-24 overflow-hidden', p.status === 'shortlisted' && 'ring-2 ring-accent-400', p.status === 'accepted' && 'ring-2 ring-brand-400')}>
      <div className="flex flex-wrap items-start gap-4 border-b border-line p-5">
        <button type="button" onClick={() => f && openProfile(f.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`${fullName(f)} — profil statistikası`}>
          <Avatar user={f} size={48} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-ink hover:text-brand-700">{fullName(f)}</span>
              {r.stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
              {f?.isDemoProfile && <DemoBadge />}
              {p.simulated && <Badge tone="warn">Simulyasiya</Badge>}
            </div>
            <p className="truncate text-sm text-muted">{f?.headline}</p>
            <RatingInline avg={r.stats.ratingAvg} count={r.stats.reviewCount} isNew={r.stats.isNew} className="text-xs" />
          </div>
        </button>
        <div className="text-right">
          <ProposalStatusBadge status={p.status} />
          <p className="mt-2 text-sm text-muted">Təhvil</p>
          <p className="text-lg font-bold">{p.deliveryDays} gün</p>
        </div>
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4 text-sm">
          <p className="leading-relaxed text-ink-soft">{p.intro}</p>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">İş yanaşması</p>
            <p className="leading-relaxed text-ink-soft">{p.approach}</p>
          </div>
          <div className="rounded-xl border border-accent-100 bg-accent-50/60 p-3.5">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent-800">Keyfiyyət standartı</p>
            <p className="leading-relaxed text-ink-soft">{p.qualityDescription}</p>
          </div>
          {(p.attachments.length > 0 || p.links.length > 0) && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Nümunə və linklər</p>
              <div className="flex flex-wrap gap-2">
                {p.attachments.map((a) => (
                  <AttachmentChip key={a.id} a={a} />
                ))}
                {p.links.map((l) => (
                  <a key={l} href={l} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-xl border border-line px-3 py-2 text-sm font-medium text-brand-700 hover:border-brand-300">
                    {l.replace(/^https?:\/\//, '').slice(0, 40)}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Daxildir</p>
            <ul className="space-y-1.5 text-sm">
              {p.scopeIncluded.map((s) => (
                <li key={s} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-600" /> {s}
                </li>
              ))}
            </ul>
          </div>
          <TermsCard terms={p.terms} title="Təklif etdiyi şərt" />
          {portfolio.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Portfolio nümunəsi</p>
              <div className="flex gap-2">
                {portfolio.map((x) => (
                  <Link key={x.id} to={`/freelancers/${p.freelancerId}?tab=portfolio`} className="w-28 overflow-hidden rounded-lg border border-line" title={x.title}>
                    <StoredImage src={x.images[0]} alt={x.title} className="aspect-[16/10] w-full object-cover" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {(r.reasons.length > 0 || r.badges.length > 0) && (
        <div className="flex flex-wrap gap-1.5 border-t border-line bg-canvas/60 px-5 py-3">
          {r.badges.map((b) => (
            <Badge key={b} tone="brand">
              {b}
            </Badge>
          ))}
          {r.reasons.map((x) => (
            <Badge key={x} tone="outline">
              {x}
            </Badge>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line p-4">
        {open && (
          <Button onClick={() => onChoose(p)} icon={<Check className="size-4" />}>
            Seç və razılaşmaya keç
          </Button>
        )}
        {open && p.status !== 'shortlisted' && (
          <Button variant="secondary" onClick={() => onAct(p, 'shortlisted')} icon={<Star className="size-4" />}>
            Qısa siyahıya sal
          </Button>
        )}
        {open && p.status === 'shortlisted' && (
          <Button variant="secondary" onClick={() => onAct(p, 'viewed')}>
            Qısa siyahıdan çıxar
          </Button>
        )}
        <Button variant="ghost" onClick={() => onMessage(p)} icon={<MessageSquare className="size-4" />}>
          Mesaj
        </Button>
        {open && (
          <Button variant="ghost" className="ml-auto !text-danger" onClick={() => onAct(p, 'rejected')} icon={<X className="size-4" />}>
            Seçmə
          </Button>
        )}
        {p.status === 'accepted' && <p className="text-sm font-medium text-brand-700">Bu müraciət seçilib — sifariş idarə panelindədir.</p>}
      </div>
    </article>
  )
}

function ComparisonTable({ rows, job, onChoose }: { rows: RankedProposal[]; job: Job; onChoose: (p: Proposal) => void }) {
  const db = useDB()
  const line = (label: string, render: (r: RankedProposal) => ReactNode) => (
    <tr className="border-b border-line align-top">
      <th scope="row" className="sticky left-0 z-[1] w-40 bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </th>
      {rows.map((r) => (
        <td key={r.proposal.id} className="min-w-[230px] px-4 py-3 text-sm text-ink-soft">
          {render(r)}
        </td>
      ))}
    </tr>
  )
  return (
    <div className="card overflow-x-auto scrollbar-thin">
      <table className="w-full border-collapse">
        <caption className="sr-only">Müraciətlərin müqayisə cədvəli</caption>
        <thead>
          <tr className="border-b border-line">
            <th className="sticky left-0 z-[1] bg-white px-4 py-3" />
            {rows.map((r) => (
              <th key={r.proposal.id} scope="col" className="px-4 py-3 text-left">
                <button type="button" onClick={() => r.freelancer && openProfile(r.freelancer.id)} className="flex items-center gap-2 text-left">
                  <Avatar user={r.freelancer} size={32} />
                  <span className="text-sm font-semibold hover:text-brand-700">{fullName(r.freelancer)}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {line('Qiymət', () => <span className="font-semibold">{formatMoney(job.budget)} (sabit)</span>)}
          {line('Reytinq', (r) => <RatingInline avg={r.stats.ratingAvg} count={r.stats.reviewCount} isNew={r.stats.isNew} className="text-xs" />)}
          {line('Vaxtında təhvil', (r) => (r.stats.metrics.onTime.value !== undefined ? `${Math.round(r.stats.metrics.onTime.value * 100)}%${r.stats.metrics.onTime.demo ? ' (demo)' : ''}` : 'Yetərli məlumat yoxdur'))}
          {line('Təhvil müddəti', (r) => <span className="font-semibold">{r.proposal.deliveryDays} gün</span>)}
          {line('Razılaşma şərti', (r) => `${TERMS_MODE_LABEL[r.proposal.terms.mode]}: ${termsSummary(r.proposal.terms)}`)}
          {line('Daxildir', (r) => (
            <ul className="list-disc space-y-0.5 pl-4">
              {r.proposal.scopeIncluded.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ))}
          {line('Keyfiyyət izahı', (r) => <p className="line-clamp-6 leading-relaxed">{r.proposal.qualityDescription}</p>)}
          {line('Portfolio / nümunə', (r) => {
            const pf = db.portfolio.filter((x) => r.proposal.portfolioIds.includes(x.id)).length
            return `${pf} portfolio · ${r.proposal.attachments.length} nümunə fayl`
          })}
          {line('Niyə uyğun ola bilər', (r) => r.reasons.join(' · ') || '—')}
          {line('Status', (r) => <ProposalStatusBadge status={r.proposal.status} />)}
          <tr>
            <th className="sticky left-0 bg-white" />
            {rows.map((r) => (
              <td key={r.proposal.id} className="px-4 py-4">
                {job.status === 'open' && !['accepted', 'rejected'].includes(r.proposal.status) && (
                  <Button size="sm" onClick={() => onChoose(r.proposal)}>
                    Seç
                  </Button>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Freelancer: müraciət forması                                        */
/* ------------------------------------------------------------------ */

function FreelancerApplySection({ job, mine, role, loggedIn }: { job: Job; mine?: Proposal; role: string; loggedIn: boolean }) {
  const { user } = useAuth()
  const nav = useNavigate()
  if (mine) {
    return (
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Sizin müraciətiniz</h2>
          <ProposalStatusBadge status={mine.status} />
        </div>
        <p className="mt-3 text-sm text-ink-soft">{mine.intro}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-canvas p-3 text-sm">
            <p className="text-muted">Təhvil müddəti</p>
            <p className="font-semibold">{mine.deliveryDays} gün</p>
          </div>
          <TermsCard terms={mine.terms} title="Təklif etdiyiniz şərt" />
        </div>
        {['submitted', 'viewed', 'shortlisted'].includes(mine.status) && (
          <Button
            variant="danger"
            className="mt-4"
            onClick={async () => {
              if (await confirm({ title: 'Müraciət geri götürülsün?', confirmLabel: 'Geri götür', tone: 'danger' })) {
                setProposalStatus(mine.id, user!.id, 'withdrawn')
                toast.success('Müraciət geri götürüldü')
              }
            }}
          >
            Müraciəti geri götür
          </Button>
        )}
      </section>
    )
  }
  if (job.status !== 'open') return <Notice tone="info">Bu elan artıq müraciət qəbul etmir.</Notice>
  if (!loggedIn) {
    return (
      <section className="card p-6 text-center">
        <h2 className="text-lg font-semibold">Bu işə müraciət etmək istəyirsiniz?</h2>
        <p className="mt-1 text-sm text-muted">Daxil olun və ya pulsuz qeydiyyatdan keçin — ilk 20 sifarişdə komissiya 0%.</p>
        <div className="mt-4 flex justify-center gap-2">
          <LinkButton to={`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`}>Daxil ol</LinkButton>
          <LinkButton to="/register" variant="secondary">
            Qeydiyyat
          </LinkButton>
        </div>
      </section>
    )
  }
  if (role !== 'freelancer') {
    return (
      <Notice tone="info" title="Müraciət etmək üçün freelancer rejiminə keçin">
        Bir hesabla həm müştəri, həm freelancer ola bilərsiniz.{' '}
        <button type="button" className="font-semibold underline" onClick={() => switchRole('freelancer')}>
          Freelancer rejiminə keç
        </button>
      </Notice>
    )
  }
  return <ApplyForm job={job} onDone={() => nav(`/jobs/${job.id}`)} />
}

function ApplyForm({ job, onDone }: { job: Job; onDone: () => void }) {
  const db = useDB()
  const { user } = useAuth()
  const myPortfolio = db.portfolio.filter((p) => p.userId === user?.id)
  const daysLeft = job.deadline ? Math.max(1, Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000)) : undefined
  const [deliveryDays, setDeliveryDays] = useState<number>(Math.min(3, daysLeft ?? 3))
  const [intro, setIntro] = useState('')
  const [approach, setApproach] = useState('')
  const [scope, setScope] = useState<string[]>([])
  const [quality, setQuality] = useState('')
  const [terms, setTerms] = useState<AgreementTerms>({ ...STANDARD_TERMS })
  const [portfolioIds, setPortfolioIds] = useState<string[]>([])
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [links, setLinks] = useState<string[]>([])
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!consent) {
      toast.error('Büdcə və şərtləri təsdiqləyin')
      return
    }
    setBusy(true)
    try {
      submitProposal(job.id, user!.id, { deliveryDays, intro, approach, scopeIncluded: scope, qualityDescription: quality, terms, portfolioIds, attachments, links })
      toast.success('Müraciət göndərildi!', 'Müştəri müraciətləri keyfiyyətə görə müqayisə edəcək.')
      onDone()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-6 p-6" aria-labelledby="apply-title">
      <div>
        <h2 id="apply-title" className="text-xl font-bold">
          Müraciət et
        </h2>
        <p className="mt-1 text-sm text-muted">Qiymət təklif etmirsiniz — büdcə sabitdir. Sizi fərqləndirən yanaşma, keyfiyyət və nümunələrdir.</p>
      </div>
      <Notice tone="success" icon={<Wallet className="size-4" />} title={`Sabit büdcə: ${formatMoney(job.budget)}`}>
        Müraciət etməklə bu məbləğlə işləməyə razılaşırsınız. İlk 20 tamamlanmış sifarişinizdə platforma komissiyası 0%-dir.
      </Notice>
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <Field label="Təhvil müddəti" required help={daysLeft ? `Son tarixə ${daysLeft} gün qalıb` : undefined} error={daysLeft && deliveryDays > daysLeft ? 'Müddət son tarixdən uzundur' : undefined}>
          {(id) => <Input id={id} type="number" min={1} value={deliveryDays} onChange={(e) => setDeliveryDays(Number(e.target.value))} trailing="gün" />}
        </Field>
        <Field label="Qısa təqdimat" required help="1-2 cümlə: niyə bu iş üçün uyğunsunuz?">
          {(id) => <Input id={id} value={intro} onChange={(e) => setIntro(e.target.value)} placeholder="Salam! Oxşar layihələr üzərində işləmişəm…" />}
        </Field>
      </div>
      <Field label="İş yanaşması" help="Hansı addımlarla işləyəcəksiniz?">
        {(id) => <Textarea id={id} rows={3} value={approach} onChange={(e) => setApproach(e.target.value)} />}
      </Field>
      <Field label="Təklifə nələr daxildir" required help="Hər bəndi yazıb Enter basın">
        {(id) => <TagInput id={id} value={scope} onChange={setScope} placeholder="məs. 15 slayd, PDF və .pptx" max={8} />}
      </Field>
      <Field label="Bu işi necə və hansı keyfiyyət standartı ilə yerinə yetirəcəksiniz?" required help="Dizayn yanaşması, gözlənilən nəticə, alətlər, fayl formatları, keyfiyyət yoxlaması, təhvil detalları. Müştəri müraciətləri əsasən buna görə müqayisə edir.">
        {(id) => <Textarea id={id} rows={5} value={quality} onChange={(e) => setQuality(e.target.value)} />}
      </Field>
      <fieldset>
        <legend className="label">Razılaşma şərti</legend>
        <TermsEditor value={terms} onChange={(t) => setTerms(t)} name="apply-terms" />
      </fieldset>
      {myPortfolio.length > 0 && (
        <fieldset>
          <legend className="label">Portfolio nümunələri (istəyə bağlı)</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {myPortfolio.map((p) => {
              const on = portfolioIds.includes(p.id)
              return (
                <button key={p.id} type="button" aria-pressed={on} onClick={() => setPortfolioIds(on ? portfolioIds.filter((x) => x !== p.id) : [...portfolioIds, p.id].slice(0, 3))} className={cn('overflow-hidden rounded-xl border-2 text-left transition', on ? 'border-brand-500' : 'border-line hover:border-brand-200')}>
                  <StoredImage src={p.images[0]} alt={p.title} className="aspect-[16/10] w-full object-cover" />
                  <span className="block truncate px-2 py-1.5 text-xs font-medium">{p.title}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}
      <Field label="Nümunə fayl və ya vizual önizləmə (istəyə bağlı)" help="JPG, PNG və ya PDF — məsələn, bir nümunə slayd. Fayl yalnız bu brauzerdə saxlanılır (demo).">
        {() => <AttachmentUploader value={attachments} onChange={setAttachments} />}
      </Field>
      <Field label="Xarici linklər (istəyə bağlı)" help="Behance, GitHub, sayt və s. — Enter ilə əlavə edin">
        {(id) => <TagInput id={id} value={links} onChange={setLinks} placeholder="https://" max={4} />}
      </Field>
      <div className="rounded-xl border border-line p-3">
        <Checkbox label={`${formatMoney(job.budget)} sabit büdcə ilə işləməyə razıyam. ${freelancerConsentText(terms)}`} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
      </div>
      <Button type="submit" size="lg" loading={busy} icon={<Send className="size-4" />}>
        Müraciəti göndər
      </Button>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Elanın redaktəsi                                                    */
/* ------------------------------------------------------------------ */

function EditJobModal({ job, hasApplications, onClose }: { job: Job; hasApplications: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const [title, setTitle] = useState(job.title)
  const [description, setDescription] = useState(job.description)
  const [budget, setBudget] = useState(job.budget)
  const [deadline, setDeadline] = useState(job.deadline?.slice(0, 10) ?? '')
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(job.deliveryType)
  const [city, setCity] = useState(job.city)
  const [district, setDistrict] = useState(job.district)
  const save = () => {
    try {
      updateJob(job.id, user!.id, {
        title,
        description,
        budget,
        deadline: deadline ? new Date(`${deadline}T18:00:00`).toISOString() : undefined,
        deliveryType,
        city: deliveryType === 'online' ? undefined : city,
        district: deliveryType === 'online' ? undefined : district,
        categoryId: job.categoryId,
        subcategoryId: job.subcategoryId,
        templateId: job.templateId,
        requirements: job.requirements,
        answers: job.answers,
      })
      toast.success('Elan yeniləndi')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Modal open onClose={onClose} title="Elanı redaktə et" size="lg" footer={<><Button variant="ghost" onClick={onClose}>İmtina</Button><Button onClick={save}>Yadda saxla</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Başlıq" className="sm:col-span-2">
          {(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}
        </Field>
        <Field label="Təsvir" className="sm:col-span-2">
          {(id) => <Textarea id={id} rows={7} value={description} onChange={(e) => setDescription(e.target.value)} />}
        </Field>
        <Field label="Sabit büdcə" help={hasApplications ? 'Müraciətlər gəldikdən sonra büdcə dəyişdirilə bilməz (ədalət üçün).' : undefined}>
          {(id) => <Input id={id} type="number" min={1} value={budget} disabled={hasApplications} onChange={(e) => setBudget(Number(e.target.value))} trailing="AZN" />}
        </Field>
        <Field label="Son tarix">
          {(id) => <Input id={id} type="date" min={new Date().toISOString().slice(0, 10)} value={deadline} onChange={(e) => setDeadline(e.target.value)} />}
        </Field>
        <Field label="İş forması">
          {(id) => (
            <Select id={id} value={deliveryType} onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}>
              {(['online', 'pickup', 'inperson', 'localdelivery'] as DeliveryType[]).map((d) => (
                <option key={d} value={d}>
                  {DELIVERY_LABELS[d]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {deliveryType !== 'online' && (
          <div className="grid grid-cols-2 gap-2">
            <Field label="Şəhər">
              {(id) => (
                <Select id={id} value={city ?? ''} onChange={(e) => { setCity(e.target.value || undefined); setDistrict(undefined) }}>
                  <option value="">Seçin</option>
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Rayon">
              {(id) => (
                <Select id={id} value={district ?? ''} onChange={(e) => setDistrict(e.target.value || undefined)}>
                  <option value="">Seçin</option>
                  {findCity(city)?.districts.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        )}
      </div>
    </Modal>
  )
}
