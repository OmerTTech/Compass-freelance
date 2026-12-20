import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronRight, Clock, Eye, MapPin, Megaphone, MessageSquare, Pencil, Share2, ShieldCheck, Truck } from 'lucide-react'
import { FavoriteButton } from '@/components/marketplace/FavoriteButton'
import { FreelancerCard } from '@/components/marketplace/FreelancerCard'
import { Gallery } from '@/components/marketplace/Gallery'
import { openProfile } from '@/components/marketplace/ProfileDrawer'
import { ReviewList } from '@/components/marketplace/ReviewList'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { StatsPanel, VerificationList } from '@/components/marketplace/StatsPanel'
import { RevisionScopeNote, TermsCard } from '@/components/orders/Terms'
import { PortfolioGrid } from '@/components/profile/Portfolio'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, DemoBadge, EmptyState, RatingInline } from '@/components/ui/Display'
import { errorMessage, toast } from '@/components/ui/Toast'
import { RULES } from '@/config/app'
import { audienceShort, packagePriceFor } from '@/config/audiences'
import { getSubcategory } from '@/config/categories'
import { packageTerms, roundsLabel } from '@/lib/terms'
import { usePageTitle } from '@/hooks/usePageTitle'
import { campaignStatus } from '@/lib/commission'
import { formatKm, haversineKm } from '@/lib/geo'
import { computeFreelancerStats } from '@/lib/metrics'
import { rankFreelancers, rankServices } from '@/lib/ranking'
import { cn, DELIVERY_LABELS, formatMoney, fullName, isLocalType } from '@/lib/utils'
import { ensureConversation, recordServiceView } from '@/store/actions'
import { useAuth, useDB, useLocationPrefs } from '@/store/hooks'
import type { AudienceId, ServicePackage } from '@/types'

export default function ServiceDetail() {
  const { id } = useParams()
  const db = useDB()
  const { user } = useAuth()
  const loc = useLocationPrefs()
  const nav = useNavigate()
  const service = db.services.find((s) => s.id === id)
  const freelancer = db.users.find((u) => u.id === service?.freelancerId)
  usePageTitle(service?.title ?? 'Xidmət')
  const [pkgId, setPkgId] = useState<ServicePackage['id']>('standard')
  const [aud, setAud] = useState<AudienceId | 'base' | undefined>()

  useEffect(() => {
    if (service) {
      recordServiceView(service.id)
      if (!service.packages.some((p) => p.id === pkgId)) setPkgId(service.packages[Math.min(1, service.packages.length - 1)].id)
    }
  }, [service?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const stats = useMemo(() => (freelancer ? computeFreelancerStats(db, freelancer.id) : null), [db, freelancer])
  const reviews = useMemo(() => db.reviews.filter((r) => r.freelancerId === freelancer?.id), [db, freelancer])
  const portfolio = useMemo(() => db.portfolio.filter((p) => p.userId === freelancer?.id && p.visibility === 'public'), [db, freelancer])
  const related = useMemo(() => {
    if (!service) return []
    const pool = db.services.filter((s) => s.id !== service.id && s.status === 'active' && (s.subcategoryId === service.subcategoryId || s.categoryId === service.categoryId))
    return rankServices(db, pool, { userCoords: loc.coords }).sort((a, b) => Number(b.service.subcategoryId === service.subcategoryId) - Number(a.service.subcategoryId === service.subcategoryId) || b.score - a.score).slice(0, 3)
  }, [db, service, loc.coords])
  const similarFreelancers = useMemo(() => {
    if (!service) return []
    const ids = new Set(db.services.filter((s) => s.categoryId === service.categoryId && s.freelancerId !== service.freelancerId).map((s) => s.freelancerId))
    return rankFreelancers(db, db.users.filter((u) => ids.has(u.id)), { userCoords: loc.coords }).sort((a, b) => b.score - a.score).slice(0, 3)
  }, [db, service, loc.coords])

  if (!service || !freelancer || !stats) {
    return (
      <div className="page py-16">
        <EmptyState title="Xidmət tapılmadı" description="Bu xidmət silinmiş və ya dayandırılmış ola bilər." action={<LinkButton to="/services">Xidmətlərə qayıt</LinkButton>} />
      </div>
    )
  }

  const sub = getSubcategory(service.subcategoryId)
  const pkg = service.packages.find((p) => p.id === pkgId) ?? service.packages[0]
  const audiences = service.audiences ?? []
  // Seçim yoxdursa: tələbə istifadəçiyə tələbə qiyməti, digərlərinə əsas (ümumi) qiymət
  const activeAud: AudienceId | undefined = !audiences.length || aud === 'base' ? undefined : aud && audiences.some((a) => a.id === aud) ? aud : user?.extras?.student && audiences.some((a) => a.id === 'student') ? 'student' : undefined
  const price = packagePriceFor(service, pkg, activeAud)
  const pTerms = packageTerms(service, pkg)
  const isOwner = user?.id === service.freelancerId
  const local = service.deliveryTypes.some(isLocalType)
  const distance = local && loc.coords && service.coords ? haversineKm(loc.coords, service.coords) : undefined
  const camp = campaignStatus(db, freelancer.id)
  const promoted = db.campaigns.some((c) => c.serviceId === service.id && new Date(c.endAt).getTime() > Date.now() && new Date(c.startAt).getTime() <= Date.now())

  const order = () => {
    const target = `/checkout?service=${service.id}&pkg=${pkg.id}${activeAud ? `&aud=${activeAud}` : ''}`
    nav(user ? target : `/login?next=${encodeURIComponent(target)}`)
  }
  const contact = () => {
    if (!user) {
      nav(`/login?next=${encodeURIComponent(`/services/${service.id}`)}`)
      return
    }
    try {
      nav(`/messages/${ensureConversation(user.id, freelancer.id)}`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link kopyalandı')
    } catch {
      toast.info('Linki ünvan sətrindən kopyalayın')
    }
  }

  return (
    <div className="page py-8">
      <nav aria-label="Naviqasiya yolu" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link to="/services" className="hover:text-ink">
          Xidmətlər
        </Link>
        <ChevronRight className="size-4" />
        <Link to={`/services?cat=${service.categoryId}`} className="hover:text-ink">
          {sub?.category.name}
        </Link>
        <ChevronRight className="size-4" />
        <Link to={`/services?sub=${service.subcategoryId}`} className="hover:text-ink">
          {sub?.sub.name}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{service.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" onClick={() => openProfile(freelancer.id)} className="flex items-center gap-2 rounded-full hover:opacity-80">
              <Avatar user={freelancer} size={32} />
              <span className="font-semibold">{fullName(freelancer)}</span>
            </button>
            <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} />
            {stats.isNew && <Badge tone="success">Yeni freelancer</Badge>}
            {freelancer.isDemoProfile && <DemoBadge label="Demo profil" />}
            {service.status === 'paused' && <Badge tone="dark">Dayandırılıb</Badge>}
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              <Eye className="size-4" /> {service.views} baxış
            </span>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={share} className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white hover:border-brand-300" aria-label="Linki paylaş">
                <Share2 className="size-4" />
              </button>
              <FavoriteButton kind="service" targetId={service.id} tone="plain" />
            </div>
          </div>

          <div className="mt-6">
            <Gallery images={service.gallery} title={service.title} />
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-bold">Xidmət haqqında</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">{service.description}</p>
            {service.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {service.tags.map((t) => (
                  <Link key={t} to={`/services?q=${encodeURIComponent(t)}`} className="rounded-lg bg-canvas px-2 py-1 text-xs font-medium text-ink-soft hover:text-ink">
                    #{t}
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <h3 className="font-semibold">Nələr daxildir</h3>
              <ul className="mt-3 space-y-2">
                {service.included.map((x) => (
                  <li key={x} className="flex gap-2 text-sm text-ink-soft">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent-600" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold">Təhvil məlumatı</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-soft">
                {service.deliveryTypes.map((d) => (
                  <li key={d} className="flex gap-2">
                    <Truck className="mt-0.5 size-4 shrink-0 text-brand-600" /> {DELIVERY_LABELS[d]}
                  </li>
                ))}
                {local && (
                  <li className="flex gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" /> {service.city}
                    {service.district && service.district !== 'Mərkəz' ? `, ${service.district}` : ''} (təxmini){distance !== undefined && ` · sizdən ${formatKm(distance)}`}
                  </li>
                )}
                <li className="flex gap-2">
                  <Clock className="mt-0.5 size-4 shrink-0 text-brand-600" /> Paketdən asılı olaraq {Math.min(...service.packages.map((p) => p.deliveryDays))}–{Math.max(...service.packages.map((p) => p.deliveryDays))} gün
                </li>
                <li className="text-xs text-muted">Dillər: {service.languages.join(', ')}</li>
              </ul>
            </div>
          </section>

          <section className="mt-4 grid gap-4 md:grid-cols-2">
            <TermsCard terms={pTerms} title={`Şərt · ${pkg.name} paket`} note={service.packages.some((p) => p.terms) ? `Hər paketin öz şərti var: ${service.packages.map((p) => `${p.name} — ${roundsLabel(packageTerms(service, p))}`).join('; ')}. Sifarişdə fərqli şərt də təklif edə bilərsiniz.` : 'Sifariş zamanı fərqli şərt təklif edə bilərsiniz — freelancer təsdiqləyəndə qüvvəyə minir.'} />
            <RevisionScopeNote />
          </section>

          {service.requirements && (
            <section className="mt-4 rounded-2xl border border-dashed border-line bg-white p-5">
              <h3 className="font-semibold">Sifarişdən sonra freelancerə lazım olanlar</h3>
              <p className="mt-2 text-sm text-ink-soft">{service.requirements}</p>
            </section>
          )}

          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Satıcı haqqında</h2>
              <Button variant="soft" size="sm" onClick={() => openProfile(freelancer.id)}>
                Ətraflı statistika
              </Button>
            </div>
            <div className="card p-5">
              <div className="mb-5 flex flex-wrap items-start gap-4">
                <Avatar user={freelancer} size={64} />
                <div className="min-w-0 flex-1">
                  <Link to={`/freelancers/${freelancer.id}`} className="text-lg font-semibold hover:text-brand-700">
                    {fullName(freelancer)}
                  </Link>
                  <p className="text-sm text-muted">{freelancer.headline}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{freelancer.bio}</p>
                </div>
                <VerificationList user={freelancer} inline />
              </div>
              <StatsPanel stats={stats} />
            </div>
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Satıcının portfoliosu</h2>
            <PortfolioGrid items={portfolio} />
          </section>

          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Rəylər</h2>
            <ReviewList reviews={reviews} />
          </section>
        </div>

        {/* SATINALMA KARTI */}
        <aside className="lg:sticky lg:top-20 lg:self-start" aria-label="Sifariş paneli">
          <div className="card overflow-hidden">
            <div className="grid grid-cols-3 border-b border-line" role="tablist" aria-label="Paketlər">
              {service.packages.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={p.id === pkg.id} onClick={() => setPkgId(p.id)} className={cn('border-b-2 px-2 py-3 text-sm font-semibold transition', p.id === pkg.id ? 'border-brand-600 bg-brand-50/50 text-brand-700' : 'border-transparent text-muted hover:text-ink')}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="p-5">
              {audiences.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Kim üçün sifariş edirsiniz?</p>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Auditoriya">
                    {audiences.map((a) => (
                      <button key={a.id} type="button" role="radio" aria-checked={a.id === activeAud} onClick={() => setAud(a.id)} className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition', a.id === activeAud ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-300')}>
                        {audienceShort(a.id)} · {packagePriceFor(service, pkg, a.id)} AZN
                      </button>
                    ))}
                    <button type="button" role="radio" aria-checked={!activeAud} onClick={() => setAud('base')} className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition', !activeAud ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-300')}>
                      Digər · {pkg.price} AZN
                    </button>
                  </div>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-muted">{pkg.name} paket{activeAud ? ` · ${audienceShort(activeAud)}` : ''}</p>
                <p className="text-3xl font-bold tracking-tight">{formatMoney(price)}</p>
              </div>
              <ul className="mt-4 space-y-2">
                {pkg.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent-600" /> {f}
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-2 rounded-xl bg-canvas p-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Təxmini təhvil</dt>
                  <dd className="font-semibold">{pkg.deliveryDays} gün</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Düzəlişlər</dt>
                  <dd className="text-right font-semibold">{pTerms.mode === 'none' || pTerms.revisionRounds === 0 ? 'Daxil deyil (şərtsiz)' : roundsLabel(pTerms)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Xidmət növü</dt>
                  <dd className="text-right font-semibold">{service.deliveryTypes.map((d) => DELIVERY_LABELS[d]).join(', ')}</dd>
                </div>
              </dl>
              {isOwner ? (
                <div className="mt-5 grid gap-2">
                  <LinkButton to={`/services/${service.id}/edit`} icon={<Pencil className="size-4" />}>
                    Xidməti redaktə et
                  </LinkButton>
                  <LinkButton to={`/dashboard?tab=promotion&service=${service.id}`} variant="secondary" icon={<Megaphone className="size-4" />}>
                    {promoted ? 'Kampaniyaya bax' : 'Təşviq et (Sponsorlu)'}
                  </LinkButton>
                  <p className="text-center text-xs text-muted">Bu sizin xidmətinizdir — müştərilər bu paneli belə görür.</p>
                </div>
              ) : (
                <div className="mt-5 grid gap-2">
                  <Button size="lg" onClick={order} disabled={service.status !== 'active'}>
                    Sifariş ver · {formatMoney(price)}
                  </Button>
                  <Button variant="secondary" onClick={contact} icon={<MessageSquare className="size-4" />}>
                    Satıcı ilə əlaqə
                  </Button>
                </div>
              )}
              <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                <p className="flex gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent-600" /> Ödəniş iş təsdiqlənənə qədər qorunur (demo simulyasiya — real pul tutulmur).
                </p>
                <p>
                  Müştəri üçün əlavə xidmət haqqı yoxdur. Platforma komissiyası freelancerin qazancından tutulur:{' '}
                  <strong className="text-ink-soft">{camp.active ? `bu freelancer üçün hazırda 0% (ilk ${RULES.commission.freeOrderLimit} sifariş kampaniyası)` : `${Math.round(camp.standardRate * 100)}% standart dərəcə`}</strong>.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-bold">Oxşar xidmətlər</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ServiceCard key={r.service.id} item={r} compact />
            ))}
          </div>
        </section>
      )}
      {similarFreelancers.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Oxşar freelancerlər</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similarFreelancers.map((x) => (
              <FreelancerCard key={x.user.id} user={x.user} stats={x.stats} distanceKm={x.distanceKm} servicesCount={x.services.length} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
