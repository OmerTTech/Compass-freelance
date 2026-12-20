/**
 * Smart Match — sübut əsaslı uyğunlaşma mühərriki.
 *
 * Müştərinin ətraflı yazdığı tələbdən bacarıq, sahə və alətləri çıxarır, sonra hər freelancerin
 * real sübutlarını yoxlayır: CV, LinkedIn idxalı, portfolio postları, xidmətlər, rəylər və iş təcrübəsi.
 * Bal izah olunandır: hər komponent və hər sübut göstərilir.
 *
 * Qeyd: hesablama brauzerdə, açıq qaydalar əsasında aparılır (AI modeli çağırılmır).
 * Sifariş sayı tək başına üstünlük vermir — yeni hesab da güclü CV/LinkedIn ilə önə çıxa bilər.
 */
import { CITIES, cityNames } from '@/config/locations'
import { getSubcategory } from '@/config/categories'
import { courseForSkill } from '@/data/courses'
import { completedOrderCount } from './commission'
import { SKILLS } from './skills'
import { normalize } from './utils'
import type { DB, ID, Job, PortfolioItem, Service, User } from '@/types'

/* ------------------------------------------------------------------ */
/* Lüğət                                                               */
/* ------------------------------------------------------------------ */

export type ReqKind = 'domain' | 'skill' | 'tool'

export interface Term {
  id: string
  label: string
  kind: ReqKind
  aliases: string[]
  group?: 'web' | 'mobile' | 'design' | 'data'
  /** Standart çəkini dəyişmək üçün (ümumi və ya ikinci dərəcəli tələblər) */
  weight?: number
}

const WEB_TERMS: Term[] = [
  { id: 'ecommerce', label: 'E-ticarət', kind: 'domain', group: 'web', aliases: ['e-ticaret', 'eticaret', 'ticaret sayt', 'onlayn magaza', 'online magaza', 'internet magaza', 'e-commerce', 'ecommerce', 'online store', 'onlayn satis', 'sebet', 'checkout', 'magaza sayti', 'woocommerce', 'shopify', 'magento', 'online shop', 'web shop', 'webshop', 'e-shop', 'shopping cart', 'cart', 'storefront'] },
  { id: 'food-ordering', label: 'Onlayn sifariş / menyu', kind: 'domain', group: 'web', weight: 1, aliases: ['onlayn sifaris', 'online sifaris', 'sifaris sayti', 'menyu sayti', 'restoran sayt', 'kafe sayt', 'kafe ucun sayt', 'food order', 'online ordering', 'food ordering', 'ordering website', 'ordering site', 'order online', 'restaurant website', 'cafe website', 'café website'] },
  { id: 'landing', label: 'Landing səhifə', kind: 'domain', group: 'web', aliases: ['landing', 'tanitim sayti', 'bir sehifelik', 'landing page', 'one-page'] },
  { id: 'corporate-site', label: 'Korporativ sayt', kind: 'domain', group: 'web', aliases: ['korporativ sayt', 'sirket sayti', 'biznes sayti', 'korporativ veb', 'corporate website', 'company website', 'business website'] },
  { id: 'website', label: 'Veb sayt', weight: 0.7, kind: 'skill', group: 'web', aliases: ['sayt', 'veb', 'website', 'web site', 'html', 'css', 'frontend', 'front-end', 'veb developer', 'web developer', 'full-stack'] },
  { id: 'payments', label: 'Ödəniş inteqrasiyası', kind: 'skill', group: 'web', aliases: ['onlayn odenis', 'odenis inteqrasiya', 'odenis sistemi', 'kartla odenis', 'kartla', 'payment', 'taksit', 'stripe', 'checkout', 'odenis (demo)', 'odenis axini', 'payments', 'card payment', 'online payment'] },
  { id: 'admin-panel', label: 'Admin panel', kind: 'skill', group: 'web', aliases: ['admin panel', 'admin', 'idare paneli', 'cms', 'mehsul elave', 'mehsul idare', 'admin dashboard', 'back office'] },
  { id: 'responsive', label: 'Mobil uyğunluq', weight: 0.8, kind: 'skill', group: 'web', aliases: ['mobil uygun', 'responsive', 'mobile friendly', 'mobil versiya', 'mobil interfeys', 'mobile-friendly', 'responsive design', 'works on mobile'] },
  { id: 'performance', label: 'Sürət optimizasiyası', weight: 0.8, kind: 'skill', group: 'web', aliases: ['suretli', 'suret', 'performans', 'optimizasiya', 'pagespeed', 'lighthouse', 'yuklenme', 'fast', 'speed', 'performance', 'page speed', 'fast loading'] },
  { id: 'seo', label: 'SEO', weight: 0.8, kind: 'skill', group: 'web', aliases: ['seo', 'axtaris sistem'] },
  { id: 'delivery-zones', label: 'Çatdırılma inteqrasiyası', weight: 0.6, kind: 'skill', group: 'web', aliases: ['catdirilma zon', 'catdirilma', 'delivery', 'delivery zones', 'shipping'] },
  { id: 'design-system', label: 'Dizayn sistemi', kind: 'skill', group: 'web', aliases: ['dizayn sistem', 'design system', 'komponent kitabxana', 'storybook'] },
  { id: 'mobile-app', label: 'Mobil tətbiq', kind: 'domain', group: 'mobile', aliases: ['mobil tetbiq', 'android', 'ios', 'flutter', 'react native', 'mobile app', 'ios app', 'android app'] },
  // Alətlər / kitabxanalar
  { id: 'react', label: 'React', kind: 'tool', group: 'web', aliases: ['react'] },
  { id: 'nextjs', label: 'Next.js', kind: 'tool', group: 'web', aliases: ['next.js', 'nextjs', 'next js'] },
  { id: 'vue', label: 'Vue', kind: 'tool', group: 'web', aliases: ['vue', 'nuxt'] },
  { id: 'angular', label: 'Angular', kind: 'tool', group: 'web', aliases: ['angular'] },
  { id: 'typescript', label: 'TypeScript', kind: 'tool', group: 'web', aliases: ['typescript'] },
  { id: 'nodejs', label: 'Node.js', kind: 'tool', group: 'web', aliases: ['node.js', 'nodejs', 'node js', 'express'] },
  { id: 'php', label: 'PHP', kind: 'tool', group: 'web', aliases: ['php'] },
  { id: 'laravel', label: 'Laravel', kind: 'tool', group: 'web', aliases: ['laravel'] },
  { id: 'wordpress', label: 'WordPress', kind: 'tool', group: 'web', aliases: ['wordpress'] },
  { id: 'woocommerce', label: 'WooCommerce', kind: 'tool', group: 'web', aliases: ['woocommerce'] },
  { id: 'shopify', label: 'Shopify', kind: 'tool', group: 'web', aliases: ['shopify'] },
  { id: 'magento', label: 'Magento', kind: 'tool', group: 'web', aliases: ['magento'] },
  { id: 'tailwind', label: 'Tailwind CSS', kind: 'tool', group: 'web', aliases: ['tailwind'] },
  { id: 'bootstrap', label: 'Bootstrap', kind: 'tool', group: 'web', aliases: ['bootstrap'] },
  { id: 'mui', label: 'Material UI', kind: 'tool', group: 'web', aliases: ['material ui', 'mui'] },
  { id: 'shadcn', label: 'shadcn/ui', kind: 'tool', group: 'web', aliases: ['shadcn'] },
  { id: 'redux', label: 'Redux', kind: 'tool', group: 'web', aliases: ['redux'] },
  { id: 'framer', label: 'Framer Motion', kind: 'tool', group: 'web', aliases: ['framer motion', 'framer'] },
  { id: 'storybook', label: 'Storybook', kind: 'tool', group: 'web', aliases: ['storybook'] },
  { id: 'figma-tool', label: 'Figma', kind: 'tool', group: 'web', aliases: ['figma'] },
  { id: 'postgres', label: 'PostgreSQL', kind: 'tool', group: 'web', aliases: ['postgresql', 'postgres'] },
  { id: 'mysql', label: 'MySQL', kind: 'tool', group: 'web', aliases: ['mysql'] },
  { id: 'mongodb', label: 'MongoDB', kind: 'tool', group: 'web', aliases: ['mongodb', 'mongo'] },
  { id: 'microservices', label: 'Mikroservislər', kind: 'tool', group: 'web', aliases: ['mikroservis', 'microservice', 'microservices'] },
  { id: 'api', label: 'API inteqrasiyası', kind: 'tool', group: 'web', aliases: ['api', 'rest', 'api integration'] },
]

/** Ümumi bacarıq lüğətindən (veb xaricində) terminlər */
/** Smart Match üçün çox ümumi ləqəblər (yanlış uyğunluq yaradır) */
const GENERIC = new Set(['cedvel', 'dizayn', 'video', 'foto', 'analiz', 'ders', 'call', 'bot', 'hediyye', 'sam', 'kontent', 'formul', 'muellim', 'operator', 'balans', 'yazi yaz', 'sabun', 'brend'])
const EXTRA_ALIASES: Record<string, string[]> = { 'sk:logo': ['brend identika', 'korporativ stil', 'brendbuk'] }
const SKILL_TERMS: Term[] = SKILLS.filter((s) => !['web', 'javascript'].includes(s.id)).map((s) => ({
  id: `sk:${s.id}`,
  label: s.name,
  kind: 'skill' as const,
  aliases: [...new Set([s.name, ...s.aliases, ...(EXTRA_ALIASES[`sk:${s.id}`] ?? [])].map((a) => normalize(a).trim()).filter((a) => a.length >= 2 && !GENERIC.has(a)))],
  group: s.categoryId === 'design' ? ('design' as const) : s.categoryId === 'office' ? ('data' as const) : undefined,
}))

export const TERMS: Term[] = [...WEB_TERMS.map((t) => ({ ...t, aliases: t.aliases.map((a) => normalize(a)) })), ...SKILL_TERMS]
const TERM_BY_ID = new Map(TERMS.map((t) => [t.id, t]))
export const termById = (id: string) => TERM_BY_ID.get(id)

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const PATTERNS: Array<{ id: string; re: RegExp }> = TERMS.flatMap((t) =>
  t.aliases.map((a) => ({
    id: t.id,
    // Qısa ləqəblər (seo, php, ui) tam söz kimi; uzunlar şəkilçi ilə də ("saytı", "mağazası")
    re: new RegExp(`(?:^|[^a-z0-9])${esc(a)}${a.length <= 3 ? '(?![a-z0-9])' : ''}`),
  })),
)

const textCache = new Map<string, Set<string>>()
/** Mətndən terminləri çıxarır */
export function termsOf(text: string | undefined): Set<string> {
  if (!text) return new Set()
  const hit = textCache.get(text)
  if (hit) return hit
  const n = ` ${normalize(text)} `
  const out = new Set<string>()
  for (const p of PATTERNS) if (!out.has(p.id) && p.re.test(n)) out.add(p.id)
  // "e-ticarət" həm də "veb sayt" deməkdir
  if (out.has('ecommerce') || out.has('food-ordering') || out.has('landing') || out.has('corporate-site')) out.add('website')
  if (textCache.size > 4000) textCache.clear()
  textCache.set(text, out)
  return out
}

/* ------------------------------------------------------------------ */
/* Sorğu                                                               */
/* ------------------------------------------------------------------ */

export interface Requirement {
  id: string
  label: string
  kind: ReqKind
  weight: number
}

export interface ParsedQuery {
  text: string
  reqs: Requirement[]
  budget?: number
  days?: number
  city?: string
  group?: Term['group']
}

const KIND_WEIGHT: Record<ReqKind, number> = { domain: 1.5, skill: 1.1, tool: 1 }

export function makeReq(id: string): Requirement | null {
  const t = termById(id)
  return t ? { id: t.id, label: t.label, kind: t.kind, weight: t.weight ?? KIND_WEIGHT[t.kind] } : null
}

export function parseQuery(text: string, extraIds: string[] = [], removedIds: string[] = []): ParsedQuery {
  const ids = new Set([...termsOf(text), ...extraIds])
  for (const r of removedIds) ids.delete(r)
  const reqs = [...ids].map(makeReq).filter((r): r is Requirement => Boolean(r))
  reqs.sort((a, b) => b.weight - a.weight)
  const n = normalize(text)
  const money = /(\d[\d\s]{1,6})\s*(azn|manat|₼)/.exec(n)
  const dur = /(\d{1,3})\s*(gun|hefte|days?|weeks?)/.exec(n)
  const city = CITIES.find((c) => cityNames(c).some((nm) => new RegExp(`(?:^|[^a-z])${esc(normalize(nm))}`).test(n)))
  const groups = reqs.map((r) => termById(r.id)?.group).filter(Boolean)
  return {
    text,
    reqs,
    budget: money ? Number(money[1].replace(/\s/g, '')) : undefined,
    days: dur ? Number(dur[1]) * (dur[2].startsWith('hef') || dur[2].startsWith('week') ? 7 : 1) : undefined,
    city: city?.name,
    group: (groups[0] as Term['group']) ?? undefined,
  }
}

/** Elanın mətnindən tələblər */
export function jobQuery(job: Job): ParsedQuery {
  const sub = getSubcategory(job.subcategoryId)
  const text = [job.title, job.description, ...job.requirements.map((r) => `${r.label}: ${r.value}`), sub?.sub.name, sub?.category.name].filter(Boolean).join('. ')
  const q = parseQuery(text)
  // Alt kateqoriyanın bacarığı da tələbdir (məs. "logo" → Loqo)
  const viaSub = SKILLS.find((s) => s.subcategoryId === job.subcategoryId)
  if (viaSub && !['web', 'javascript'].includes(viaSub.id) && !q.reqs.some((r) => r.id === `sk:${viaSub.id}`)) {
    const r = makeReq(`sk:${viaSub.id}`)
    if (r) q.reqs.push(r)
  }
  q.budget = job.budget
  return q
}

/* ------------------------------------------------------------------ */
/* Sübutlar                                                            */
/* ------------------------------------------------------------------ */

export type EvidenceSource = 'portfolio' | 'order' | 'review' | 'experience' | 'cv' | 'linkedin' | 'service' | 'profile'

export interface Evidence {
  source: EvidenceSource
  title: string
  detail?: string
  link?: string
  terms: Set<string>
  strength: number
  /** Layihə sayılır (portfolio, sifariş, iş təcrübəsi) */
  project: boolean
}

export const SOURCE_LABEL: Record<EvidenceSource, string> = {
  portfolio: 'Portfolio postu',
  order: 'Tamamlanmış sifariş',
  review: 'Müştəri rəyi',
  experience: 'İş təcrübəsi',
  cv: 'CV',
  linkedin: 'LinkedIn',
  service: 'Xidmət',
  profile: 'Profil',
}

export interface TalentFacts {
  user: User
  /** Profilin əsas sahəsi: başlıq, bacarıqlar və xidmət kateqoriyalarındakı terminlər */
  core: Set<string>
  evidence: Evidence[]
  years: number
  hasCv: boolean
  hasLinkedIn: boolean
  portfolioCount: number
  reviewCount: number
  ratingAvg?: number
  completed: number
  isNew: boolean
  onTime?: number
}

function yearsFrom(periods: string[]): number {
  const now = new Date().getFullYear()
  let min = Infinity
  let max = -Infinity
  for (const p of periods) {
    const ys = [...p.matchAll(/(19|20)\d{2}/g)].map((m) => Number(m[0]))
    if (!ys.length) continue
    min = Math.min(min, ...ys)
    max = Math.max(max, /indi|hazırda|present|now/i.test(p) ? now : Math.max(...ys))
  }
  return Number.isFinite(min) ? Math.max(0, max - min) : 0
}

const factsCache = new WeakMap<DB, Map<ID, TalentFacts>>()

export function talentFacts(db: DB, user: User): TalentFacts {
  let byUser = factsCache.get(db)
  if (!byUser) {
    byUser = new Map()
    factsCache.set(db, byUser)
  }
  const cached = byUser.get(user.id)
  if (cached) return cached

  const ev: Evidence[] = []
  const linkedInCv = Boolean(user.cv && user.cv.source.startsWith('linkedin'))
  const portfolio = db.portfolio.filter((p) => p.userId === user.id && p.visibility === 'public')
  for (const p of portfolio)
    ev.push({
      source: 'portfolio',
      title: p.title,
      detail: p.description,
      link: `/freelancers/${user.id}?tab=portfolio&p=${p.id}`,
      terms: termsOf([p.title, p.description, ...p.skills, p.role].join('. ')),
      strength: p.projectType === 'client' ? 0.92 : 0.78,
      project: true,
    })
  for (const o of db.orders)
    if (o.freelancerId === user.id && o.status === 'completed')
      ev.push({ source: 'order', title: o.title, link: undefined, terms: termsOf(`${o.title}. ${o.scope.join(', ')}`), strength: 0.95, project: true })
  const reviews = db.reviews.filter((r) => r.freelancerId === user.id)
  for (const r of reviews)
    ev.push({ source: 'review', title: r.serviceTitle, detail: `${r.rating}★ — ${r.comment}`, terms: termsOf(`${r.serviceTitle}. ${r.comment}`), strength: 0.55 + (r.rating / 5) * 0.35, project: false })
  for (const x of user.experience)
    ev.push({ source: linkedInCv ? 'linkedin' : 'experience', title: `${x.title} — ${x.company}`, detail: [x.period, x.description].filter(Boolean).join(' · '), terms: termsOf(`${x.title}. ${x.description ?? ''}`), strength: 0.82, project: true })
  if (user.cv?.rawText)
    ev.push({ source: linkedInCv ? 'linkedin' : 'cv', title: linkedInCv ? 'LinkedIn profili (PDF idxal)' : `CV: ${user.cv.fileName ?? 'yüklənmiş fayl'}`, link: `/cv/${user.id}`, terms: termsOf(user.cv.rawText), strength: 0.8, project: false })
  for (const s of db.services)
    if (s.freelancerId === user.id && s.status === 'active')
      ev.push({ source: 'service', title: s.title, link: `/services/${s.id}`, terms: termsOf([s.title, s.description, ...s.tags, getSubcategory(s.subcategoryId)?.sub.name].join('. ')), strength: 0.6, project: false })
  if (user.skills.length || user.headline || user.bio)
    ev.push({ source: 'profile', title: user.headline ?? 'Profil bacarıqları', detail: user.skills.join(', '), terms: termsOf([user.headline, user.bio, ...user.skills].join('. ')), strength: 0.45, project: false })

  const periods = user.experience.map((x) => x.period)
  if (user.cv?.rawText) periods.push(...(user.cv.rawText.match(/(19|20)\d{2}\s*[—–-]\s*((19|20)\d{2}|indi)/g) ?? []))
  const ratingAvg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : undefined
  const completed = completedOrderCount(db, user.id) + (user.demo?.completedBaseline ?? 0)
  const core = new Set(termsOf([user.headline, ...user.skills, ...db.services.filter((s) => s.freelancerId === user.id && s.status === 'active').map((s) => getSubcategory(s.subcategoryId)?.sub.name)].join('. ')))
  const facts: TalentFacts = {
    user,
    core,
    evidence: ev,
    years: yearsFrom(periods),
    hasCv: Boolean(user.cv?.rawText),
    hasLinkedIn: Boolean(user.links.linkedin) || linkedInCv,
    portfolioCount: portfolio.length,
    reviewCount: reviews.length,
    ratingAvg,
    completed,
    isNew: completed === 0 && reviews.length === 0,
    onTime: user.demo?.metrics.onTime,
  }
  byUser.set(user.id, facts)
  return facts
}

/* ------------------------------------------------------------------ */
/* Bal                                                                 */
/* ------------------------------------------------------------------ */

export interface ScoreParts {
  /** Tələblərin sübutla örtülməsi */
  coverage: number
  /** Hər tələb üçün neçə müstəqil sübut */
  depth: number
  /** Bu sahədə (məs. e-ticarət) layihə sayı */
  domain: number
  /** Əlaqəli alət və kitabxanaların genişliyi */
  stack: number
  /** Rəy, vaxtında təhvil (yeni hesab cəzalandırılmır) */
  quality: number
  /** İllərlə təcrübə */
  seniority: number
  /** CV, LinkedIn, portfolio, təsdiqlər */
  trust: number
}

export const PART_LABEL: Record<keyof ScoreParts, string> = {
  coverage: 'Tələblərə uyğunluq',
  depth: 'Sübutun dərinliyi',
  domain: 'Sahə təcrübəsi',
  stack: 'Texnologiya yığını',
  quality: 'Keyfiyyət',
  seniority: 'Təcrübə ili',
  trust: 'Etibar mənbələri',
}

const WEIGHTS: ScoreParts = { coverage: 0.4, depth: 0.14, domain: 0.14, stack: 0.08, quality: 0.1, seniority: 0.07, trust: 0.07 }

export interface ReqHit {
  req: Requirement
  strength: number
  evidence: Evidence[]
}

export interface TalentMatch {
  user: User
  facts: TalentFacts
  score: number
  parts: ScoreParts
  hits: ReqHit[]
  missing: Requirement[]
  domainProjects: number
  stackTools: string[]
  highlights: string[]
  newButStrong: boolean
  /** Tələblərin profilin əsas sahəsinə düşən payı (0–1) */
  coreShare: number
}

const curve = (raw: number) => Math.min(99.2, 100 * (1 - Math.pow(1 - Math.max(0, Math.min(1, raw)), 1.9)))
const round1 = (v: number) => Math.round(v * 10) / 10

export function scoreTalent(db: DB, user: User, q: ParsedQuery, factsOverride?: TalentFacts): TalentMatch {
  const f = factsOverride ?? talentFacts(db, user)
  const hits: ReqHit[] = []
  const missing: Requirement[] = []
  let wSum = 0
  let cov = 0
  let dep = 0
  // Tələb profilin əsas sahəsindədir: eyni termin və ya eyni qrup (məs. veb developer üçün "admin panel")
  const coreGroups = new Set([...f.core].filter((id) => id === 'website' || termById(id)?.kind !== 'skill').map((id) => termById(id)?.group).filter(Boolean))
  const isCore = (id: string) => f.core.has(id) || Boolean(termById(id)?.group && coreGroups.has(termById(id)!.group))
  for (const r of q.reqs) {
    const evs = f.evidence.filter((e) => e.terms.has(r.id))
    // Profilin əsas sahəsi deyilsə (məs. tərcüməçinin portfoliosunda təsadüfən "sayt" sözü), sübut zəif sayılır
    const combined = 1 - evs.reduce((p, e) => p * (1 - e.strength), 1)
    const strength = isCore(r.id) ? combined : Math.min(0.45, combined * 0.6)
    const solid = evs.filter((e) => e.source !== 'profile' && e.source !== 'service').length
    wSum += r.weight
    cov += r.weight * strength
    dep += r.weight * Math.min(1, solid / 4)
    if (evs.length) hits.push({ req: r, strength, evidence: [...evs].sort((a, b) => b.strength - a.strength) })
    else missing.push(r)
  }
  const coverage = wSum ? cov / wSum : 0
  const coreShare = wSum ? q.reqs.reduce((a, r) => a + (isCore(r.id) ? r.weight : 0), 0) / wSum : 0
  const depth = wSum ? dep / wSum : 0

  // Sahə: sorğudakı domen terminləri (yoxdursa — bütün tələblər) üzrə layihələr
  const domainIds = q.reqs.filter((r) => r.kind === 'domain').map((r) => r.id)
  const keyIds = domainIds.length ? domainIds : q.reqs.filter((r) => r.kind !== 'tool').map((r) => r.id)
  const domainProjects = f.evidence.filter((e) => e.project && keyIds.some((id) => e.terms.has(id))).length
  const domain = keyIds.length ? 1 - Math.exp(-domainProjects / 3) : 0

  // Texnologiya yığını: eyni qrupdakı alətlər (tələb edilənlərdən əlavə)
  const group = q.group
  const known = new Set<string>()
  for (const e of f.evidence) for (const t of e.terms) known.add(t)
  const stackTools = [...known].filter((id) => {
    const t = termById(id)
    return t?.kind === 'tool' && (!group || t.group === group)
  })
  const stack = group ? 1 - Math.exp(-stackTools.length / 5) : 0.5

  let quality = 0.62
  if (f.reviewCount) {
    const bayes = ((f.ratingAvg ?? 4.4) * f.reviewCount + 4.4 * 3) / (f.reviewCount + 3)
    quality = Math.max(0, Math.min(1, (bayes - 3.4) / 1.6))
  }
  if (f.onTime !== undefined) quality = quality * 0.6 + f.onTime * 0.4
  const seniority = 1 - Math.exp(-f.years / 5)
  const v = user.verification
  const trust = Math.min(1, (f.hasCv ? 0.3 : 0) + (f.hasLinkedIn ? 0.25 : 0) + (f.portfolioCount ? 0.25 : 0) + (v.email !== 'none' || v.phone !== 'none' ? 0.1 : 0) + (v.identity !== 'none' ? 0.1 : 0))

  const parts: ScoreParts = { coverage, depth, domain, stack, quality, seniority, trust }
  let raw = (Object.keys(WEIGHTS) as Array<keyof ScoreParts>).reduce((s, k) => s + WEIGHTS[k] * parts[k], 0)
  if (!q.reqs.length) raw = 0
  // Heç bir tələbi örtməyən namizəd yuxarı qalxmasın
  if (coverage < 0.2) raw *= 0.55
  // Bal əsasən tələblərə uyğunluqdan asılıdır: reytinq və etibar zəif uyğunluğu "şişirtməsin"
  raw *= 0.45 + 0.55 * coverage
  // Tələb profilin əsas sahəsi deyilsə (yalnız təsadüfi qeyd), bal aşağı düşür
  raw *= 0.6 + 0.4 * coreShare
  const score = round1(curve(raw))

  const highlights: string[] = []
  if (domainProjects >= 3 && domainIds.length) highlights.push(`${domainProjects} ${termById(domainIds[0])?.label.toLowerCase()} layihəsi`)
  if (stackTools.length >= 6) highlights.push(`${stackTools.length} alət və kitabxana`)
  if (f.years >= 8) highlights.push(`${f.years} il təcrübə`)
  if (f.ratingAvg && f.reviewCount >= 2) highlights.push(`${f.ratingAvg.toFixed(1)}★ · ${f.reviewCount} rəy`)
  const newButStrong = f.isNew && (f.hasCv || f.hasLinkedIn) && coverage >= 0.5

  return { user, facts: f, score, parts, hits, missing, domainProjects, stackTools, highlights, newButStrong, coreShare }
}

/** Müştəri üçün: freelancerləri sıralayır */
export function matchTalent(db: DB, q: ParsedQuery, opts: { excludeId?: ID; limit?: number } = {}): TalentMatch[] {
  if (!q.reqs.length) return []
  const pool = db.users.filter((u) => u.id !== opts.excludeId && (u.rolePreference !== 'client' || db.services.some((s) => s.freelancerId === u.id)))
  const all = pool
    .map((u) => scoreTalent(db, u, q))
    .filter((m) => m.parts.coverage >= 0.25 && m.score >= 45)
    .sort((a, b) => b.score - a.score)
  // Əsas sahəsi uyğun olanlar öndə; təsadüfi uyğunluqlar yalnız nəticə azdırsa əlavə olunur
  const core = all.filter((m) => m.coreShare >= 0.5)
  const side = all.filter((m) => m.coreShare < 0.5 && m.score >= 55)
  return (core.length >= 5 ? core : [...core, ...side.slice(0, 5 - core.length)]).slice(0, opts.limit ?? 15)
}

/** Sorğuya uyğun xidmətlər: xidmətin öz mətni × freelancerin balı */
export function matchServices(db: DB, q: ParsedQuery, talents: TalentMatch[], limit = 6): Array<{ service: Service; score: number }> {
  if (!q.reqs.length) return []
  const byUser = new Map(talents.map((t) => [t.user.id, t.score]))
  const wSum = q.reqs.reduce((s, r) => s + r.weight, 0)
  return db.services
    .filter((s) => s.status === 'active')
    .map((s) => {
      const terms = termsOf([s.title, s.description, ...s.tags, getSubcategory(s.subcategoryId)?.sub.name].join('. '))
      const own = q.reqs.reduce((a, r) => a + (terms.has(r.id) ? r.weight : 0), 0) / wSum
      const fs = byUser.get(s.freelancerId) ?? 40
      return { service: s, score: round1(own * 60 + fs * 0.4) }
    })
    .filter((x) => x.score >= 45)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

/* ------------------------------------------------------------------ */
/* Freelancer üçün: uyğun işlər                                        */
/* ------------------------------------------------------------------ */

export interface WorkMatch {
  job: Job
  match: TalentMatch
  score: number
  gaps: Array<{ label: string; link: string; course?: string }>
}

export function matchWork(db: DB, user: User, focusText = '', limit = 15): WorkMatch[] {
  const focus = termsOf(focusText)
  // Axtarışda yazılan bacarıq da (öz sözü ilə) zəif sübut kimi profilə əlavə olunur
  const base = talentFacts(db, user)
  const facts: TalentFacts = focus.size
    ? {
        ...base,
        core: new Set([...base.core, ...focus]),
        evidence: [...base.evidence, { source: 'profile', title: focusText, terms: focus, strength: 0.5, project: false }],
      }
    : base
  return db.jobs
    .filter((j) => j.status === 'open' && j.clientId !== user.id)
    .map((job) => {
      const q = jobQuery(job)
      const match = scoreTalent(db, user, q, facts)
      // Elanın əsas sahəsi: alt kateqoriya (yoxdursa başlıq). Yalnız təsvirdə keçən qeyd zəif sayılır.
      const sub = getSubcategory(job.subcategoryId)
      const viaSub = SKILLS.find((s) => s.subcategoryId === job.subcategoryId)
      const primary = sub ? new Set([...termsOf(sub.sub.name), ...(viaSub ? [`sk:${viaSub.id}`] : [])]) : termsOf(job.title)
      if ([...primary].some((id) => termById(id)?.group === 'web')) primary.add('website')
      const inPrimary = [...focus].some((id) => primary.has(id))
      const inReqs = q.reqs.some((r) => focus.has(r.id))
      const overlap = !focus.size ? 1 : inPrimary ? 1 : inReqs ? 0.35 : 0
      // Elan tələblərinin nə qədəri yazdığınız bacarıqla və ya profil sübutları ilə örtülür
      const wAll = q.reqs.reduce((a, r) => a + r.weight, 0) || 1
      const hitShare = q.reqs.reduce((a, r) => a + (focus.has(r.id) || match.hits.some((h) => h.req.id === r.id) ? r.weight : 0), 0) / wAll
      const fit = 0.6 * overlap + 0.4 * hitShare
      const score = focus.size ? round1(Math.min(99.2, match.score * 0.45 + fit * 100 * 0.55)) : match.score
      const gaps = match.missing
        .filter((r) => r.id.startsWith('sk:'))
        .map((r) => {
          const course = courseForSkill(r.id.slice(3))
          return { label: r.label, link: course ? `/akademiya/${course.id}` : '/akademiya', course: course?.title }
        })
      return { job, match, score, gaps, overlap }
    })
    // Axtarış varsa: elan həmin sahəyə aid olmalıdır (məs. "veb sayt" yazanda PowerPoint işi çıxmasın)
    .filter((w) => (!focus.size ? w.match.parts.coverage >= 0.25 && w.score >= 40 : w.overlap === 1 ? w.score >= 30 : w.overlap > 0 && w.score >= 50))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ job, match, score, gaps }) => ({ job, match, score, gaps }))
}

/* ------------------------------------------------------------------ */
/* Müqayisə                                                            */
/* ------------------------------------------------------------------ */

/** "Kim nədə önə çıxır" — müştəri üçün qısa izah */
export function compareNarrative(list: TalentMatch[]): Array<{ userId: ID; text: string }> {
  if (list.length < 2) return []
  const out: Array<{ userId: ID; text: string }> = []
  const best = <K extends keyof ScoreParts>(k: K) => [...list].sort((a, b) => b.parts[k] - a.parts[k])[0]
  const d = best('domain')
  if (d.domainProjects > 0) out.push({ userId: d.user.id, text: `${d.domainProjects} uyğun layihə — sahə təcrübəsində önə çıxır` })
  const s = best('stack')
  if (s.user.id !== d.user.id && s.stackTools.length) out.push({ userId: s.user.id, text: `${s.stackTools.length} alət/kitabxana — texnologiya yığınında önə çıxır` })
  const sen = best('seniority')
  if (![d.user.id, s.user.id].includes(sen.user.id) && sen.facts.years >= 5)
    out.push({ userId: sen.user.id, text: `${sen.facts.years} il təcrübə${sen.facts.isNew ? ' — Compass-da yenidir, sübutlar CV və LinkedIn-dən' : ''}` })
  const q = best('quality')
  if (!out.some((o) => o.userId === q.user.id) && q.facts.reviewCount) out.push({ userId: q.user.id, text: `${q.facts.ratingAvg?.toFixed(1)}★ orta reytinq — keyfiyyətdə önə çıxır` })
  return out
}

export const scoreTone = (s: number) => (s >= 90 ? 'success' : s >= 70 ? 'brand' : 'warn')

export function portfolioOf(db: DB, userId: ID): PortfolioItem[] {
  return db.portfolio.filter((p) => p.userId === userId && p.visibility === 'public')
}

export function scanCounts(db: DB) {
  const freelancers = db.users.filter((u) => u.rolePreference !== 'client' || db.services.some((s) => s.freelancerId === u.id))
  return {
    profiles: freelancers.length,
    cvs: freelancers.filter((u) => u.cv?.rawText).length,
    linkedin: freelancers.filter((u) => u.links.linkedin || u.cv?.source.startsWith('linkedin')).length,
    posts: db.portfolio.filter((p) => p.visibility === 'public').length,
    reviews: db.reviews.length,
    services: db.services.filter((s) => s.status === 'active').length,
    jobs: db.jobs.filter((j) => j.status === 'open').length,
  }
}
