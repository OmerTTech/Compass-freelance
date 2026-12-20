import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Award, Briefcase, Clock, Code2, ExternalLink, FileText, Globe2, GraduationCap, Link2, Lock, MapPin, MessageSquare, Pencil, Percent, Send } from 'lucide-react'
import { ReviewList } from '@/components/marketplace/ReviewList'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { StatsPanel, VerificationList } from '@/components/marketplace/StatsPanel'
import { FavoriteButton } from '@/components/marketplace/FavoriteButton'
import { PortfolioGrid } from '@/components/profile/Portfolio'
import { ProfileMatchPanel } from '@/components/smart/SmartPanels'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, DemoBadge, EmptyState, RatingInline } from '@/components/ui/Display'
import { Field, Select, Textarea } from '@/components/ui/Form'
import { Modal } from '@/components/ui/Overlay'
import { Tabs } from '@/components/ui/Tabs'
import { errorMessage, toast } from '@/components/ui/Toast'
import { usePageTitle } from '@/hooks/usePageTitle'
import { campaignStatus } from '@/lib/commission'
import { computeFreelancerStats } from '@/lib/metrics'
import { rankServices } from '@/lib/ranking'
import { formatDate, fullName } from '@/lib/utils'
import { ensureConversation, inviteToJob, recordProfileView } from '@/store/actions'
import { useAuth, useDB, useLocationPrefs } from '@/store/hooks'

type Tab = 'services' | 'portfolio' | 'reviews' | 'cv'
const viewedProfiles = new Set<string>()

export default function FreelancerProfile() {
  const { id } = useParams()
  const db = useDB()
  const { user: me, role } = useAuth()
  const loc = useLocationPrefs()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const user = db.users.find((u) => u.id === id)
  usePageTitle(user ? fullName(user) : 'Profil')
  const tab = (params.get('tab') as Tab) || 'services'
  const [inviteOpen, setInviteOpen] = useState(false)
  const isMe = me?.id === user?.id

  useEffect(() => {
    if (user && !isMe && !viewedProfiles.has(user.id)) {
      viewedProfiles.add(user.id)
      recordProfileView(user.id)
    }
  }, [user?.id, isMe]) // eslint-disable-line react-hooks/exhaustive-deps

  const stats = useMemo(() => (user ? computeFreelancerStats(db, user.id) : null), [db, user])
  const services = useMemo(() => (user ? rankServices(db, db.services.filter((s) => s.freelancerId === user.id && (s.status === 'active' || isMe)), { userCoords: loc.coords }) : []), [db, user, isMe, loc.coords])
  const portfolio = useMemo(() => db.portfolio.filter((p) => p.userId === user?.id && (isMe || (p.visibility === 'public' && user?.privacy.portfolioPublic))), [db, user, isMe])
  const reviews = useMemo(() => db.reviews.filter((r) => r.freelancerId === user?.id), [db, user])

  if (!user || !stats || (!user.privacy.publicProfile && !isMe)) {
    return (
      <div className="page py-16">
        <EmptyState icon={<Lock className="size-6" />} title="Profil tapılmadı və ya gizlidir" action={<LinkButton to="/freelancers">Freelancerlərə qayıt</LinkButton>} />
      </div>
    )
  }
  const camp = campaignStatus(db, user.id)
  const showLinks = user.privacy.linksPublic || isMe
  const showCv = user.privacy.cvPublic || isMe
  const links = [
    user.links.linkedin && { href: user.links.linkedin, label: 'LinkedIn', icon: <Briefcase className="size-4" /> },
    user.links.website && { href: user.links.website, label: 'Veb sayt', icon: <Globe2 className="size-4" /> },
    user.links.github && { href: user.links.github, label: 'GitHub', icon: <Code2 className="size-4" /> },
    user.links.behance && { href: user.links.behance, label: 'Behance', icon: <Link2 className="size-4" /> },
    user.links.instagram && { href: user.links.instagram, label: 'Instagram', icon: <Link2 className="size-4" /> },
    user.links.other && { href: user.links.other, label: 'Digər link', icon: <ExternalLink className="size-4" /> },
  ].filter(Boolean) as Array<{ href: string; label: string; icon: ReactNode }>

  const message = () => {
    if (!me) return nav(`/login?next=${encodeURIComponent(`/freelancers/${user.id}`)}`)
    try {
      nav(`/messages/${ensureConversation(me.id, user.id)}`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div>
      <div className="h-36 bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 sm:h-44" />
      <div className="page -mt-16 pb-12">
        <section className="card p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
            <div className="relative self-start">
              <Avatar user={user} size={112} ring />
              {user.demo?.online && <span className="absolute bottom-2 right-2 size-5 rounded-full border-4 border-white bg-accent-500" title="Onlayn (demo vizual)" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{fullName(user)}</h1>
                {user.isDemoProfile && <DemoBadge label="Demo profil" />}
                {stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
              </div>
              <p className="mt-1 text-lg text-ink-soft">{user.headline}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} />
                {user.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" /> {user.city}
                    {user.privacy.showDistrict && user.district && user.district !== 'Mərkəz' ? `, ${user.district}` : ''} (təxmini)
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Globe2 className="size-4" /> {user.languages.join(', ')}
                </span>
                {user.demo ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-4" /> {user.demo.online ? 'Onlayn' : 'Oflayn'} · cavab ~{user.demo.responseTime} (demo vizual)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-4" /> Qoşulub: {formatDate(user.createdAt)}
                  </span>
                )}
              </div>
              {user.bio && <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">{user.bio}</p>}
              {user.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {user.skills.map((s) => (
                    <span key={s} className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-700">
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {showLinks && links.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-sm font-medium text-ink-soft hover:border-brand-300">
                      {l.icon} {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="flex shrink-0 flex-col gap-2 md:w-56">
              {isMe ? (
                <LinkButton to="/settings" icon={<Pencil className="size-4" />}>
                  Profili redaktə et
                </LinkButton>
              ) : (
                <>
                  <Button onClick={message} icon={<MessageSquare className="size-4" />}>
                    Mesaj yaz
                  </Button>
                  {me && role === 'client' && (
                    <Button variant="secondary" onClick={() => setInviteOpen(true)} icon={<Send className="size-4" />}>
                      İşə dəvət et
                    </Button>
                  )}
                  <div className="flex justify-center">
                    <FavoriteButton kind="freelancer" targetId={user.id} tone="plain" />
                  </div>
                </>
              )}
              {camp.active && (
                <p className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-50 px-3 py-2 text-xs font-semibold text-accent-800">
                  <Percent className="size-3.5" /> 0% komissiya: {camp.completed}/{camp.limit}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            <Tabs<Tab>
              value={tab}
              onChange={(t) => setParams(t === 'services' ? {} : { tab: t }, { replace: true })}
              items={[
                { value: 'services', label: 'Xidmətlər', count: services.length },
                { value: 'portfolio', label: 'Portfolio', count: portfolio.length },
                { value: 'reviews', label: 'Rəylər', count: reviews.length },
                { value: 'cv', label: 'Təcrübə və CV' },
              ]}
            />
            <div className="mt-5">
              {tab === 'services' &&
                (services.length ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {services.map((r) => (
                      <ServiceCard key={r.service.id} item={r} showReasons={false} />
                    ))}
                  </div>
                ) : (
                  <EmptyState title="Hələ xidmət yoxdur" description={isMe ? 'İlk xidmətinizi yayımlayın — yeni freelancerlər axtarışda kəşf dəstəyi alır.' : 'Bu freelancer hələ xidmət yayımlamayıb.'} action={isMe ? <LinkButton to="/services/new">Xidmət yarat</LinkButton> : undefined} />
                ))}
              {tab === 'portfolio' && <PortfolioGrid items={portfolio} ownerView={isMe} openId={params.get('p')} />}
              {tab === 'reviews' && <ReviewList reviews={reviews} />}
              {tab === 'cv' && (
                <div className="space-y-4">
                  {!showCv ? (
                    <EmptyState icon={<Lock className="size-6" />} title="CV gizlidir" description="Freelancer CV məlumatlarını açıq paylaşmamağı seçib." />
                  ) : (
                    <>
                      {!user.privacy.cvPublic && isMe && <p className="rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#7a4a00]">Bu bölmə hazırda gizlidir — yalnız siz görürsünüz. Ayarlarda açıq edə bilərsiniz.</p>}
                      <div className="card p-5">
                        <h3 className="flex items-center gap-2 font-semibold">
                          <Briefcase className="size-4 text-brand-600" /> İş təcrübəsi
                        </h3>
                        {user.experience.length ? (
                          <ol className="mt-4 space-y-4 border-l-2 border-line pl-5">
                            {user.experience.map((x) => (
                              <li key={x.id} className="relative">
                                <span className="absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-white bg-brand-500" />
                                <p className="font-semibold">{x.title}</p>
                                <p className="text-sm text-muted">
                                  {x.company} · {x.period}
                                </p>
                                {x.description && <p className="mt-1 text-sm text-ink-soft">{x.description}</p>}
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <p className="mt-2 text-sm text-muted">Məlumat əlavə edilməyib.</p>
                        )}
                      </div>
                      <div className="card p-5">
                        <h3 className="flex items-center gap-2 font-semibold">
                          <GraduationCap className="size-4 text-brand-600" /> Təhsil
                        </h3>
                        {user.education.length ? (
                          <ul className="mt-3 space-y-3">
                            {user.education.map((x) => (
                              <li key={x.id}>
                                <p className="font-semibold">{x.school}</p>
                                <p className="text-sm text-muted">
                                  {x.degree} · {x.period}
                                </p>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm text-muted">Məlumat əlavə edilməyib.</p>
                        )}
                      </div>
                      {user.certificates.length > 0 && (
                        <div className="card p-5">
                          <h3 className="flex items-center gap-2 font-semibold">
                            <Award className="size-4 text-brand-600" /> Sertifikatlar
                          </h3>
                          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                            {user.certificates.map((c) => (
                              <li key={c}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {user.cv && (
                        <p className="inline-flex items-center gap-2 text-xs text-muted">
                          <FileText className="size-4" /> CV-dən idxal edilib: {user.cv.fileName ?? 'əl ilə daxil edilmiş mətn'} · {formatDate(user.cv.uploadedAt)}. CV faylı açıq paylaşılmır.
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            {!isMe && <ProfileMatchPanel freelancer={user} />}
            <section className="card p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Reytinq və göstəricilər</h2>
              <StatsPanel stats={stats} compact />
              <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
                Tamamlanmış sifariş: {stats.completedOrders}
                {user.demo ? ' (demo)' : ''} — məlumat üçündür, sıralamaya təsir etmir.
              </p>
            </section>
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted">Doğrulamalar</h2>
              <VerificationList user={user} />
            </section>
          </aside>
        </div>
      </div>
      {inviteOpen && me && <InviteModal freelancerId={user.id} clientId={me.id} onClose={() => setInviteOpen(false)} />}
    </div>
  )
}

function InviteModal({ freelancerId, clientId, onClose }: { freelancerId: string; clientId: string; onClose: () => void }) {
  const db = useDB()
  const jobs = db.jobs.filter((j) => j.clientId === clientId && j.status === 'open')
  const [jobId, setJobId] = useState(jobs[0]?.id ?? '')
  const [message, setMessage] = useState('Salam! Profilinizi bəyəndim, bu elana müraciət etməyinizi istərdim.')
  const send = () => {
    try {
      inviteToJob(clientId, freelancerId, jobId, message)
      toast.success('Dəvət göndərildi')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Modal open onClose={onClose} title="İşə dəvət et" size="md" footer={jobs.length ? <><Button variant="ghost" onClick={onClose}>İmtina</Button><Button onClick={send} disabled={!jobId}>Dəvət göndər</Button></> : undefined}>
      {jobs.length === 0 ? (
        <EmptyState title="Açıq elanınız yoxdur" description="Əvvəlcə iş elanı yerləşdirin, sonra freelancerləri dəvət edə bilərsiniz." action={<LinkButton to="/jobs/new">İş elanı yerləşdir</LinkButton>} />
      ) : (
        <div className="space-y-4">
          <Field label="Elan">
            {(id) => (
              <Select id={id} value={jobId} onChange={(e) => setJobId(e.target.value)}>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Mesaj">{(id) => <Textarea id={id} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />}</Field>
          <p className="text-xs text-muted">
            Elanın şərtləri: <Link to={`/jobs/${jobId}`} className="font-semibold text-brand-700">elana bax</Link>
          </p>
        </div>
      )}
    </Modal>
  )
}
