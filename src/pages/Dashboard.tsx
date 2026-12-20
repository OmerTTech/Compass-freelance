import { useMemo, useState, type ReactNode } from 'react'
import { ClientSmartCard } from '@/components/smart/SmartPanels'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Eye,
  FolderOpen,
  Heart,
  Inbox,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  MousePointerClick,
  Pause,
  Pencil,
  Percent,
  Play,
  Plus,
  Send,
  Settings,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react'
import { FreelancerCard } from '@/components/marketplace/FreelancerCard'
import { JobCard } from '@/components/marketplace/JobCard'
import { ReviewList } from '@/components/marketplace/ReviewList'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { JobStatusBadge, OrderStatusBadge, ProposalStatusBadge } from '@/components/marketplace/StatusBadge'
import { CommissionCard } from '@/components/orders/CommissionCard'
import { PortfolioGrid } from '@/components/profile/Portfolio'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, DemoBadge, EmptyState, Notice, ProgressBar, Stat } from '@/components/ui/Display'
import { OptionCards, Select } from '@/components/ui/Form'
import { confirm } from '@/components/ui/Overlay'
import { StoredImage } from '@/components/ui/StoredImage'
import { errorMessage, toast } from '@/components/ui/Toast'
import { RULES } from '@/config/app'
import { categoryLabel } from '@/config/categories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { campaignStatus } from '@/lib/commission'
import { computeFreelancerStats, profileCompleteness } from '@/lib/metrics'
import { rankServices } from '@/lib/ranking'
import { termsSummary } from '@/lib/terms'
import { cn, formatDate, formatMoney, fullName, timeAgo } from '@/lib/utils'
import { deleteService, isCampaignActive, setJobStatus, setProposalStatus, setServiceStatus, startCampaign, stopCampaign, switchRole } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { DB, Order, User } from '@/types'

type FTab = 'overview' | 'services' | 'invitations' | 'proposals' | 'orders' | 'completed' | 'reviews' | 'portfolio' | 'promotion' | 'commission' | 'favorites'
type CTab = 'overview' | 'jobs' | 'applications' | 'orders' | 'completed' | 'favorites' | 'reviews' | 'payments'

export default function Dashboard() {
  const { user, role } = useAuth()
  usePageTitle(role === 'freelancer' ? 'Freelancer paneli' : 'Müştəri paneli')
  if (!user) return null
  return role === 'freelancer' ? <FreelancerDashboard user={user} /> : <ClientDashboard user={user} />
}

function Shell<T extends string>({ title, subtitle, items, tab, setTab, actions, children }: { title: string; subtitle: ReactNode; items: Array<{ value: T; label: string; icon: ReactNode; count?: number }>; tab: T; setTab: (t: T) => void; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="page py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <div className="mt-1 text-muted">{subtitle}</div>
        </div>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Panel bölmələri" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {items.map((i) => (
            <button
              key={i.value}
              type="button"
              onClick={() => setTab(i.value)}
              aria-current={tab === i.value ? 'page' : undefined}
              className={cn('flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition', tab === i.value ? 'bg-white text-brand-700 shadow-card ring-1 ring-line' : 'text-ink-soft hover:bg-white/70')}
            >
              <span className={tab === i.value ? 'text-brand-600' : 'text-muted'}>{i.icon}</span>
              {i.label}
              {i.count ? <span className="ml-auto rounded-full bg-brand-50 px-1.5 text-xs text-brand-700">{i.count}</span> : null}
            </button>
          ))}
          <Link to="/messages" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-white/70">
            <MessageSquare className="size-4 text-muted" /> Mesajlar
          </Link>
          <Link to="/settings" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-white/70">
            <Settings className="size-4 text-muted" /> Profil ayarları
          </Link>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}

function useTab<T extends string>(def: T): [T, (t: T) => void] {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as T) || def
  return [tab, (t: T) => setParams(t === def ? {} : { tab: t }, { replace: true })]
}

/* ================================================================== */
/* Freelancer                                                          */
/* ================================================================== */

function FreelancerDashboard({ user }: { user: User }) {
  const db = useDB()
  const [tab, setTab] = useTab<FTab>('overview')
  const myServices = db.services.filter((s) => s.freelancerId === user.id)
  const myOrders = db.orders.filter((o) => o.freelancerId === user.id)
  const active = myOrders.filter((o) => !['completed', 'cancelled'].includes(o.status))
  const done = myOrders.filter((o) => ['completed', 'cancelled'].includes(o.status))
  const proposals = db.proposals.filter((p) => p.freelancerId === user.id)
  const invitations = db.invitations.filter((i) => i.freelancerId === user.id)
  const reviews = db.reviews.filter((r) => r.freelancerId === user.id)
  const camp = campaignStatus(db, user.id)
  const items: Array<{ value: FTab; label: string; icon: ReactNode; count?: number }> = [
    { value: 'overview', label: 'İcmal', icon: <LayoutDashboard className="size-4" /> },
    { value: 'services', label: 'Xidmətlərim', icon: <Briefcase className="size-4" />, count: myServices.length },
    { value: 'invitations', label: 'İş dəvətləri', icon: <Mail className="size-4" />, count: invitations.filter((i) => i.status === 'sent').length },
    { value: 'proposals', label: 'Müraciətlərim', icon: <Send className="size-4" />, count: proposals.filter((p) => ['submitted', 'viewed', 'shortlisted'].includes(p.status)).length },
    { value: 'orders', label: 'Aktiv sifarişlər', icon: <Inbox className="size-4" />, count: active.length },
    { value: 'completed', label: 'Tamamlanmış', icon: <CheckCircle2 className="size-4" /> },
    { value: 'reviews', label: 'Rəylər', icon: <Star className="size-4" /> },
    { value: 'portfolio', label: 'Portfolio', icon: <FolderOpen className="size-4" /> },
    { value: 'promotion', label: 'Təşviq kampaniyaları', icon: <Megaphone className="size-4" /> },
    { value: 'commission', label: 'Komissiya üstünlüyü', icon: <Percent className="size-4" /> },
    { value: 'favorites', label: 'Seçilmişlər', icon: <Heart className="size-4" /> },
  ]
  return (
    <Shell
      title={`Salam, ${user.firstName}!`}
      subtitle={<span>Freelancer paneli · <button type="button" className="font-medium text-brand-700 hover:underline" onClick={() => switchRole('client')}>müştəri rejiminə keç</button></span>}
      items={items}
      tab={tab}
      setTab={setTab}
      actions={
        <>
          <LinkButton to="/jobs" variant="secondary" icon={<Briefcase className="size-4" />}>
            İş elanları
          </LinkButton>
          <LinkButton to="/services/new" icon={<Plus className="size-4" />}>
            Xidmət yarat
          </LinkButton>
        </>
      }
    >
      {tab === 'overview' && <FreelancerOverview user={user} db={db} active={active} camp={camp} setTab={setTab} />}
      {tab === 'services' && <MyServices user={user} />}
      {tab === 'invitations' && (
        <Section title="İş dəvətləri" empty={!invitations.length && <EmptyState icon={<Mail className="size-6" />} title="Hələ dəvət yoxdur" description="Müştərilər profilinizi bəyəndikdə sizi elanlarına dəvət edə bilər." />}>
          {invitations.map((inv) => {
            const job = db.jobs.find((j) => j.id === inv.jobId)
            const client = db.users.find((u) => u.id === inv.clientId)
            return (
              <div key={inv.id} className="card flex flex-wrap items-center gap-4 p-4">
                <Avatar user={client} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{job?.title}</p>
                  <p className="text-sm text-muted">
                    {fullName(client)} · {timeAgo(inv.createdAt)}
                  </p>
                  {inv.message && <p className="mt-1 text-sm text-ink-soft">“{inv.message}”</p>}
                </div>
                <Badge tone={inv.status === 'proposed' ? 'success' : 'brand'}>{inv.status === 'proposed' ? 'Müraciət edilib' : 'Yeni dəvət'}</Badge>
                <LinkButton to={`/jobs/${inv.jobId}`} size="sm" variant={inv.status === 'proposed' ? 'secondary' : 'primary'}>
                  {inv.status === 'proposed' ? 'Elana bax' : 'Müraciət et'}
                </LinkButton>
              </div>
            )
          })}
        </Section>
      )}
      {tab === 'proposals' && (
        <Section title="Müraciətlərim" empty={!proposals.length && <EmptyState icon={<Send className="size-6" />} title="Hələ müraciət etməmisiniz" description="Açıq elanlara baxın — büdcə sabitdir, keyfiyyətinizlə seçilirsiniz." action={<LinkButton to="/jobs">Elanlara bax</LinkButton>} />}>
          {[...proposals].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((p) => {
            const job = db.jobs.find((j) => j.id === p.jobId)
            return (
              <div key={p.id} className="card flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <Link to={`/jobs/${p.jobId}`} className="font-semibold hover:text-brand-700">
                    {job?.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {job ? formatMoney(job.budget) : ''} · {p.deliveryDays} gün · {termsSummary(p.terms)} · {timeAgo(p.createdAt)}
                  </p>
                </div>
                <ProposalStatusBadge status={p.status} />
                {['submitted', 'viewed', 'shortlisted'].includes(p.status) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      if (await confirm({ title: 'Müraciət geri götürülsün?', confirmLabel: 'Geri götür', tone: 'danger' })) {
                        setProposalStatus(p.id, user.id, 'withdrawn')
                        toast.success('Müraciət geri götürüldü')
                      }
                    }}
                  >
                    Geri götür
                  </Button>
                )}
              </div>
            )
          })}
        </Section>
      )}
      {tab === 'orders' && <OrderList orders={active} meId={user.id} empty="Aktiv sifariş yoxdur. Xidmətlərinizi təşviq edin və ya elanlara müraciət edin." />}
      {tab === 'completed' && <OrderList orders={done} meId={user.id} empty="Hələ tamamlanmış sifariş yoxdur." />}
      {tab === 'reviews' && (
        <Section title="Aldığım rəylər">
          <ReviewList reviews={reviews} />
        </Section>
      )}
      {tab === 'portfolio' && (
        <Section title="Portfolio">
          <PortfolioGrid items={db.portfolio.filter((p) => p.userId === user.id)} ownerView />
        </Section>
      )}
      {tab === 'promotion' && <Promotion user={user} />}
      {tab === 'commission' && <CommissionTab user={user} />}
      {tab === 'favorites' && <Favorites user={user} />}
    </Shell>
  )
}

function FreelancerOverview({ user, db, active, camp, setTab }: { user: User; db: DB; active: Order[]; camp: ReturnType<typeof campaignStatus>; setTab: (t: FTab) => void }) {
  const stats = computeFreelancerStats(db, user.id)
  const completeness = profileCompleteness(db, user)
  const earnings = db.orders.filter((o) => o.freelancerId === user.id && o.status === 'completed').reduce((s, o) => s + o.payment.freelancerPayout, 0)
  const serviceViews = db.services.filter((s) => s.freelancerId === user.id).reduce((s, x) => s + x.views, 0)
  const portfolioViews = db.portfolio.filter((p) => p.userId === user.id).reduce((s, x) => s + x.views, 0)
  const myCats = new Set(db.services.filter((s) => s.freelancerId === user.id).map((s) => s.categoryId))
  const applied = new Set(db.proposals.filter((p) => p.freelancerId === user.id).map((p) => p.jobId))
  const opportunities = db.jobs.filter((j) => j.status === 'open' && j.clientId !== user.id && !applied.has(j.id) && (myCats.size === 0 || myCats.has(j.categoryId))).slice(0, 3)
  const convs = db.conversations
    .filter((c) => c.participantIds.includes(user.id))
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
    .slice(0, 3)
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Aktiv sifarişlər" value={active.length} icon={<Inbox className="size-4" />} hint={active.some((o) => o.agreement.status === 'awaiting_freelancer') ? 'Şərt təsdiqi gözləyən var' : undefined} />
        <Stat label="Qazanc (demo)" value={formatMoney(earnings, { decimals: true })} icon={<Wallet className="size-4" />} tone="success" hint="Tamamlanmış sifarişlərdən" />
        <Stat label="Xidmət baxışları" value={serviceViews} icon={<Eye className="size-4" />} hint="Bu brauzerdəki sayğac + demo" />
        <Stat label="Reytinq" value={stats.reviewCount ? `${stats.ratingAvg!.toFixed(1)} / 5` : '—'} icon={<Star className="size-4" />} hint={stats.reviewCount ? `${stats.reviewCount} rəy` : 'Hələ rəy yoxdur'} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <CommissionCard status={camp} demoNote={Boolean(user.demo)} />
        <section className="card p-5" aria-labelledby="vis-title">
          <div className="flex items-center justify-between">
            <h2 id="vis-title" className="font-semibold">
              Profilinin görünürlüğü
            </h2>
            <span className="text-2xl font-bold text-brand-700">{completeness.percent}%</span>
          </div>
          <ProgressBar value={completeness.percent / 100} className="mt-3" label="Profilin tamlığı" />
          {completeness.missing.length ? (
            <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
              {completeness.missing.slice(0, 4).map((m) => (
                <li key={m} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" /> {m}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-accent-700">Profiliniz tam doldurulub!</p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
            <span>Profil baxışları: {user.profileViews} · Portfolio baxışları: {portfolioViews}</span>
            <Link to="/settings" className="font-semibold text-brand-700">
              Profili tamamla →
            </Link>
          </div>
        </section>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Yeni təkliflər</h2>
            <button type="button" onClick={() => setTab('invitations')} className="text-sm font-medium text-brand-700">
              Dəvətlər
            </button>
          </div>
          {opportunities.length ? (
            <ul className="divide-y divide-line">
              {opportunities.map((j) => (
                <li key={j.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <Link to={`/jobs/${j.id}`} className="block truncate font-medium hover:text-brand-700">
                      {j.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {categoryLabel(j.categoryId, j.subcategoryId)} · {formatMoney(j.budget)} sabit · {timeAgo(j.createdAt)}
                    </p>
                  </div>
                  <LinkButton to={`/jobs/${j.id}`} size="sm" variant="soft">
                    Müraciət et
                  </LinkButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Sahənizə uyğun yeni elan yoxdur. <Link to="/jobs" className="font-medium text-brand-700">Bütün elanlar</Link></p>
          )}
        </section>
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Son mesajlar</h2>
            <Link to="/messages" className="text-sm font-medium text-brand-700">
              Hamısı
            </Link>
          </div>
          <RecentConversations convIds={convs.map((c) => c.id)} meId={user.id} />
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Aktiv sifarişlər</h2>
          <button type="button" onClick={() => setTab('orders')} className="text-sm font-medium text-brand-700">
            Hamısı
          </button>
        </div>
        <OrderList orders={active.slice(0, 4)} meId={user.id} empty="Aktiv sifariş yoxdur." bare />
      </section>
    </div>
  )
}

function MyServices({ user }: { user: User }) {
  const db = useDB()
  const nav = useNavigate()
  const list = db.services.filter((s) => s.freelancerId === user.id)
  const campaigns = db.campaigns.filter((c) => c.freelancerId === user.id && isCampaignActive(c))
  return (
    <Section title="Xidmətlərim" action={<LinkButton to="/services/new" size="sm" icon={<Plus className="size-4" />}>Yeni xidmət</LinkButton>} empty={!list.length && <EmptyState icon={<Briefcase className="size-6" />} title="Hələ xidmətiniz yoxdur" description="İlk xidmətinizi 3 dəqiqəyə yayımlayın. Yeni freelancerlər axtarışda kəşf dəstəyi alır." action={<LinkButton to="/services/new">Xidmət yarat</LinkButton>} />}>
      {list.map((s) => {
        const promoted = campaigns.some((c) => c.serviceId === s.id)
        return (
          <div key={s.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <StoredImage src={s.gallery[0]} alt={s.title} className="aspect-[16/10] w-full rounded-xl object-cover sm:w-36" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={s.status === 'active' ? 'success' : 'neutral'}>{s.status === 'active' ? 'Aktiv' : 'Dayandırılıb'}</Badge>
                {promoted && <Badge tone="sponsored">Sponsorlu</Badge>}
                <span className="text-xs text-muted">{categoryLabel(s.categoryId, s.subcategoryId)}</span>
              </div>
              <Link to={`/services/${s.id}`} className="mt-1 block font-semibold hover:text-brand-700">
                {s.title}
              </Link>
              <p className="text-sm text-muted">
                {formatMoney(Math.min(...s.packages.map((p) => p.price)))}-dən · {s.views} baxış · {termsSummary(s.terms)}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="secondary" icon={<Pencil className="size-3.5" />} onClick={() => nav(`/services/${s.id}/edit`)}>
                Redaktə
              </Button>
              <Button size="sm" variant="secondary" icon={s.status === 'active' ? <Pause className="size-3.5" /> : <Play className="size-3.5" />} onClick={() => { setServiceStatus(s.id, user.id, s.status === 'active' ? 'paused' : 'active'); toast.success(s.status === 'active' ? 'Xidmət dayandırıldı' : 'Xidmət aktivləşdirildi') }}>
                {s.status === 'active' ? 'Dayandır' : 'Aktivləşdir'}
              </Button>
              <Button size="sm" variant="soft" icon={<Megaphone className="size-3.5" />} onClick={() => nav(`/dashboard?tab=promotion&service=${s.id}`)}>
                Təşviq et
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Sil"
                icon={<Trash2 className="size-3.5 text-danger" />}
                onClick={async () => {
                  if (await confirm({ title: 'Xidmət silinsin?', description: s.title, confirmLabel: 'Sil', tone: 'danger' })) {
                    try {
                      deleteService(s.id, user.id)
                      toast.success('Xidmət silindi')
                    } catch (e) {
                      toast.error(errorMessage(e))
                    }
                  }
                }}
              />
            </div>
          </div>
        )
      })}
    </Section>
  )
}

function Promotion({ user }: { user: User }) {
  const db = useDB()
  const [params] = useSearchParams()
  const services = db.services.filter((s) => s.freelancerId === user.id && s.status === 'active')
  const [serviceId, setServiceId] = useState(params.get('service') && services.some((s) => s.id === params.get('service')) ? params.get('service')! : services[0]?.id ?? '')
  const [days, setDays] = useState<string>('3')
  const campaigns = db.campaigns.filter((c) => c.freelancerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const opt = RULES.promotion.options.find((o) => o.days === Number(days))!
  const svc = services.find((s) => s.id === serviceId)
  const preview = useMemo(() => (svc ? rankServices(db, [svc], {})[0] : undefined), [db, svc])

  const start = () => {
    try {
      startCampaign(user.id, serviceId, Number(days))
      toast.success('Kampaniya başladı', 'Xidmətiniz uyğun axtarışlarda “Sponsorlu” nişanı ilə göstəriləcək.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <div className="space-y-6">
      <Section title="Təşviq kampaniyaları (Sponsorlu)">
        <Notice tone="info" icon={<Megaphone className="size-4" />}>
          Sponsorlu xidmətlər axtarışda ayrıca bölmədə, açıq “Sponsored / Sponsorlu” nişanı ilə göstərilir. Ödənişli yerləşdirmə orqanik sıralamanı dəyişmir və uyğunluq qaydalarını keçə bilməz. Ödəniş demo kreditlərlə simulyasiya olunur.
        </Notice>
      </Section>
      {services.length === 0 ? (
        <EmptyState title="Təşviq üçün aktiv xidmət yoxdur" action={<LinkButton to="/services/new">Xidmət yarat</LinkButton>} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="card space-y-5 p-5">
            <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
              <span className="inline-flex items-center gap-2 text-sm font-medium">
                <CreditCard className="size-4 text-brand-600" /> Demo kreditlər
              </span>
              <span className="text-xl font-bold">{user.demoCredits}</span>
            </div>
            <div>
              <label htmlFor="promo-service" className="label">
                Xidmət
              </label>
              <Select id="promo-service" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </Select>
            </div>
            <fieldset>
              <legend className="label">Kampaniya müddəti</legend>
              <OptionCards name="Müddət" value={days} columns={3} onChange={setDays} options={RULES.promotion.options.map((o) => ({ value: String(o.days), label: o.label, description: `${o.credits} demo kredit` }))} />
            </fieldset>
            <p className="text-sm text-muted">
              Təxmini göstərilmə: ~{(opt.days * RULES.promotion.estimatedDailyImpressions).toLocaleString('az')} (<strong>yalnız demo proqnoz</strong>, real statistika deyil).
            </p>
            <Button onClick={start} disabled={!serviceId || user.demoCredits < opt.credits} icon={<Megaphone className="size-4" />}>
              Kampaniyanı başlat · {opt.credits} kredit
            </Button>
            {user.demoCredits < opt.credits && <p className="text-xs text-danger">Demo kreditlər kifayət etmir.</p>}
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">Önizləmə — axtarışda belə görünəcək</p>
            {preview && (
              <div className="pointer-events-none" aria-hidden>
                <ServiceCard item={preview} sponsoredCampaignId="preview" showReasons={false} />
              </div>
            )}
          </div>
        </div>
      )}
      <Section title="Kampaniyalarım" empty={!campaigns.length && <p className="text-sm text-muted">Hələ kampaniya yoxdur.</p>}>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Xidmət</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Müddət</th>
                <th className="px-4 py-3">Göstərilmə</th>
                <th className="px-4 py-3">Klik</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => {
                const s = db.services.find((x) => x.id === c.serviceId)
                const on = isCampaignActive(c)
                return (
                  <tr key={c.id} className="border-b border-line/70">
                    <td className="px-4 py-3 font-medium">{s?.title ?? 'Silinmiş xidmət'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={on ? 'success' : 'neutral'}>{on ? 'Aktiv' : 'Bitib'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(c.startAt)} – {formatDate(c.endAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5 text-muted" /> {c.impressions}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1">
                        <MousePointerClick className="size-3.5 text-muted" /> {c.clicks}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {on && (
                        <Button size="sm" variant="ghost" onClick={() => { stopCampaign(user.id, c.id); toast.info('Kampaniya dayandırıldı') }}>
                          Dayandır
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-muted">Göstərilmə və kliklər bu brauzerdə simulyasiya olunan sayğaclardır (ilkin dəyərlər demo məlumatıdır).</p>
        </div>
      </Section>
    </div>
  )
}

function CommissionTab({ user }: { user: User }) {
  const db = useDB()
  const camp = campaignStatus(db, user.id)
  const completed = db.orders.filter((o) => o.freelancerId === user.id && o.status === 'completed').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
  return (
    <div className="space-y-6">
      <CommissionCard status={camp} demoNote={Boolean(user.demo)} />
      <Section title="Tamamlanmış sifarişlər və komissiya" empty={!completed.length && <p className="text-sm text-muted">Hələ tamamlanmış sifariş yoxdur. İlk sifarişiniz tamamlananda sayğac 1/{RULES.commission.freeOrderLimit} olacaq.</p>}>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Sifariş</th>
                <th className="px-4 py-3">Tarix</th>
                <th className="px-4 py-3">Məbləğ</th>
                <th className="px-4 py-3">Komissiya</th>
                <th className="px-4 py-3">Qazanc</th>
              </tr>
            </thead>
            <tbody>
              {completed.map((o) => (
                <tr key={o.id} className="border-b border-line/70">
                  <td className="px-4 py-3">
                    <Link to={`/orders/${o.id}`} className="font-medium hover:text-brand-700">
                      {o.title}
                    </Link>
                    {o.isDemo && <DemoBadge />}
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(o.completedAt)}</td>
                  <td className="px-4 py-3">{formatMoney(o.price)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={o.payment.commissionRate === 0 ? 'success' : 'neutral'}>{Math.round(o.payment.commissionRate * 100)}%</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(o.payment.freelancerPayout, { decimals: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Notice tone="info">
        Yalnız tamamlanmış sifarişlər sayılır; ləğv edilmiş və ödənilməmiş sifarişlər sayılmır. {RULES.commission.freeOrderLimit} sifarişdən sonra standart dərəcə {Math.round(RULES.commission.standardRate * 100)}% (demo dəyər) tətbiq olunur və hər sifarişdən əvvəl açıq göstərilir.
      </Notice>
    </div>
  )
}

/* ================================================================== */
/* Müştəri                                                             */
/* ================================================================== */

function ClientDashboard({ user }: { user: User }) {
  const db = useDB()
  const [tab, setTab] = useTab<CTab>('overview')
  const jobs = db.jobs.filter((j) => j.clientId === user.id)
  const jobIds = new Set(jobs.map((j) => j.id))
  const apps = db.proposals.filter((p) => jobIds.has(p.jobId) && p.status !== 'withdrawn')
  const orders = db.orders.filter((o) => o.clientId === user.id)
  const active = orders.filter((o) => !['completed', 'cancelled'].includes(o.status))
  const done = orders.filter((o) => ['completed', 'cancelled'].includes(o.status))
  const written = db.reviews.filter((r) => r.reviewerId === user.id)
  const awaitingReview = orders.filter((o) => o.status === 'completed' && !db.reviews.some((r) => r.orderId === o.id))
  const items: Array<{ value: CTab; label: string; icon: ReactNode; count?: number }> = [
    { value: 'overview', label: 'İcmal', icon: <LayoutDashboard className="size-4" /> },
    { value: 'jobs', label: 'İş elanlarım', icon: <Briefcase className="size-4" />, count: jobs.filter((j) => j.status === 'open').length },
    { value: 'applications', label: 'Gələn müraciətlər', icon: <Inbox className="size-4" />, count: apps.filter((p) => p.status === 'submitted').length },
    { value: 'orders', label: 'Aktiv sifarişlər', icon: <BarChart3 className="size-4" />, count: active.length },
    { value: 'completed', label: 'Tamamlanmış', icon: <CheckCircle2 className="size-4" /> },
    { value: 'favorites', label: 'Seçilmişlər', icon: <Heart className="size-4" /> },
    { value: 'reviews', label: 'Rəylərim', icon: <Star className="size-4" />, count: awaitingReview.length },
    { value: 'payments', label: 'Ödəniş tarixçəsi (demo)', icon: <CreditCard className="size-4" /> },
  ]
  return (
    <Shell
      title={`Salam, ${user.firstName}!`}
      subtitle={<span>Müştəri paneli · <button type="button" className="font-medium text-brand-700 hover:underline" onClick={() => switchRole('freelancer')}>freelancer rejiminə keç</button></span>}
      items={items}
      tab={tab}
      setTab={setTab}
      actions={
        <>
          <LinkButton to="/services" variant="secondary">
            Xidmətləri kəşf et
          </LinkButton>
          <LinkButton to="/jobs/new" icon={<Plus className="size-4" />}>
            Elan ver
          </LinkButton>
        </>
      }
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <ClientSmartCard user={user} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Açıq elanlar" value={jobs.filter((j) => j.status === 'open').length} icon={<Briefcase className="size-4" />} />
            <Stat label="Yeni müraciətlər" value={apps.filter((p) => p.status === 'submitted').length} icon={<Inbox className="size-4" />} hint={`Cəmi ${apps.length} müraciət`} />
            <Stat label="Aktiv sifarişlər" value={active.length} icon={<BarChart3 className="size-4" />} hint={active.some((o) => o.status === 'delivered') ? 'Təsdiq gözləyən təhvil var' : undefined} />
            <Stat label="Ödənilib (demo)" value={formatMoney(orders.filter((o) => o.payment.status !== 'refunded').reduce((s, o) => s + o.payment.amount, 0))} icon={<Wallet className="size-4" />} tone="success" />
          </div>
          {awaitingReview.length > 0 && (
            <Notice tone="success" icon={<Star className="size-4" />} title="Rəy gözləyən sifariş var">
              {awaitingReview.map((o) => (
                <Link key={o.id} to={`/orders/${o.id}`} className="mr-3 font-semibold underline">
                  {o.title}
                </Link>
              ))}
            </Notice>
          )}
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Son müraciətlər</h2>
                <button type="button" onClick={() => setTab('applications')} className="text-sm font-medium text-brand-700">
                  Hamısı
                </button>
              </div>
              {apps.length ? (
                <ul className="divide-y divide-line">
                  {[...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((p) => {
                    const f = db.users.find((u) => u.id === p.freelancerId)
                    const job = db.jobs.find((j) => j.id === p.jobId)
                    return (
                      <li key={p.id} className="flex items-center gap-3 py-3">
                        <Avatar user={f} size={34} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{fullName(f)}</p>
                          <p className="truncate text-xs text-muted">{job?.title} · {p.deliveryDays} gün</p>
                        </div>
                        <ProposalStatusBadge status={p.status} />
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted">Hələ müraciət yoxdur.</p>
              )}
            </section>
            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Son mesajlar</h2>
                <Link to="/messages" className="text-sm font-medium text-brand-700">
                  Hamısı
                </Link>
              </div>
              <RecentConversations convIds={db.conversations.filter((c) => c.participantIds.includes(user.id)).sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt)).slice(0, 3).map((c) => c.id)} meId={user.id} />
            </section>
          </div>
          <section>
            <h2 className="mb-3 font-semibold">Aktiv sifarişlər</h2>
            <OrderList orders={active} meId={user.id} empty="Aktiv sifariş yoxdur." bare />
          </section>
        </div>
      )}
      {tab === 'jobs' && (
        <Section title="İş elanlarım" action={<LinkButton to="/jobs/new" size="sm" icon={<Plus className="size-4" />}>Yeni elan</LinkButton>} empty={!jobs.length && <EmptyState icon={<Briefcase className="size-6" />} title="Hələ elanınız yoxdur" description="Ağıllı suallar sizə tələbləri strukturlaşdırmağa kömək edəcək." action={<LinkButton to="/jobs/new">İş elanı yerləşdir</LinkButton>} />}>
          <div className="grid gap-4 xl:grid-cols-2">
            {jobs.map((j) => (
              <div key={j.id} className="relative">
                <JobCard job={j} applications={db.proposals.filter((p) => p.jobId === j.id && p.status !== 'withdrawn').length} mine />
                <div className="absolute bottom-4 right-4 z-[2] flex gap-1.5">
                  {j.status === 'open' && (
                    <Button size="sm" variant="ghost" onClick={async () => { if (await confirm({ title: 'Elan bağlansın?', confirmLabel: 'Bağla', tone: 'danger' })) { setJobStatus(j.id, user.id, 'closed'); toast.success('Elan bağlandı') } }}>
                      Bağla
                    </Button>
                  )}
                  {j.status === 'closed' && (
                    <Button size="sm" variant="ghost" onClick={() => { setJobStatus(j.id, user.id, 'open'); toast.success('Elan açıldı') }}>
                      Yenidən aç
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      {tab === 'applications' && (
        <Section title="Gələn müraciətlər" empty={!apps.length && <EmptyState icon={<Inbox className="size-6" />} title="Hələ müraciət yoxdur" />}>
          {jobs.filter((j) => apps.some((p) => p.jobId === j.id)).map((j) => {
            const list = apps.filter((p) => p.jobId === j.id)
            return (
              <div key={j.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{j.title}</p>
                    <p className="text-sm text-muted">
                      {formatMoney(j.budget)} sabit büdcə · {list.length} müraciət
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <JobStatusBadge status={j.status} />
                    <LinkButton to={`/jobs/${j.id}`} size="sm">
                      Müqayisə et
                    </LinkButton>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {list.map((p) => {
                    const f = db.users.find((u) => u.id === p.freelancerId)
                    return (
                      <span key={p.id} className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm">
                        <Avatar user={f} size={24} /> {fullName(f)} <ProposalStatusBadge status={p.status} />
                      </span>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </Section>
      )}
      {tab === 'orders' && <OrderList orders={active} meId={user.id} empty="Aktiv sifariş yoxdur. Xidmət sifariş edin və ya elan yerləşdirin." />}
      {tab === 'completed' && <OrderList orders={done} meId={user.id} empty="Hələ tamamlanmış sifariş yoxdur." />}
      {tab === 'favorites' && <Favorites user={user} />}
      {tab === 'reviews' && (
        <Section title="Rəylərim">
          {awaitingReview.length > 0 && (
            <Notice tone="info" title="Rəy yazmağı unutmayın">
              Bu sifarişlər tamamlanıb, amma rəy yazılmayıb:{' '}
              {awaitingReview.map((o) => (
                <Link key={o.id} to={`/orders/${o.id}`} className="mr-2 font-semibold underline">
                  {o.title}
                </Link>
              ))}
            </Notice>
          )}
          <ReviewList reviews={written} emptyText="Hələ rəy yazmamısınız. Sifariş tamamlandıqdan sonra rəy yaza bilərsiniz." />
        </Section>
      )}
      {tab === 'payments' && (
        <Section title="Ödəniş tarixçəsi (demo)" empty={!orders.length && <p className="text-sm text-muted">Hələ ödəniş yoxdur.</p>}>
          <Notice tone="warn">Demo rejimi: real pul tutulmur və bank əməliyyatı aparılmır.</Notice>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Tarix</th>
                  <th className="px-4 py-3">Sifariş</th>
                  <th className="px-4 py-3">Məbləğ</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">İstinad</th>
                </tr>
              </thead>
              <tbody>
                {[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((o) => (
                  <tr key={o.id} className="border-b border-line/70">
                    <td className="px-4 py-3 text-muted">{formatDate(o.payment.paidAt)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/orders/${o.id}`} className="font-medium hover:text-brand-700">
                        {o.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatMoney(o.payment.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={o.payment.status === 'released' ? 'success' : o.payment.status === 'held' ? 'brand' : 'neutral'}>{o.payment.status === 'held' ? 'Qorunur' : o.payment.status === 'released' ? 'Köçürülüb' : 'Qaytarılıb'}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">{o.payment.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </Shell>
  )
}

/* ================================================================== */
/* Ortaq                                                               */
/* ================================================================== */

function Section({ title, action, empty, children }: { title: string; action?: ReactNode; empty?: ReactNode; children?: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        {action}
      </div>
      {empty || children}
    </section>
  )
}

function OrderList({ orders, meId, empty, bare }: { orders: Order[]; meId: string; empty: string; bare?: boolean }) {
  const db = useDB()
  const sorted = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const body = sorted.length ? (
    <div className="space-y-3">
      {sorted.map((o) => {
        const other = db.users.find((u) => u.id === (o.clientId === meId ? o.freelancerId : o.clientId))
        const needsMe = (o.agreement.status === 'awaiting_freelancer' && o.freelancerId === meId) || (o.agreement.status === 'awaiting_client' && o.clientId === meId) || (o.status === 'delivered' && o.clientId === meId) || (o.status === 'pending' && o.freelancerId === meId && o.agreement.status === 'agreed') || (o.status === 'revision_requested' && o.freelancerId === meId)
        return (
          <Link key={o.id} to={`/orders/${o.id}`} className={cn('card flex flex-wrap items-center gap-4 p-4 transition hover:shadow-lift', needsMe && 'ring-2 ring-brand-300')}>
            <Avatar user={other} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{o.title}</p>
              <p className="text-sm text-muted">
                {o.clientId === meId ? 'Freelancer' : 'Müştəri'}: {fullName(other)} · son tarix {formatDate(o.dueDate)}
              </p>
            </div>
            {needsMe && <Badge tone="brand">Sizin addımınız</Badge>}
            {o.agreement.status.startsWith('awaiting') && <Badge tone="warn">Şərt razılaşması</Badge>}
            <OrderStatusBadge status={o.status} />
            <span className="w-24 text-right font-bold">{formatMoney(o.price)}</span>
          </Link>
        )
      })}
    </div>
  ) : (
    <EmptyState icon={<Inbox className="size-6" />} title={empty} />
  )
  if (bare) return body
  return <Section title="Sifarişlər">{body}</Section>
}

function RecentConversations({ convIds, meId }: { convIds: string[]; meId: string }) {
  const db = useDB()
  if (!convIds.length) return <p className="text-sm text-muted">Hələ mesaj yoxdur.</p>
  return (
    <ul className="divide-y divide-line">
      {convIds.map((cid) => {
        const c = db.conversations.find((x) => x.id === cid)!
        const other = db.users.find((u) => u.id === c.participantIds.find((p) => p !== meId))
        const last = db.messages.filter((m) => m.conversationId === cid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
        const unread = last && last.senderId !== meId && (!c.readAt[meId] || last.createdAt > c.readAt[meId])
        return (
          <li key={cid}>
            <Link to={`/messages/${cid}`} className="flex items-center gap-3 py-3 hover:opacity-80">
              <Avatar user={other} size={34} />
              <div className="min-w-0 flex-1">
                <p className={cn('truncate text-sm', unread ? 'font-semibold' : 'font-medium')}>{fullName(other)}</p>
                <p className="truncate text-xs text-muted">{last?.text ?? '—'}</p>
              </div>
              <span className="text-[11px] text-muted">{timeAgo(c.lastMessageAt)}</span>
              {unread && <span className="size-2 rounded-full bg-brand-500" aria-label="oxunmamış" />}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Favorites({ user }: { user: User }) {
  const db = useDB()
  const favs = db.favorites.filter((f) => f.userId === user.id)
  const services = useMemo(() => rankServices(db, db.services.filter((s) => favs.some((f) => f.kind === 'service' && f.targetId === s.id)), {}), [db, favs])
  const freelancers = db.users.filter((u) => favs.some((f) => f.kind === 'freelancer' && f.targetId === u.id))
  return (
    <Section title="Seçilmişlər" empty={!favs.length && <EmptyState icon={<Heart className="size-6" />} title="Seçilmiş yoxdur" description="Xidmət və freelancer kartlarındakı ürək işarəsi ilə əlavə edin." action={<LinkButton to="/services">Xidmətlərə bax</LinkButton>} />}>
      {services.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((r) => (
            <ServiceCard key={r.service.id} item={r} compact showReasons={false} />
          ))}
        </div>
      )}
      {freelancers.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {freelancers.map((u) => (
            <FreelancerCard key={u.id} user={u} stats={computeFreelancerStats(db, u.id)} />
          ))}
        </div>
      )}
    </Section>
  )
}
