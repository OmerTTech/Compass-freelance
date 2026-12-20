/**
 * Balanslaşdırılmış sıralama mexanizmi.
 *
 * Prinsip: platforma sifariş sayı yarışına çevrilməməlidir. Tamamlanmış sifariş SAYI
 * sıralamada heç bir çəkiyə malik deyil. Nəzərə alınan amillər:
 *  - uyğunluq (axtarış sorğusu), keyfiyyət (rəylərin Bayes ortalaması), təhvil etibarlılığı,
 *  - cavab dərəcəsi, qiymət uyğunluğu, coğrafi yaxınlıq, yeni freelancer kəşf dəstəyi.
 * Hər nəticə üçün şəffaf "niyə" səbəbləri qaytarılır. Gələcəkdə AI modeli ilə əvəz oluna bilər.
 */
import { getSubcategory } from '@/config/categories'
import type { Coords, DB, Job, Proposal, Service, User } from '@/types'
import { haversineKm } from './geo'
import { computeFreelancerStats, type FreelancerStats } from './metrics'
import { clamp, isLocalType, normalize } from './utils'

export interface RankContext {
  query?: string
  userCoords?: Coords
  priceMin?: number
  priceMax?: number
}

export interface RankedService {
  service: Service
  freelancer?: User
  stats: FreelancerStats
  score: number
  relevance: number
  distanceKm?: number
  minPrice: number
  minDays: number
  reasons: string[]
}

export function serviceMinPrice(s: Service): number {
  const base = Math.min(...s.packages.map((p) => p.price))
  if (!s.audiences?.length || !(s.packages[0]?.price > 0)) return base
  const ratio = Math.min(1, ...s.audiences.filter((a) => a.price > 0).map((a) => a.price / s.packages[0].price))
  return Math.max(1, Math.round(base * ratio))
}

export function serviceMinDays(s: Service): number {
  return Math.min(...s.packages.map((p) => p.deliveryDays))
}

/** Bayes ortalaması — az rəyli profil təsadüfi 5.0 ilə zirvəyə qalxmır, çox rəyli profil də avtomatik üstün olmur */
export function bayesRating(avg: number | undefined, count: number, prior = 4.4, weight = 4): number {
  if (!avg || !count) return prior
  return (prior * weight + avg * count) / (weight + count)
}

export function textRelevance(query: string, fields: Array<[string | undefined, number]>): number {
  const terms = normalize(query).split(/\s+/).filter((t) => t.length > 1)
  if (!terms.length) return 0.5
  let score = 0
  let max = 0
  for (const term of terms) {
    let best = 0
    for (const [text, weight] of fields) {
      max = Math.max(max, weight)
      if (!text) continue
      const n = normalize(text)
      if (n.includes(term)) best = Math.max(best, weight)
      else if (term.length > 4 && n.includes(term.slice(0, -2))) best = Math.max(best, weight * 0.6)
    }
    score += best
  }
  return clamp(score / (terms.length * Math.max(1, max)))
}

export function serviceMatchesQuery(s: Service, f: User | undefined, query: string): number {
  const sub = getSubcategory(s.subcategoryId)
  return textRelevance(query, [
    [s.title, 3],
    [s.tags.join(' '), 2.4],
    [sub?.sub.name, 2.2],
    [sub?.category.name, 1.6],
    [sub?.sub.keywords?.join(' '), 2],
    [f ? `${f.firstName} ${f.lastName}` : undefined, 2.2],
    [s.description, 1.2],
    [`${s.city ?? ''} ${s.district ?? ''}`, 1.4],
  ])
}

export function rankServices(db: DB, services: Service[], ctx: RankContext): RankedService[] {
  const usersById = new Map(db.users.map((u) => [u.id, u]))
  const statsCache = new Map<string, FreelancerStats>()
  const getStats = (id: string) => {
    if (!statsCache.has(id)) statsCache.set(id, computeFreelancerStats(db, id))
    return statsCache.get(id)!
  }
  // Kateqoriya üzrə median qiymət — qiymət uyğunluğu üçün
  const pricesBySub = new Map<string, number[]>()
  for (const s of db.services) {
    const arr = pricesBySub.get(s.subcategoryId) ?? []
    arr.push(serviceMinPrice(s))
    pricesBySub.set(s.subcategoryId, arr)
  }
  const median = (arr: number[]) => {
    const a = [...arr].sort((x, y) => x - y)
    return a[Math.floor(a.length / 2)] ?? 1
  }

  const hasQuery = Boolean(ctx.query && ctx.query.trim())
  return services.map((s) => {
    const f = usersById.get(s.freelancerId)
    const stats = getStats(s.freelancerId)
    const minPrice = serviceMinPrice(s)
    const relevance = hasQuery ? serviceMatchesQuery(s, f, ctx.query!) : 0.5
    const quality = clamp((bayesRating(stats.ratingAvg, stats.reviewCount) - 3) / 2)
    const reliability = stats.metrics.onTime.value ?? 0.82
    const response = stats.metrics.response.value ?? 0.82
    const med = median(pricesBySub.get(s.subcategoryId) ?? [minPrice])
    const priceFit = clamp(1 - Math.abs(Math.log(minPrice / med)) / 1.6)
    const local = s.deliveryTypes.some(isLocalType) && s.coords
    const distanceKm = local && ctx.userCoords ? haversineKm(ctx.userCoords, s.coords!) : undefined
    const proximity = distanceKm !== undefined ? clamp(1 - distanceKm / 40) : 0.55
    const newcomer = stats.isNew ? 1 : 0

    const w = ctx.userCoords
      ? { rel: 0.34, q: 0.2, r: 0.12, resp: 0.07, p: 0.09, prox: 0.12, n: 0.06 }
      : { rel: 0.4, q: 0.22, r: 0.13, resp: 0.08, p: 0.11, prox: 0, n: 0.06 }
    const score =
      relevance * w.rel + quality * w.q + reliability * w.r + response * w.resp + priceFit * w.p + proximity * w.prox + newcomer * w.n

    const reasons: string[] = []
    if (hasQuery && relevance > 0.55) reasons.push('Axtarışınıza uyğundur')
    if (stats.reviewCount >= 3 && (stats.ratingAvg ?? 0) >= 4.7) reasons.push(`Yüksək müştəri məmnuniyyəti (${(stats.ratingAvg ?? 0).toFixed(1)}/5)`)
    if ((stats.metrics.onTime.value ?? 0) >= 0.93) reasons.push('Vaxtında təhvil göstəricisi yüksəkdir')
    if (distanceKm !== undefined && distanceKm <= 8) reasons.push('Sizə yaxındır')
    if (stats.isNew) reasons.push('Yeni freelancer — kəşf dəstəyi')
    if (priceFit > 0.8) reasons.push('Qiyməti kateqoriya ortalamasına uyğundur')
    if ((stats.metrics.response.value ?? 0) >= 0.9) reasons.push('Mesajlara tez cavab verir')
    if (!reasons.length) reasons.push('Kateqoriya üzrə balanslı uyğunluq')

    return { service: s, freelancer: f, stats, score, relevance, distanceKm, minPrice, minDays: serviceMinDays(s), reasons }
  })
}

export type ServiceSort = 'relevant' | 'recommended' | 'rating' | 'price_asc' | 'price_desc' | 'nearest' | 'recent' | 'new'

export function sortRanked(list: RankedService[], sort: ServiceSort): RankedService[] {
  const arr = [...list]
  const br = (r: RankedService) => bayesRating(r.stats.ratingAvg, r.stats.reviewCount)
  switch (sort) {
    case 'relevant':
      return arr.sort((a, b) => b.relevance - a.relevance || b.score - a.score)
    case 'rating':
      return arr.sort((a, b) => br(b) - br(a) || b.score - a.score)
    case 'price_asc':
      return arr.sort((a, b) => a.minPrice - b.minPrice)
    case 'price_desc':
      return arr.sort((a, b) => b.minPrice - a.minPrice)
    case 'nearest':
      return arr.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999) || b.score - a.score)
    case 'recent':
      return arr.sort((a, b) => b.service.createdAt.localeCompare(a.service.createdAt))
    case 'new':
      return arr.sort((a, b) => Number(b.stats.isNew) - Number(a.stats.isNew) || b.score - a.score)
    case 'recommended':
    default:
      return arr.sort((a, b) => b.score - a.score)
  }
}

/* ---------------- Freelancer kataloqu ---------------- */

export function rankFreelancers(db: DB, users: User[], ctx: RankContext) {
  return users.map((u) => {
    const stats = computeFreelancerStats(db, u.id)
    const services = db.services.filter((s) => s.freelancerId === u.id && s.status === 'active')
    const relevance = ctx.query
      ? textRelevance(ctx.query, [
          [`${u.firstName} ${u.lastName}`, 3],
          [u.headline, 2.5],
          [u.skills.join(' '), 2.5],
          [services.map((s) => s.title).join(' '), 2],
          [u.bio, 1],
          [`${u.city ?? ''} ${u.district ?? ''}`, 1.2],
        ])
      : 0.5
    const quality = clamp((bayesRating(stats.ratingAvg, stats.reviewCount) - 3) / 2)
    const reliability = stats.metrics.onTime.value ?? 0.82
    const distanceKm = ctx.userCoords && u.coords ? haversineKm(ctx.userCoords, u.coords) : undefined
    const proximity = distanceKm !== undefined ? clamp(1 - distanceKm / 40) : 0.5
    const score = relevance * 0.4 + quality * 0.25 + reliability * 0.15 + proximity * 0.1 + (stats.isNew ? 0.07 : 0) + (services.length ? 0.03 : 0)
    return { user: u, stats, services, score, relevance, distanceKm }
  })
}

/* ---------------- Müraciətlərin müqayisəsi ---------------- */

export interface RankedProposal {
  proposal: Proposal
  freelancer?: User
  stats: FreelancerStats
  score: number
  reasons: string[]
  badges: string[]
}

/**
 * Müraciətlər üçün tövsiyə balı. Qiymət yarışı YOXDUR — büdcəni müştəri müəyyən edib,
 * hər kəs eyni məbləğlə müraciət edir. Müqayisə keyfiyyət izahı, iş həcmi, təhvil müddəti,
 * portfolio/nümunə, razılaşma şərti və rəylər üzrə aparılır. Seçimi həmişə müştəri edir.
 */
export function rankProposals(db: DB, job: Job, proposals: Proposal[]): RankedProposal[] {
  const active = proposals.filter((p) => p.status !== 'withdrawn')
  const minDays = Math.min(...active.map((p) => p.deliveryDays))
  const daysToDeadline = job.deadline ? Math.max(1, Math.round((new Date(job.deadline).getTime() - Date.now()) / 86400000)) : undefined

  return proposals.map((p) => {
    const freelancer = db.users.find((u) => u.id === p.freelancerId)
    const stats = computeFreelancerStats(db, p.freelancerId)
    const quality = clamp((bayesRating(stats.ratingAvg, stats.reviewCount) - 3) / 2)
    const detail = clamp((p.qualityDescription.length / 260) * 0.6 + (p.scopeIncluded.length / 5) * 0.4)
    const deadlineFit = daysToDeadline === undefined ? 0.7 : p.deliveryDays <= daysToDeadline ? 1 : 0.2
    const evidence = clamp((p.portfolioIds.length ? 0.6 : 0) + (p.attachments.length || p.links.length ? 0.4 : 0))
    const termsScore = p.terms.mode === 'none' ? 0.4 : clamp(0.6 + Math.min(p.terms.revisionRounds, 3) * 0.15)
    const score = quality * 0.22 + detail * 0.26 + deadlineFit * 0.18 + evidence * 0.16 + termsScore * 0.1 + (stats.isNew ? 0.06 : 0)

    const reasons: string[] = []
    if (deadlineFit === 1 && daysToDeadline !== undefined) reasons.push('Son tarixə çatdırır')
    if (detail > 0.7) reasons.push('İş həcmi və keyfiyyət ətraflı izah edilib')
    if (evidence >= 0.6) reasons.push('Portfolio və ya nümunə əlavə edib')
    if (p.terms.mode !== 'none' && p.terms.revisionRounds > 0) reasons.push(p.terms.revisionRounds >= 999 ? 'Limitsiz düzəliş daxildir' : `${p.terms.revisionRounds} düzəliş daxildir`)
    if (stats.reviewCount >= 3 && (stats.ratingAvg ?? 0) >= 4.7) reasons.push('Yüksək reytinq')
    if (stats.isNew) reasons.push('Yeni freelancer — ilk sifarişlərinə dəstək')
    if (deadlineFit < 1) reasons.push('Təhvil müddəti son tarixdən uzundur — yoxlayın')

    const badges: string[] = []
    if (p.deliveryDays === minDays && active.length > 1) badges.push('Ən tez təhvil')
    if (p.attachments.length) badges.push('Nümunə əlavə edib')
    if (p.terms.mode === 'custom') badges.push('Fərdi şərt təklifi')

    return { proposal: p, freelancer, stats, score, reasons, badges }
  })
}

export type ProposalSort = 'recommended' | 'rating' | 'fastest' | 'new'

export function sortProposals(list: RankedProposal[], sort: ProposalSort): RankedProposal[] {
  const arr = [...list]
  const br = (r: RankedProposal) => bayesRating(r.stats.ratingAvg, r.stats.reviewCount)
  switch (sort) {
    case 'rating':
      return arr.sort((a, b) => br(b) - br(a))
    case 'fastest':
      return arr.sort((a, b) => a.proposal.deliveryDays - b.proposal.deliveryDays)
    case 'new':
      return arr.sort((a, b) => Number(b.stats.isNew) - Number(a.stats.isNew) || b.score - a.score)
    default:
      return arr.sort((a, b) => b.score - a.score)
  }
}
