/**
 * Canlı CV: istifadəçi CV yazmır — onun işləri yazır.
 * Profil, Compass-da tamamlanmış (təsdiqlənmiş) sifarişlər, rəylər və portfolio avtomatik birləşir.
 * Hər təsdiqlənmiş sətir yoxlama kodu ilə Compass-dakı real sifarişə bağlıdır.
 */
import { categoryLabel } from '@/config/categories'
import { computeFreelancerStats } from './metrics'
import { normalizeSkillList, skillName } from './skills'
import { hashStr } from './utils'
import type { DB, User } from '@/types'

export type CvLang = 'az' | 'en'
export type CvTemplate = 'modern' | 'classic' | 'ats'

export interface CvSkill {
  name: string
  evidence: number
  verified: boolean
}

export interface CvWork {
  id: string
  title: string
  category: string
  date: string
  rating?: number
  onTime: boolean
  client: string
}

export interface CvModel {
  userId: string
  name: string
  headline: string
  city?: string
  email?: string
  links: string[]
  summary: string
  skills: CvSkill[]
  verifiedWork: CvWork[]
  experience: { title: string; company: string; period: string; description?: string }[]
  education: { school: string; degree: string; period: string }[]
  portfolio: { title: string; type: string }[]
  languages: string[]
  certificates: string[]
  quotes: { text: string; author: string; rating: number }[]
  stats: { completed: number; rating?: number; onTime?: number }
  student?: { university: string; verified: boolean }
  verifyCode: string
}

export function verifyCode(userId: string): string {
  const h = hashStr(`compass:${userId}`).toString(36).toUpperCase().padStart(8, '0')
  return `CMP-${h.slice(0, 4)}-${h.slice(4, 8)}`
}

const PTYPE: Record<string, string> = { client: 'Müştəri layihəsi', personal: 'Şəxsi layihə', practice: 'Təcrübə layihəsi', academic: 'Akademik layihə' }

function clientLabel(db: DB, clientId: string): string {
  const c = db.users.find((u) => u.id === clientId)
  if (!c) return 'Müştəri'
  return c.headline ? c.headline.split('·')[0].trim().slice(0, 40) : `${c.firstName} ${c.lastName.charAt(0)}.`
}

export function buildCv(db: DB, user: User, opts: { includeEmail?: boolean } = {}): CvModel {
  const stats = computeFreelancerStats(db, user.id)
  const completed = db.orders
    .filter((o) => o.freelancerId === user.id && o.status === 'completed')
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
  const verifiedWork: CvWork[] = completed.map((o) => {
    const svc = o.serviceId ? db.services.find((s) => s.id === o.serviceId) : undefined
    const job = o.jobId ? db.jobs.find((j) => j.id === o.jobId) : undefined
    const review = db.reviews.find((r) => r.orderId === o.id)
    const late = o.deliveredAt && o.dueDate ? o.deliveredAt > o.dueDate : false
    return {
      id: o.id,
      title: o.title,
      category: categoryLabel(svc?.categoryId ?? job?.categoryId, svc?.subcategoryId ?? job?.subcategoryId),
      date: o.completedAt ?? o.createdAt,
      rating: review?.rating,
      onTime: !late,
      client: clientLabel(db, o.clientId),
    }
  })

  // Bacarıqlar: profil + sübut sayı
  const evidence = new Map<string, number>()
  const add = (id: string, n = 1) => evidence.set(id, (evidence.get(id) ?? 0) + n)
  for (const id of normalizeSkillList(user.skills)) add(id, 0)
  for (const w of verifiedWork) for (const id of normalizeSkillList([w.title, w.category])) add(id, 1)
  for (const p of db.portfolio.filter((x) => x.userId === user.id)) for (const id of normalizeSkillList([...p.skills, p.title])) add(id, 1)
  const known = new Set<string>()
  const skills: CvSkill[] = [...evidence.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => {
      known.add(skillName(id).toLowerCase())
      return { name: skillName(id), evidence: n, verified: verifiedWork.some((w) => normalizeSkillList([w.title, w.category]).includes(id)) }
    })
  for (const raw of user.skills) if (!known.has(raw.toLowerCase()) && !skills.some((s) => s.name.toLowerCase() === raw.toLowerCase())) skills.push({ name: raw, evidence: 0, verified: false })

  const quotes = db.reviews
    .filter((r) => r.freelancerId === user.id && r.rating >= 4 && r.comment.length > 20)
    .sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 2)
    .map((r) => ({ text: r.comment.length > 160 ? `${r.comment.slice(0, 157)}…` : r.comment, author: r.reviewerName ?? 'Compass müştərisi', rating: r.rating }))

  const links = Object.values(user.links).filter((l): l is string => Boolean(l))
  const st = user.extras?.student
  return {
    userId: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    headline: user.headline ?? (skills[0] ? `${skills[0].name} üzrə freelancer` : 'Freelancer'),
    city: user.city,
    email: opts.includeEmail ? user.email : undefined,
    links,
    summary: user.bio ?? '',
    skills: skills.slice(0, 12),
    verifiedWork: verifiedWork.slice(0, 8),
    experience: user.experience,
    education: user.education,
    portfolio: db.portfolio.filter((p) => p.userId === user.id && p.visibility === 'public').slice(0, 4).map((p) => ({ title: p.title, type: PTYPE[p.projectType] ?? p.projectType })),
    languages: user.languages,
    certificates: user.certificates,
    quotes,
    stats: { completed: stats.completedOrders, rating: stats.ratingAvg, onTime: stats.metrics.onTime.value },
    student: st?.university ? { university: st.university, verified: st.verified === 'demo' } : undefined,
    verifyCode: verifyCode(user.id),
  }
}

export interface CvCheck {
  label: string
  ok: boolean
  tip: string
  gain: number
  link?: string
}

export function analyzeCv(cv: CvModel): { score: number; checks: CvCheck[] } {
  const checks: CvCheck[] = [
    { label: 'Başlıq (kim olduğun 1 sətirdə)', ok: cv.headline.length >= 12, tip: 'Məs.: "Təqdimat dizayneri · PowerPoint və Canva"', gain: 8, link: '/settings' },
    { label: 'Qısa haqqında (2–3 cümlə)', ok: cv.summary.length >= 80, tip: 'Nə etdiyini, kimə kömək etdiyini və nəticəni yaz', gain: 12, link: '/settings' },
    { label: 'Ən azı 5 bacarıq', ok: cv.skills.length >= 5, tip: 'Bacarıqları ayrı-ayrı yaz: Excel, Canva, tərcümə…', gain: 10, link: '/settings' },
    { label: 'Compass-da təsdiqlənmiş iş', ok: cv.verifiedWork.length >= 1, tip: '"İlk gəlir zolağı"ndan kiçik bir iş götür — CV-yə avtomatik düşəcək', gain: 25, link: '/jobs?lane=starter' },
    { label: 'Portfolio nümunəsi', ok: cv.portfolio.length >= 2, tip: 'Kurs layihəsi də sayılır — 2 nümunə əlavə et', gain: 15, link: '/settings?tab=portfolio' },
    { label: 'Təhsil', ok: cv.education.length >= 1 || Boolean(cv.student), tip: 'Universitet və ya kurs əlavə et', gain: 8, link: '/settings?tab=cv' },
    { label: 'Dillər', ok: cv.languages.length >= 2, tip: 'İkinci dil işəgötürən üçün böyük üstünlükdür', gain: 7, link: '/settings' },
    { label: 'Müştəri rəyi', ok: cv.quotes.length >= 1, tip: 'İlk tamamlanmış sifarişdən sonra rəy CV-yə düşəcək', gain: 15 },
  ]
  const score = Math.round(checks.reduce((a, c) => a + (c.ok ? c.gain : 0), 0))
  return { score: Math.min(100, score), checks }
}

export const CV_LABELS: Record<CvLang, Record<string, string>> = {
  az: {
    summary: 'Haqqında',
    skills: 'Bacarıqlar',
    verified: 'Compass-da təsdiqlənmiş iş təcrübəsi',
    experience: 'İş təcrübəsi',
    education: 'Təhsil',
    portfolio: 'Portfolio',
    languages: 'Dillər',
    certificates: 'Sertifikatlar',
    quotes: 'Müştəri rəyləri',
    completed: 'tamamlanmış sifariş',
    rating: 'orta reytinq',
    onTime: 'vaxtında təhvil',
    verifyHint: 'Bu CV Compass-da yoxlanıla bilər',
    evidence: 'sübut',
    onTimeShort: 'vaxtında',
    student: 'Tələbə',
  },
  en: {
    summary: 'Summary',
    skills: 'Skills',
    verified: 'Verified work on Compass',
    experience: 'Experience',
    education: 'Education',
    portfolio: 'Portfolio',
    languages: 'Languages',
    certificates: 'Certificates',
    quotes: 'Client feedback',
    completed: 'completed orders',
    rating: 'average rating',
    onTime: 'on-time delivery',
    verifyHint: 'This CV can be verified on Compass',
    evidence: 'proof',
    onTimeShort: 'on time',
    student: 'Student',
  },
}
