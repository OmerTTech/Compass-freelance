/**
 * İzah edən uyğunlaşdırma: hər vakansiya/iş üçün 0–100 bal, səbəblər və "boşluq bağlayıcı"
 * (hansı addım uyğunluğu neçə faiz artırar). Sifariş sayı əsas meyar deyil — bacarıq və sübut önəmlidir.
 */
import { courseForSkill } from '@/data/courses'
import { SKILLS, normalizeSkillList, skillById, skillName } from './skills'
import { completedOrderCount } from './commission'
import type { DB, Job, User, Vacancy } from '@/types'

export interface Gap {
  label: string
  action: string
  gain: number
  link?: string
}

export interface MatchResult {
  score: number
  potential: number
  reasons: string[]
  gaps: Gap[]
  matched: string[]
  missing: string[]
}

/** İstifadəçinin bacarıqları: profil + CV + xidmətlər + portfolio + tamamlanmış sifarişlər */
export function userSkillIds(db: DB, user: User): Set<string> {
  const raw: string[] = [...user.skills, user.headline ?? '']
  for (const s of db.services) if (s.freelancerId === user.id) raw.push(s.title, s.subcategoryId)
  for (const p of db.portfolio) if (p.userId === user.id) raw.push(...p.skills, p.title)
  const ids = new Set(normalizeSkillList(raw))
  for (const s of db.services) {
    if (s.freelancerId !== user.id) continue
    const viaSub = SKILLS.find((k) => k.subcategoryId === s.subcategoryId)
    if (viaSub) ids.add(viaSub.id)
  }
  for (const lang of user.languages) {
    if (/ingilis/i.test(lang)) ids.add('english')
    if (/rus/i.test(lang)) ids.add('russian')
  }
  return ids
}

/** Bu kateqoriyada neçə sübut var: tamamlanmış iş + portfolio */
export function proofInCategory(db: DB, user: User, categoryId: string): { orders: number; portfolio: number } {
  let orders = 0
  for (const o of db.orders) {
    if (o.freelancerId !== user.id || o.status !== 'completed') continue
    const cat = o.serviceId ? db.services.find((s) => s.id === o.serviceId)?.categoryId : db.jobs.find((j) => j.id === o.jobId)?.categoryId
    if (cat === categoryId) orders++
  }
  const catSkills = new Set(SKILLS.filter((s) => s.categoryId === categoryId).map((s) => s.id))
  const portfolio = db.portfolio.filter((p) => p.userId === user.id && normalizeSkillList([...p.skills, p.title]).some((id) => catSkills.has(id))).length
  return { orders, portfolio }
}

const pct = (v: number) => Math.round(v)

export function matchVacancy(db: DB, user: User, v: Vacancy): MatchResult {
  const have = userSkillIds(db, user)
  const req = v.skills
  const matched = req.filter((s) => have.has(s))
  const missing = req.filter((s) => !have.has(s))
  const nice = v.niceToHave.filter((s) => have.has(s))
  const reasons: string[] = []
  const gaps: Gap[] = []

  // 1. Tələb olunan bacarıqlar — 55
  const reqScore = req.length ? (matched.length / req.length) * 55 : 55
  if (matched.length) reasons.push(`${matched.map(skillName).join(', ')} — tələblərə uyğundur`)
  for (const m of missing) {
    const def = skillById(m)
    const course = courseForSkill(m)
    gaps.push({ label: `${skillName(m)} çatmır`, action: course ? `Pulsuz kurs: ${course.title}` : def?.course ?? 'Qısa onlayn dərs keçin', gain: pct(55 / Math.max(1, req.length)), link: course ? `/akademiya/${course.id}` : '/akademiya' })
  }
  // 2. Arzuolunan — 10
  const niceScore = v.niceToHave.length ? (nice.length / v.niceToHave.length) * 10 : 10
  if (nice.length) reasons.push(`Üstünlük: ${nice.map(skillName).join(', ')}`)

  // 3. Sübut — 15 (təcrübə ≠ bacarıq: portfolio da sübutdur)
  const proof = proofInCategory(db, user, v.categoryId)
  const proofScore = Math.min(1, proof.orders * 0.45 + proof.portfolio * 0.35) * 15
  if (proof.orders) reasons.push(`Bu sahədə ${proof.orders} təsdiqlənmiş iş`)
  else if (proof.portfolio) reasons.push(`Portfolioda ${proof.portfolio} uyğun nümunə`)
  if (proofScore < 10) gaps.push({ label: 'Bu sahədə nümunə azdır', action: 'Portfolioya 1 nümunə və ya kurs layihəsi əlavə edin', gain: pct(15 - proofScore), link: '/settings?tab=portfolio' })

  // 4. Məkan — 10
  let locScore = 3
  if (v.mode === 'remote') {
    locScore = 10
    reasons.push('Uzaqdan iş — istənilən regiondan mümkündür')
  } else if (user.city && v.city && user.city === v.city) {
    locScore = v.mode === 'hybrid' ? 10 : 9
    reasons.push(`Eyni şəhər: ${v.city}`)
  } else if (v.mode === 'hybrid') locScore = 6

  // 5. Qrafik — 5
  const student = user.extras?.student
  let schedScore = 5
  if (student && student.maxHoursPerWeek < v.hoursPerWeek) {
    schedScore = 1
    gaps.push({ label: `Həftəlik ${v.hoursPerWeek} saat tələb olunur, siz ${student.maxHoursPerWeek} saat göstərmisiniz`, action: 'Profil ayarlarında həftəlik vaxtınızı yeniləyin', gain: 4, link: '/settings' })
  } else if (student && v.studentFriendly) reasons.push('Tələbə qrafikinə uyğundur')

  // 6. Dil — 5
  const langOk = v.languages.filter((l) => user.languages.some((u) => u.toLowerCase().startsWith(l.toLowerCase().slice(0, 4))))
  const langScore = v.languages.length ? (langOk.length / v.languages.length) * 5 : 5
  if (v.languages.length && langOk.length < v.languages.length)
    gaps.push({ label: `Dil: ${v.languages.filter((l) => !langOk.includes(l)).join(', ')}`, action: 'Profilə dil səviyyənizi əlavə edin və ya qısa dil kursu keçin', gain: pct(5 - langScore), link: '/settings' })

  const score = Math.max(5, Math.min(99, pct(reqScore + niceScore + proofScore + locScore + schedScore + langScore)))
  const potential = Math.min(99, score + gaps.reduce((a, g) => a + g.gain, 0))
  gaps.sort((a, b) => b.gain - a.gain)
  return { score, potential, reasons, gaps, matched, missing }
}

/** Frilans işləri (elanlar) üçün sadə uyğunluq — "Sənə uyğun işlər" */
export function matchJob(db: DB, user: User, job: Job): MatchResult {
  const have = userSkillIds(db, user)
  const jobSkills = SKILLS.filter((s) => s.subcategoryId === job.subcategoryId || (s.categoryId === job.categoryId && !job.subcategoryId))
  const exact = jobSkills.filter((s) => have.has(s.id))
  const sameCat = [...have].some((id) => skillById(id)?.categoryId === job.categoryId)
  const reasons: string[] = []
  const gaps: Gap[] = []
  let score = 20
  if (exact.length) {
    score += 50
    reasons.push(`${exact.map((s) => s.name).join(', ')} bacarığın birbaşa uyğundur`)
  } else if (sameCat) {
    score += 30
    reasons.push('Eyni sahədə bacarığın var')
  } else if (jobSkills[0]) {
    const course = courseForSkill(jobSkills[0].id)
    gaps.push({ label: `${jobSkills[0].name} bacarığı`, action: course ? `Pulsuz kurs: ${course.title}` : jobSkills[0].course, gain: 30, link: course ? `/akademiya/${course.id}` : '/akademiya' })
  }
  const proof = proofInCategory(db, user, job.categoryId)
  if (proof.orders || proof.portfolio) {
    score += 15
    reasons.push(proof.orders ? `${proof.orders} təsdiqlənmiş iş bu sahədə` : 'Portfolioda uyğun nümunə var')
  } else gaps.push({ label: 'Sübut yoxdur', action: 'Portfolioya 1 nümunə əlavə edin', gain: 15, link: '/settings?tab=portfolio' })
  if (job.starter && completedOrderCount(db, user.id) < 3) {
    score += 10
    reasons.push('İlk gəlir zolağı — yeni başlayanlar üçün ayrılıb')
  }
  if (job.deliveryType !== 'online' && user.city && job.city === user.city) {
    score += 5
    reasons.push(`Yaxınlıqda: ${job.city}`)
  }
  score = Math.max(5, Math.min(99, score))
  return { score, potential: Math.min(99, score + gaps.reduce((a, g) => a + g.gain, 0)), reasons, gaps, matched: exact.map((s) => s.id), missing: [] }
}

/** İşəgötürən üçün: namizədləri ədalətli sıralayır (sifariş sayı əsas meyar deyil) */
export function rankCandidates(db: DB, v: Vacancy, userIds: string[]): { userId: string; match: MatchResult }[] {
  return userIds
    .map((id) => ({ id, u: db.users.find((x) => x.id === id) }))
    .filter((x): x is { id: string; u: User } => Boolean(x.u))
    .map((x) => ({ userId: x.id, match: matchVacancy(db, x.u, v) }))
    .sort((a, b) => b.match.score - a.match.score)
}

export function matchTone(score: number): 'success' | 'brand' | 'warn' {
  return score >= 75 ? 'success' : score >= 50 ? 'brand' : 'warn'
}
