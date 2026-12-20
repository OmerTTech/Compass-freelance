import { RULES } from '@/config/app'
import type { DB, ID, User } from '@/types'
import { completedOrderCount } from './commission'

export interface Metric {
  /** 0..1 arası dəyər; kifayət qədər məlumat yoxdursa undefined */
  value?: number
  /** say tipli göstərici (məs. tövsiyələr) */
  count?: number
  sample: number
  demo: boolean
}

export interface FreelancerStats {
  ratingAvg?: number
  reviewCount: number
  demoReviewCount: number
  distribution: [number, number, number, number, number]
  completedOrders: number
  isNew: boolean
  isDemoProfile: boolean
  startingPrice?: number
  metrics: {
    onTime: Metric
    budget: Metric
    response: Metric
    repeat: Metric
    recommendations: Metric
    proposalAcceptance: Metric
  }
}

const MIN = RULES.minSampleForMetrics

function rate(numer: number, denom: number, demo = false): Metric {
  return denom >= MIN ? { value: numer / denom, sample: denom, demo } : { sample: denom, demo }
}

export function computeFreelancerStats(db: DB, userId: ID): FreelancerStats {
  const user = db.users.find((u) => u.id === userId)
  const reviews = db.reviews.filter((r) => r.freelancerId === userId)
  const distribution: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  for (const r of reviews) distribution[Math.min(5, Math.max(1, Math.round(r.rating))) - 1]++
  const ratingAvg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : undefined
  const completedOrders = completedOrderCount(db, userId)
  const services = db.services.filter((s) => s.freelancerId === userId && s.status === 'active')
  const startingPrice = services.length
    ? Math.min(...services.map((s) => Math.min(...s.packages.map((p) => p.price))))
    : undefined
  const isDemoProfile = Boolean(user?.isDemoProfile && user.demo)

  let metrics: FreelancerStats['metrics']
  if (isDemoProfile && user?.demo) {
    const m = user.demo.metrics
    const sample = Math.max(MIN, user.demo.completedBaseline)
    metrics = {
      onTime: { value: m.onTime, sample, demo: true },
      budget: { value: m.budget, sample, demo: true },
      response: { value: m.response, sample, demo: true },
      repeat: { value: m.repeat, sample, demo: true },
      recommendations: { count: m.recommendations, sample, demo: true },
      proposalAcceptance: { value: m.proposalAcceptance, sample, demo: true },
    }
  } else {
    metrics = computeRealMetrics(db, userId)
  }

  return {
    ratingAvg,
    reviewCount: reviews.length,
    demoReviewCount: reviews.filter((r) => r.isDemo).length,
    distribution,
    completedOrders,
    isNew: completedOrders < RULES.newFreelancerThreshold,
    isDemoProfile,
    startingPrice,
    metrics,
  }
}

/** Real hesablar üçün göstəricilər YALNIZ mövcud sifariş, mesaj və rəy məlumatından hesablanır */
function computeRealMetrics(db: DB, userId: ID): FreelancerStats['metrics'] {
  const orders = db.orders.filter((o) => o.freelancerId === userId)
  const delivered = orders.filter((o) => o.deliveredAt)
  const onTimeCount = delivered.filter((o) => new Date(o.deliveredAt!).getTime() <= new Date(o.dueDate).getTime()).length
  const completed = orders.filter((o) => o.status === 'completed')
  const withinBudget = completed.filter((o) => o.payment.amount <= o.price + 0.001).length

  // Cavab dərəcəsi: başqasının mesaj yazdığı söhbətlərdən neçəsinə cavab verilib
  const convs = db.conversations.filter((c) => c.participantIds.includes(userId))
  let incoming = 0
  let replied = 0
  for (const c of convs) {
    const msgs = db.messages.filter((m) => m.conversationId === c.id)
    const firstIncoming = msgs.find((m) => m.senderId !== userId)
    if (!firstIncoming) continue
    incoming++
    if (msgs.some((m) => m.senderId === userId && m.createdAt >= firstIncoming.createdAt)) replied++
  }

  const clientCounts = new Map<string, number>()
  for (const o of completed) clientCounts.set(o.clientId, (clientCounts.get(o.clientId) ?? 0) + 1)
  const repeatClients = [...clientCounts.values()].filter((n) => n > 1).length

  const reviews = db.reviews.filter((r) => r.freelancerId === userId)
  const proposals = db.proposals.filter((p) => p.freelancerId === userId && p.status !== 'withdrawn')
  const accepted = proposals.filter((p) => p.status === 'accepted').length

  return {
    onTime: rate(onTimeCount, delivered.length),
    budget: rate(withinBudget, completed.length),
    response: rate(replied, incoming),
    repeat: rate(repeatClients, clientCounts.size),
    recommendations: { count: reviews.filter((r) => r.recommend).length, sample: reviews.length, demo: false },
    proposalAcceptance: rate(accepted, proposals.length),
  }
}

/** Profilin tamlığı (0..100) və çatışmayan addımlar — "Profilinin görünürlüğü" vidceti üçün */
export function profileCompleteness(db: DB, user: User): { percent: number; missing: string[] } {
  const checks: Array<[boolean, string]> = [
    [Boolean(user.avatar), 'Profil şəkli əlavə et'],
    [Boolean(user.headline && user.headline.length > 8), 'Peşəkar başlıq yaz'],
    [Boolean(user.bio && user.bio.length > 60), 'Özün haqqında ən azı 2-3 cümlə yaz'],
    [Boolean(user.city), 'Şəhər seç (təxmini məkan)'],
    [user.skills.length >= 3, 'Ən azı 3 bacarıq əlavə et'],
    [user.languages.length >= 1, 'Dilləri qeyd et'],
    [db.services.some((s) => s.freelancerId === user.id), 'İlk xidmətini yayımla'],
    [db.portfolio.some((p) => p.userId === user.id), 'Portfolio işi əlavə et'],
    [Boolean(user.links.linkedin || user.links.website || user.links.github || user.links.behance), 'Peşəkar link əlavə et (LinkedIn, sayt, GitHub)'],
    [user.experience.length > 0 || user.education.length > 0, 'Təcrübə və ya təhsil əlavə et (CV idxalı ilə də olar)'],
  ]
  const done = checks.filter(([ok]) => ok).length
  return { percent: Math.round((done / checks.length) * 100), missing: checks.filter(([ok]) => !ok).map(([, t]) => t) }
}
