import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Accessibility,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  FileSignature,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Home as HomeIcon,
  MapPin,
  Percent,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react'
import { SkillToOffer } from '@/components/landing/SkillToOffer'
import { LogoMark } from '@/components/brand/Logo'
import { CategoryIcon } from '@/components/marketplace/CategoryIcon'
import { FreelancerCard } from '@/components/marketplace/FreelancerCard'
import { LocationPicker } from '@/components/marketplace/LocationPicker'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { CommissionCard } from '@/components/orders/CommissionCard'
import { CoverArt } from '@/components/art/CoverArt'
import { LinkButton } from '@/components/ui/Button'
import { DemoBadge, SectionHeader } from '@/components/ui/Display'
import { Segmented } from '@/components/ui/Tabs'
import { BRAND } from '@/config/brand'
import { RULES } from '@/config/app'
import { CATEGORIES } from '@/config/categories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { rankFreelancers, rankServices } from '@/lib/ranking'
import { activeCampaignMap } from '@/lib/sponsored'
import { isLocalType } from '@/lib/utils'
import { useDB, useLocationPrefs } from '@/store/hooks'

const QUICK = ['Təqdimat', 'Loqo', 'Excel', 'Tərcümə', 'Ad günü tortu', 'Reels montajı']

const fastEase = [0.2, 0.8, 0.2, 1] as const

export default function Landing() {
  usePageTitle()
  const db = useDB()
  const loc = useLocationPrefs()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [howRole, setHowRole] = useState<'client' | 'freelancer'>('client')

  const active = useMemo(() => db.services.filter((s) => s.status === 'active'), [db])
  const ranked = useMemo(() => rankServices(db, active, { userCoords: loc.coords }), [db, active, loc.coords])
  const campaigns = useMemo(() => activeCampaignMap(db), [db])
  const popular = useMemo(() => {
    // Hər freelancerdən bir xidmət — müxtəliflik üçün
    const seen = new Set<string>()
    return [...ranked]
      .sort((a, b) => b.score - a.score)
      .filter((r) => !r.stats.isNew && !seen.has(r.service.freelancerId) && seen.add(r.service.freelancerId))
      .slice(0, 4)
  }, [ranked])
  const local = useMemo(
    () =>
      ranked
        .filter((r) => r.service.deliveryTypes.some(isLocalType))
        .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999) || b.score - a.score)
        .filter((r, i, arr) => arr.findIndex((x) => x.service.freelancerId === r.service.freelancerId) === i)
        .slice(0, 4),
    [ranked],
  )
  const freelancers = useMemo(() => {
    const list = rankFreelancers(db, db.users.filter((u) => db.services.some((s) => s.freelancerId === u.id && s.status === 'active')), { userCoords: loc.coords })
    return {
      featured: [...list].filter((x) => !x.stats.isNew).sort((a, b) => b.score - a.score).slice(0, 4),
      fresh: list.filter((x) => x.stats.isNew).sort((a, b) => b.score - a.score).slice(0, 4),
    }
  }, [db, loc.coords])
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of active) m[s.categoryId] = (m[s.categoryId] ?? 0) + 1
    return m
  }, [active])

  const search = (e: FormEvent) => {
    e.preventDefault()
    nav(`/services${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 size-80 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="page relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="animate-slide-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              <Sparkles className="size-4" /> Azərbaycan üçün ədalətli frilans platforması
            </p>
            <h1 className="mt-5 text-balance text-4xl font-extrabold tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
              {BRAND.heroTitle.replace('fürsətə çevir.', '')}
              <span className="hero-gradient-text bg-gradient-to-r from-brand-500 to-accent-500 bg-clip-text text-transparent">
                fürsətə çevir.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{BRAND.heroSubtitle}</p>
            <form onSubmit={search} role="search" className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-line bg-white p-2 shadow-lift">
              <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden />
              <label htmlFor="hero-search" className="sr-only">
                Hansı xidməti axtarırsınız?
              </label>
              <input id="hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hansı xidməti axtarırsınız?" className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70" />
              <button type="submit" className="h-11 rounded-xl bg-brand-600 px-5 font-semibold text-white transition hover:bg-brand-700">
                Axtar
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Populyar:</span>
              {QUICK.map((t) => (
                <Link key={t} to={`/services?q=${encodeURIComponent(t)}`} className="rounded-full border border-line bg-white px-3 py-1 text-ink-soft transition hover:border-brand-300 hover:text-ink">
                  {t}
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/services" size="lg" iconRight={<ArrowRight className="size-5" />}>
                Xidmətləri kəşf et
              </LinkButton>
              <LinkButton to="/become-freelancer" size="lg" variant="secondary">
                Freelancer ol
              </LinkButton>
            </div>
            <ul className="mt-8 grid max-w-xl gap-3 text-sm text-ink-soft sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <Percent className="size-4 text-accent-600" /> İlk {RULES.commission.freeOrderLimit} sifarişdə 0%
              </li>
              <li className="flex items-center gap-2">
                <Scale className="size-4 text-accent-600" /> Qiymət yarışı yoxdur
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-accent-600" /> Yaxınlıqdakı xidmətlər
              </li>
            </ul>
          </div>

          {/* Vizual kompozisiya (4 kart, yavaş və smooth) */}
          <div className="relative mx-auto hidden h-[460px] w-full max-w-[560px] lg:block" aria-hidden>
            <motion.div
              className="absolute left-4 top-6 w-[340px] overflow-hidden rounded-3xl border border-line bg-white shadow-pop"
              style={{ rotate: -3 }}
              initial={{ opacity: 0, y: 16, rotate: -5 }}
              animate={{ opacity: 1, y: [0, -8, 0], rotate: [-3, -2.2, -3] }}
              transition={{
                opacity: { duration: 0.5, ease: fastEase },
                y: { duration: 8.5, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
              }}
            >
              <CoverArt spec="gen:slides:8" className="aspect-[16/10] w-full" />
            </motion.div>

            <motion.div
              className="absolute right-2 top-20 w-56 rounded-2xl bg-ink p-4 text-white shadow-pop"
              style={{ rotate: 2 }}
              initial={{ opacity: 0, y: 16, rotate: 4 }}
              animate={{ opacity: 1, y: [0, -7, 0], rotate: [2, 2.8, 2] }}
              transition={{
                opacity: { duration: 0.5, ease: fastEase, delay: 0.1 },
                y: { duration: 7.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
                rotate: { duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
              }}
            >
              <p className="text-xs font-semibold text-accent-400">Komissiya</p>
              <p className="mt-1 text-3xl font-extrabold">0%</p>
              <p className="text-xs text-white/70">ilk 20 tamamlanmış sifarişdə</p>
              <div className="mt-3 h-2 rounded-full bg-white/15">
                <div className="h-full w-[60%] rounded-full bg-accent-500" />
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-32 left-8 w-64 rounded-2xl border border-line bg-white p-4 shadow-lift"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, -6, 0] }}
              transition={{
                opacity: { duration: 0.5, ease: fastEase, delay: 0.2 },
                y: { duration: 9.2, repeat: Infinity, ease: 'easeInOut', delay: 1.4 },
              }}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                  <Handshake className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Razılaşma təsdiqləndi</p>
                  <p className="text-xs text-muted">7 gün ərzində 2 düzəliş</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-28 right-10 w-56 rounded-2xl border border-line bg-white p-4 shadow-lift"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, -7, 0] }}
              transition={{
                opacity: { duration: 0.5, ease: fastEase, delay: 0.3 },
                y: { duration: 8.8, repeat: Infinity, ease: 'easeInOut', delay: 2 },
              }}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="size-4 text-brand-600" /> Yasamal · ≈ 1,8 km
              </div>
              <p className="mt-1 text-xs text-muted">Ev tortları — götürmə mümkündür</p>
            </motion.div>

            <motion.div
              className="absolute right-36 top-2 flex size-14 items-center justify-center rounded-2xl bg-white shadow-lift"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: [0, -6, 0] }}
              transition={{
                opacity: { duration: 0.45, ease: fastEase, delay: 0.15 },
                y: { duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
              }}
            >
              <LogoMark size={34} />
            </motion.div>
          </div>
        </div>
      </section>
      <SkillToOffer />

      {/* KATEQORİYALAR */}
      <section className="page py-16">
        <SectionHeader eyebrow="Kateqoriyalar" title="Peşəkar və gündəlik rəqəmsal xidmətlər" description="Proqramçı olmaq şərt deyil: PowerPoint, Excel, Canva, tərcümə, ev tortu və ya foto çəkiliş də gəlir mənbəyi ola bilər." action={<LinkButton to="/services" variant="ghost" iconRight={<ArrowRight className="size-4" />}>Bütün xidmətlər</LinkButton>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {CATEGORIES.map((c, idx) => (
            <Link
              key={c.id}
              to={`/services?cat=${c.id}`}
              className="group animate-slide-up rounded-2xl border border-line bg-white p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift sm:p-5"
              style={{ animationDelay: `${Math.min(idx * 60, 360)}ms` }}
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:scale-105 group-hover:bg-brand-600 group-hover:text-white">
                <CategoryIcon icon={c.icon} className="size-5" />
              </span>
              <p className="mt-4 font-semibold leading-snug text-ink">{c.name}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{c.description}</p>
              <p className="mt-3 text-xs font-medium text-brand-700">{counts[c.id] ?? 0} xidmət</p>
            </Link>
          ))}
        </div>
      </section>

      {/* POPULYAR XİDMƏTLƏR */}
      <section className="page pb-16">
        <SectionHeader eyebrow="Populyar xidmətlər" title="Keyfiyyət və uyğunluğa görə seçilmiş xidmətlər" description="Sıralama sifariş sayına görə deyil: keyfiyyət, vaxtında təhvil, uyğunluq və cavab sürəti nəzərə alınır." action={<LinkButton to="/services" variant="ghost" iconRight={<ArrowRight className="size-4" />}>Hamısına bax</LinkButton>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((r, idx) => (
            <div key={r.service.id} className="animate-slide-up" style={{ animationDelay: `${Math.min(idx * 80, 320)}ms` }}>
              <ServiceCard item={r} sponsoredCampaignId={undefined} />
            </div>
          ))}
        </div>
        {campaigns.size > 0 && <p className="mt-3 text-xs text-muted">Bu bölmə orqanikdir — sponsorlu xidmətlər yalnız axtarış nəticələrində ayrıca “Sponsorlu” nişanı ilə göstərilir.</p>}
      </section>

      {/* NECƏ İŞLƏYİR */}
      <section className="border-y border-line bg-white py-16">
        <div className="page">
          <SectionHeader eyebrow="Necə işləyir?" title="Dörd sadə addım" action={<Segmented value={howRole} onChange={setHowRole} items={[{ value: 'client', label: 'Müştəri üçün' }, { value: 'freelancer', label: 'Freelancer üçün' }]} />} />
          <ol className="grid gap-4 md:grid-cols-4">
            {(howRole === 'client'
              ? [
                  { icon: <Search className="size-5" />, t: 'Xidmət tap və ya elan yerləşdir', d: 'Hazır xidməti seç və ya ağıllı suallarla iş elanı yarat. Büdcəni sən təyin edirsən.' },
                  { icon: <Users className="size-5" />, t: 'Müraciətləri müqayisə et', d: 'Qiymət yarışı yoxdur — keyfiyyət izahı, portfolio, rəylər və təhvil müddətinə bax.' },
                  { icon: <FileSignature className="size-5" />, t: 'Şərtlərdə razılaş', d: 'Standart (7 gün / 2 düzəliş), şərtsiz və ya qarşılıqlı fərdi şərt — iki tərəf təsdiqləyir.' },
                  { icon: <ShieldCheck className="size-5" />, t: 'Təhlükəsiz ödə və təsdiqlə', d: 'Ödəniş iş təsdiqlənənə qədər qorunur (demo eskrou), sonra rəy yazırsan.' },
                ]
              : [
                  { icon: <BadgeCheck className="size-5" />, t: 'Profil və portfolio yarat', d: 'CV-ni idxal et, LinkedIn linkini və işlərini əlavə et — təcrübə layihələri də sayılır.' },
                  { icon: <Briefcase className="size-5" />, t: 'Xidmət yayımla', d: 'Paketlər, təhvil müddəti və razılaşma şərtini seç. Yerli xidmət üçün təxmini məkan.' },
                  { icon: <HeartHandshake className="size-5" />, t: 'Müraciət et', d: 'Müştərinin büdcəsi sabitdir — yanaşman, keyfiyyətin və nümunənlə seçilirsən.' },
                  { icon: <Wallet className="size-5" />, t: 'İlk 20 sifarişdə 0% komissiya', d: 'Qazancın tam sənin. Yeni freelancerlər axtarışda kəşf dəstəyi alır.' },
                ]
            ).map((s, i) => (
              <li
                key={`${howRole}-${s.t}`}
                className="relative rounded-2xl border border-line bg-canvas/60 p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-lift animate-slide-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <span className="absolute right-4 top-4 text-4xl font-black text-ink/[0.06]">{i + 1}</span>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card transition group-hover:scale-105">{s.icon}</span>
                <p className="mt-4 font-semibold">{s.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* KOMİSSİYA */}
      <section className="page py-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-ink to-[#1d3150] p-8 text-white sm:p-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow !text-accent-400">Yeni freelancerlərə dəstək</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">İlk {RULES.commission.freeOrderLimit} sifarişində 0% komissiya!</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-white/75">
              İlk sifarişini almaq ən çətin addımdır. Buna görə ilk {RULES.commission.freeOrderLimit} tamamlanmış sifarişdə platforma heç bir komissiya tutmur. Sonra standart dərəcə ({Math.round(RULES.commission.standardRate * 100)}%, demo dəyər) sifarişdən əvvəl açıq göstərilir — gizli sürpriz yoxdur.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to="/become-freelancer" variant="success" size="lg">
                Freelancer ol
              </LinkButton>
              <LinkButton to="/how-it-works#fairness" size="lg" variant="ghost" className="!text-white hover:!bg-white/10">
                Necə hesablanır?
              </LinkButton>
            </div>
          </div>
          <CommissionCard status={{ completed: 12, limit: RULES.commission.freeOrderLimit, usedFree: 12, remainingFree: 8, active: true, standardRate: RULES.commission.standardRate }} className="!bg-white/5 ring-1 ring-white/10" />
        </div>
      </section>

      {/* FREELANCERLƏR */}
      <section className="page pb-16">
        <SectionHeader eyebrow="Seçilmiş freelancerlər" title="Keyfiyyətə görə, sifariş sayına görə yox" description="Profil kartına klikləyin — reytinq, rəylər, vaxtında təhvil və doğrulama göstəriciləri açılacaq." action={<DemoBadge label="Nümayiş profilləri" />} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {freelancers.featured.map((x) => (
            <FreelancerCard key={x.user.id} user={x.user} stats={x.stats} distanceKm={x.distanceKm} servicesCount={x.services.length} />
          ))}
        </div>
      </section>

      {freelancers.fresh.length > 0 && (
        <section className="border-y border-line bg-accent-50/50 py-16">
          <div className="page">
            <SectionHeader eyebrow="Yeni freelancerlər" title="Hələ rəyi az olan, amma işini bacaranlar" description="Yeni profillər axtarışda nəzarətli kəşf dəstəyi alır — saxta rəy və ya uydurma sifariş olmadan." action={<LinkButton to="/freelancers?new=1" variant="ghost" iconRight={<ArrowRight className="size-4" />}>Hamısı</LinkButton>} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {freelancers.fresh.map((x) => (
                <FreelancerCard key={x.user.id} user={x.user} stats={x.stats} distanceKm={x.distanceKm} servicesCount={x.services.length} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* YAXINLIQDAKI XİDMƏTLƏR */}
      <section className="page py-16">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <div>
            <p className="eyebrow mb-2">Yaxınlıqdakı xidmətlər</p>
            <h2 className="section-title">Ev tortu, foto, hədiyyə — yaxınlıqda</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">Yerli xidmətlər məsafəyə görə sıralanır ki, yol və çatdırılma xərci azalsın. Dəqiq ünvan heç vaxt göstərilmir.</p>
            <div className="card mt-6 p-4">
              <LocationPicker compact showRadius={false} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {local.map((r) => (
              <ServiceCard key={r.service.id} item={r} compact showReasons={false} />
            ))}
          </div>
        </div>
      </section>

      {/* NİYƏ COMPASS */}
      <section className="border-t border-line bg-white py-16">
        <div className="page">
          <SectionHeader eyebrow={`Niyə ${BRAND.name}?`} title="Etimad yaradırıq — saxta etimad yox" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: <Scale className="size-5" />, t: 'Qiymət yarışı yoxdur', d: 'Elanlarda büdcəni müştəri təyin edir. Freelancerlər bir-birinin qiymətini endirmir — keyfiyyətlə seçilir.' },
              { icon: <Star className="size-5" />, t: 'Şəffaf rəylər', d: 'Rəylər yalnız tamamlanmış sifarişlərdən gəlir. Yeni hesablar üçün rəqəm uydurulmur.' },
              { icon: <FileSignature className="size-5" />, t: 'Ədalətli razılaşma', d: 'Standart şərt — 7 gün ərzində 2 düzəliş. Limitsiz düzəliş tələbi yoxdur.' },
              { icon: <ShieldCheck className="size-5" />, t: 'Qorunan ödəniş', d: 'Konsept: ödəniş iş təsdiqlənənə qədər saxlanılır. Prototipdə tam simulyasiyadır.' },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl border border-line p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-lift">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-50 text-accent-700">{x.icon}</span>
                <p className="mt-4 font-semibold">{x.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOSİAL ƏLÇATANLIQ */}
      <section className="page py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">Sosial əlçatanlıq</p>
            <h2 className="section-title text-balance">Məkan məhdudiyyəti olmadan dayanıqlı gəlir</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">Regionlarda yaşayan gənclər, tələbələr, evdən işləmək istəyənlər, qadınlar və sosial həssas qruplar üçün sadə interfeys, aydın dil və klaviatura ilə tam idarəetmə.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to="/become-freelancer">Bacarığını gəlirə çevir</LinkButton>
              <LinkButton to="/jobs" variant="secondary">
                Açıq elanlar
              </LinkButton>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: <MapPin className="size-5" />, t: 'Region sakinləri', d: 'Qəbələ, Qax, Şəki — Bakıdakı və xaricdəki müştərilərə məsafədən xidmət.' },
              { icon: <GraduationCap className="size-5" />, t: 'Tələbələr və gənclər', d: 'Təcrübə layihələri portfolioda ayrıca göstərilir — ilk iş üçün sübut.' },
              { icon: <HomeIcon className="size-5" />, t: 'Evdən işləyənlər', d: 'Ev tortu, əl işi, tərcümə — çevik iş qrafiki ilə.' },
              { icon: <Accessibility className="size-5" />, t: 'Əlçatan dizayn', d: 'Böyük kliklənən sahələr, yüksək kontrast, ekran oxuyucu etiketləri.' },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl border border-line bg-white p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-lift">
                <span className="text-brand-600">{x.icon}</span>
                <p className="mt-3 font-semibold">{x.t}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}


