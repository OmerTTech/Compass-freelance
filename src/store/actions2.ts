/**
 * v4 əməliyyatları: vakansiya müraciətləri (7 gün zəmanəti), Kampus, "Bir cümlədən profil",
 * mentor imzası, mübahisə mərkəzi, bəxşiş, vergi payı, DMA yönləndirməsi, nailiyyətlər.
 */
import { commit, getDB } from './db'
import { createService } from './actions'
import { matchVacancy } from '@/lib/matching'
import { serviceDraftFrom, type OnboardingResult, type SuggestedService } from '@/lib/onboarding'
import { skillName } from '@/lib/skills'
import { REASON_NOTE } from '@/data/seed2'
import { uid } from '@/lib/utils'
import type { ApplicationStatus, CampusTeam, CollectiveOffer, CollectiveRequest, DB, ID, Notification, RejectReason, StudentProfile, User, UserExtras, Vacancy, VacancyApplication } from '@/types'
import { courseById } from '@/data/courses'

export class Action2Error extends Error {}

const nowISO = () => new Date().toISOString()
const addDays = (iso: string, d: number) => new Date(new Date(iso).getTime() + d * 86400000).toISOString()

function notify(db: DB, n: Omit<Notification, 'id' | 'createdAt' | 'read'>) {
  db.notifications.unshift({ ...n, id: uid('n'), createdAt: nowISO(), read: false })
}

function userIn(db: DB, id: ID): User {
  const u = db.users.find((x) => x.id === id)
  if (!u) throw new Action2Error('İstifadəçi tapılmadı.')
  return u
}

function setExtras(u: User, patch: Partial<UserExtras>) {
  u.extras = { ...u.extras, ...patch }
}

// ─────────────── Vakansiyalar və müraciətlər ───────────────

export const APP_STATUS_LABEL: Record<ApplicationStatus, string> = {
  sent: 'Göndərildi',
  viewed: 'Baxıldı',
  shortlisted: 'Qısa siyahı',
  interview: 'Müsahibə',
  offer: 'Təklif',
  hired: 'İşə qəbul',
  rejected: 'Seçilmədi',
  withdrawn: 'Geri götürüldü',
  expired: 'Cavabsız qaldı',
}

export const REJECT_LABEL: Record<RejectReason, string> = {
  experience: 'Təcrübə',
  portfolio: 'Portfolio nümunəsi',
  schedule: 'İş qrafiki',
  language: 'Dil tələbi',
  filled: 'Vakansiya doldu',
  other: 'Digər',
}

export const ACTIVE_STATUSES: ApplicationStatus[] = ['sent', 'viewed', 'shortlisted', 'interview', 'offer']

export function applyToVacancy(vacancyId: ID, userId: ID, coverNote: string): VacancyApplication {
  let created: VacancyApplication | undefined
  commit((db) => {
    const v = db.vacancies.find((x) => x.id === vacancyId)
    if (!v || v.status !== 'open') throw new Action2Error('Vakansiya bağlıdır.')
    const u = userIn(db, userId)
    if (v.employerId === userId) throw new Action2Error('Öz vakansiyanıza müraciət edə bilməzsiniz.')
    if (db.applications.some((a) => a.vacancyId === vacancyId && a.userId === userId && a.status !== 'withdrawn'))
      throw new Action2Error('Bu vakansiyaya artıq müraciət etmisiniz.')
    const at = nowISO()
    created = {
      id: uid('a'),
      vacancyId,
      userId,
      status: 'sent',
      matchScore: matchVacancy(db, u, v).score,
      coverNote: coverNote.trim(),
      createdAt: at,
      updatedAt: at,
      respondBy: addDays(at, 7),
      timeline: [{ at, status: 'sent', by: 'candidate', note: 'Müraciət Canlı CV ilə göndərildi' }],
    }
    db.applications.unshift(created)
    if (v.employerId)
      notify(db, { userId: v.employerId, kind: 'proposal', title: `Yeni müraciət: ${v.title}`, body: `${u.firstName} ${u.lastName} · uyğunluq ${created.matchScore}% · 7 gün ərzində cavab verin`, link: `/vacancies/${v.id}` })
    notify(db, { userId, kind: 'system', title: 'Müraciətiniz göndərildi', body: `${v.company}: 7 gün ərzində cavab zəmanəti`, link: '/applications' })
  })
  return created!
}

function pushStatus(a: VacancyApplication, status: ApplicationStatus, by: 'system' | 'employer' | 'candidate', note?: string) {
  a.status = status
  a.updatedAt = nowISO()
  a.timeline.push({ at: a.updatedAt, status, by, note })
}

export function withdrawApplication(id: ID, userId: ID) {
  commit((db) => {
    const a = db.applications.find((x) => x.id === id && x.userId === userId)
    if (!a) throw new Action2Error('Müraciət tapılmadı.')
    if (!ACTIVE_STATUSES.includes(a.status)) throw new Action2Error('Bu müraciət artıq bağlanıb.')
    pushStatus(a, 'withdrawn', 'candidate', 'Namizəd müraciəti geri götürdü')
  })
}

export type EmployerAction = 'view' | 'shortlist' | 'interview' | 'offer' | 'hire' | 'reject'

const NEXT: Record<EmployerAction, ApplicationStatus> = { view: 'viewed', shortlist: 'shortlisted', interview: 'interview', offer: 'offer', hire: 'hired', reject: 'rejected' }

/** İşəgötürən qərarı. demo=true olduqda (simulyasiya) sahiblik yoxlanmır */
export function employerAct(appId: ID, actorId: ID | 'demo', action: EmployerAction, opts: { reason?: RejectReason; interviewAt?: string; note?: string } = {}) {
  commit((db) => {
    const a = db.applications.find((x) => x.id === appId)
    if (!a) throw new Action2Error('Müraciət tapılmadı.')
    const v = db.vacancies.find((x) => x.id === a.vacancyId)!
    if (actorId !== 'demo' && v.employerId !== actorId) throw new Action2Error('Yalnız işəgötürən bu əməliyyatı edə bilər.')
    if (!ACTIVE_STATUSES.includes(a.status)) throw new Action2Error('Müraciət artıq bağlanıb.')
    const status = NEXT[action]
    let note = opts.note
    if (action === 'reject') {
      a.rejectReason = opts.reason ?? 'other'
      note = REASON_NOTE[a.rejectReason]
    }
    if (action === 'interview') {
      a.interviewAt = opts.interviewAt ?? addDays(nowISO(), 2)
      note = note ?? 'Onlayn müsahibə təyin olundu'
    }
    if (action === 'offer') note = note ?? `Təklif: ${v.salaryMin}–${v.salaryMax} AZN`
    pushStatus(a, status, 'employer', note)
    notify(db, {
      userId: a.userId,
      kind: 'system',
      title: `${v.company}: ${APP_STATUS_LABEL[status]}`,
      body: note ?? v.title,
      link: '/applications',
    })
  })
}

/** Demo: işəgötürənin növbəti addımını simulyasiya edir */
export function simulateEmployerStep(appId: ID) {
  const a = getDB().applications.find((x) => x.id === appId)
  if (!a) return
  const order: Partial<Record<ApplicationStatus, EmployerAction>> = { sent: 'view', viewed: 'shortlist', shortlisted: 'interview', interview: 'offer' }
  const next = order[a.status]
  if (next) employerAct(appId, 'demo', next)
}

/** 7 gün cavab zəmanəti: vaxtı keçmiş cavabsız müraciətləri bağlayır və işəgötürənin reytinqini azaldır */
export function expireOverdue(): number {
  const now = Date.now()
  const overdue = getDB().applications.filter((a) => (a.status === 'sent' || a.status === 'viewed') && new Date(a.respondBy).getTime() < now)
  if (!overdue.length) return 0
  commit((db) => {
    for (const o of overdue) {
      const a = db.applications.find((x) => x.id === o.id)!
      pushStatus(a, 'expired', 'system', 'İşəgötürən 7 gün ərzində cavab vermədi — müraciət avtomatik bağlandı, işəgötürənin cavab dərəcəsi azaldı.')
      const v = db.vacancies.find((x) => x.id === a.vacancyId)
      if (v) v.responseRate = Math.max(0.3, Math.round((v.responseRate - 0.03) * 100) / 100)
      notify(db, { userId: a.userId, kind: 'system', title: 'Müraciət cavabsız qaldı', body: 'Zəmanət işə düşdü: sizə uyğun 3 yeni vakansiya göstəririk.', link: '/vacancies' })
    }
  })
  return overdue.length
}

export interface VacancyInput {
  title: string
  company: string
  type: Vacancy['type']
  mode: Vacancy['mode']
  city?: string
  salaryMin: number
  salaryMax: number
  hoursPerWeek: number
  skills: string[]
  description: string
  studentFriendly: boolean
  homeFriendly: boolean
  accessible: boolean
}

export function createVacancy(employerId: ID, input: VacancyInput): Vacancy {
  if (input.title.trim().length < 6) throw new Action2Error('Vakansiya adı ən azı 6 simvol olmalıdır.')
  if (!input.skills.length) throw new Action2Error('Ən azı bir tələb olunan bacarıq seçin.')
  if (!(input.salaryMin > 0) || input.salaryMax < input.salaryMin) throw new Action2Error('Maaş aralığı məcburidir və düzgün olmalıdır — şəffaflıq qaydası.')
  let v: Vacancy | undefined
  commit((db) => {
    v = {
      id: uid('v'),
      employerId,
      company: input.company.trim() || 'Şirkət',
      companyKind: 'İşəgötürən',
      title: input.title.trim(),
      type: input.type,
      mode: input.mode,
      city: input.mode === 'remote' ? undefined : input.city,
      salaryMin: Math.round(input.salaryMin),
      salaryMax: Math.round(input.salaryMax),
      salaryPeriod: input.type === 'project' ? 'project' : 'month',
      hoursPerWeek: input.hoursPerWeek,
      skills: input.skills,
      niceToHave: [],
      languages: ['Azərbaycan'],
      description: input.description.trim(),
      responsibilities: [],
      categoryId: 'office',
      studentFriendly: input.studentFriendly,
      accessible: input.accessible,
      homeFriendly: input.homeFriendly,
      responseRate: 1,
      avgResponseDays: 1,
      createdAt: nowISO(),
      status: 'open',
    }
    db.vacancies.unshift(v)
  })
  return v!
}

// ─────────────── Bir cümlədən profil ───────────────

export function completeOnboarding(userId: ID, r: OnboardingResult, selected: SuggestedService[]): { created: number } {
  let created = 0
  commit((db) => {
    const u = userIn(db, userId)
    const skillNames = r.skills.map(skillName)
    u.skills = [...new Set([...u.skills, ...skillNames])].slice(0, 15)
    if (!u.headline) u.headline = `${skillNames.slice(0, 3).join(' · ')}`
    if (!u.bio) u.bio = r.text.slice(0, 280)
    if (r.city && !u.city) u.city = r.city
    u.languages = [...new Set([...u.languages, ...r.languages])]
    if (u.rolePreference === 'client') u.rolePreference = 'both'
    setExtras(u, { onboardingAt: u.extras?.onboardingAt ?? nowISO(), onboardingText: r.text.slice(0, 400) })
    if (r.student && !u.extras?.student) setExtras(u, { student: { university: '', verified: 'none', examMode: false, maxHoursPerWeek: r.hoursPerWeek ?? 15 } })
    notify(db, { userId, kind: 'system', title: 'Xidmətləriniz hazırlandı', body: 'Xidmətləriniz yayımlandı — indi uyğun işlərə müraciət edə bilərsiniz.', link: '/dashboard' })
  })
  const user = getDB().users.find((u) => u.id === userId)!
  for (const s of selected) {
    try {
      createService(userId, serviceDraftFrom(s, user))
      created++
    } catch {
      /* başlıq/təsvir qaydasına uyğun gəlməyən təklif ötürülür */
    }
  }
  return { created }
}

// ─────────────── Kampus ───────────────

export function setStudent(userId: ID, patch: Partial<StudentProfile>) {
  commit((db) => {
    const u = userIn(db, userId)
    const cur: StudentProfile = u.extras?.student ?? { university: '', verified: 'none', examMode: false, maxHoursPerWeek: 15 }
    setExtras(u, { student: { ...cur, ...patch } })
  })
}

export function verifyStudentDemo(userId: ID, email: string, university: string) {
  const e = email.trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.(edu\.az|edu)$/.test(e)) throw new Action2Error('Universitet e-poçtu .edu.az ilə bitməlidir (demo yoxlama — məktub göndərilmir).')
  if (!university.trim()) throw new Action2Error('Universiteti seçin.')
  setStudent(userId, { university: university.trim(), verified: 'demo' })
  commit((db) => notify(db, { userId, kind: 'system', title: 'Tələbə nişanı aktivdir (demo)', body: 'Tələbələr üçün vakansiyalar və komandalar açıldı.', link: '/vacancies?student=1' }))
}

export function createTeam(userId: ID, name: string, memberIds: ID[]) {
  if (name.trim().length < 3) throw new Action2Error('Komanda adı ən azı 3 simvol olmalıdır.')
  const members = [...new Set([userId, ...memberIds])].slice(0, 4)
  commit((db) => {
    const u = userIn(db, userId)
    const id = uid('t')
    const share = Math.floor(100 / members.length)
    const split: Record<ID, number> = {}
    members.forEach((m, i) => (split[m] = i === 0 ? 100 - share * (members.length - 1) : share))
    db.teams.unshift({ id, name: name.trim(), city: u.city ?? 'Bakı', memberIds: members, size: members.length, split, skills: u.skills.slice(0, 3), firstIncomes: 0, createdAt: nowISO() })
    for (const m of members) {
      const mu = db.users.find((x) => x.id === m)
      if (mu) setExtras(mu, { student: { ...(mu.extras?.student ?? { university: '', verified: 'none', examMode: false, maxHoursPerWeek: 15 }), teamId: id } })
    }
  })
}

export function setTeamSplit(teamId: ID, split: Record<ID, number>) {
  const total = Object.values(split).reduce((a, b) => a + b, 0)
  if (total !== 100) throw new Action2Error('Gəlir bölgüsü cəmi 100% olmalıdır.')
  commit((db) => {
    const t = db.teams.find((x) => x.id === teamId)
    if (t) t.split = split
  })
}

// ─────────────── Mentor imzası, mübahisə, bəxşiş ───────────────

export function requestMentor(orderId: ID) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new Action2Error('Sifariş tapılmadı.')
    const mentor = db.users.find((u) => u.extras?.mentor && u.id !== o.freelancerId)
    if (!mentor) throw new Action2Error('Hazırda boş mentor yoxdur.')
    o.mentorReview = { mentorId: mentor.id, status: 'pending' }
    o.timeline.push({ id: uid('ev'), at: nowISO(), by: o.freelancerId, status: o.status, label: `Mentor yoxlaması istənildi: ${mentor.firstName} ${mentor.lastName}` })
  })
}

export function mentorApprove(orderId: ID, note = 'Struktur, keyfiyyət və tələblərə uyğunluq yoxlandı — təhvilə hazırdır.') {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o?.mentorReview) throw new Action2Error('Mentor yoxlaması aktiv deyil.')
    o.mentorReview = { ...o.mentorReview, status: 'approved', note, at: nowISO() }
    const m = db.users.find((u) => u.id === o.mentorReview!.mentorId)
    o.timeline.push({ id: uid('ev'), at: nowISO(), by: o.mentorReview.mentorId, status: o.status, label: `Mentor imzası ✓ — ${m ? `${m.firstName} ${m.lastName}` : 'mentor'}`, note })
    notify(db, { userId: o.clientId, kind: 'order', title: 'Mentor işi yoxladı ✓', body: `${o.title}: təcrübəli mentor keyfiyyəti təsdiqlədi.`, link: `/orders/${o.id}` })
    notify(db, { userId: o.freelancerId, kind: 'order', title: 'Mentor imzası alındı', body: note, link: `/orders/${o.id}` })
  })
}

export function openDispute(orderId: ID, actorId: ID, reason: string) {
  if (reason.trim().length < 10) throw new Action2Error('Problemi qısa da olsa izah edin (ən azı 10 simvol).')
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new Action2Error('Sifariş tapılmadı.')
    if (o.clientId !== actorId && o.freelancerId !== actorId) throw new Action2Error('Yalnız sifarişin tərəfləri mübahisə aça bilər.')
    o.dispute = { status: 'mediation', reason: reason.trim(), openedBy: actorId, openedAt: nowISO() }
    o.timeline.push({ id: uid('ev'), at: nowISO(), by: actorId, status: o.status, label: 'Mübahisə mərkəzinə müraciət edildi — ödəniş qorunur', note: reason.trim() })
    const other = o.clientId === actorId ? o.freelancerId : o.clientId
    notify(db, { userId: other, kind: 'order', title: 'Sifariş üzrə mübahisə açıldı', body: 'Vasitəçi 48 saat ərzində hər iki tərəfi dinləyəcək (demo).', link: `/orders/${o.id}` })
  })
}

export function resolveDispute(orderId: ID, resolution: string) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o?.dispute) throw new Action2Error('Mübahisə tapılmadı.')
    o.dispute = { ...o.dispute, status: 'resolved', resolution }
    o.timeline.push({ id: uid('ev'), at: nowISO(), by: 'system', status: o.status, label: `Vasitəçi qərarı: ${resolution}` })
  })
}

export function sendTip(orderId: ID, clientId: ID, amount: number) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o || o.clientId !== clientId) throw new Action2Error('Sifariş tapılmadı.')
    if (o.status !== 'completed') throw new Action2Error('Bəxşiş yalnız tamamlanmış sifariş üçün göndərilir.')
    o.tip = (o.tip ?? 0) + amount
    o.timeline.push({ id: uid('ev'), at: nowISO(), by: clientId, status: o.status, label: `Bəxşiş göndərildi: ${amount} AZN (demo, 100% freelancerə)` })
    notify(db, { userId: o.freelancerId, kind: 'order', title: `Bəxşiş: +${amount} AZN`, body: `${o.title} — müştəri təşəkkür etdi (demo).`, link: `/orders/${o.id}` })
  })
}

// ─────────────── Profil əlavələri ───────────────

export function setTaxReserve(userId: ID, rate: number) {
  commit((db) => setExtras(userIn(db, userId), { taxReserveRate: Math.max(0, Math.min(0.2, rate)) }))
}

export function markFirstIncomeCelebrated(userId: ID) {
  commit((db) => setExtras(userIn(db, userId), { firstIncomeCelebrated: true }))
}

export function becomeMentor(userId: ID, on = true) {
  commit((db) => setExtras(userIn(db, userId), { mentor: on }))
}

export function joinDmaProgram(userId: ID, code: string) {
  if (!/^DMA-\d{4,}$/i.test(code.trim())) throw new Action2Error('Yönləndirmə kodu "DMA-1234" formatında olmalıdır (demo).')
  commit((db) => {
    setExtras(userIn(db, userId), { dmaParticipant: true })
    notify(db, { userId, kind: 'system', title: 'DMA rəqəmsal özünüməşğulluq qoluna qoşuldunuz (demo)', body: 'Başlanğıc paketi: pulsuz mini-kurs + İlk gəlir zolağı + mentor.', link: '/kurslar' })
  })
}

export function setSafety(userId: ID, safety: { onlineOnly: boolean; hideDistrict: boolean }) {
  commit((db) => {
    const u = userIn(db, userId)
    setExtras(u, { safety })
    u.privacy = { ...u.privacy, showDistrict: !safety.hideDistrict }
  })
}

export function completeChallenge(userId: ID, id: string) {
  commit((db) => {
    const u = userIn(db, userId)
    const done = new Set(u.extras?.challengesDone ?? [])
    done.add(id)
    setExtras(u, { challengesDone: [...done] })
    u.demoCredits += 2
  })
}

export function ensureReferral(userId: ID): string {
  const u = getDB().users.find((x) => x.id === userId)
  if (u?.extras?.referralCode) return u.extras.referralCode
  const code = `${(u?.firstName ?? 'COMPASS').toUpperCase().replace(/[^A-ZƏÖÜĞIÇŞ]/g, '').slice(0, 6)}-${Math.floor(10 + Math.random() * 89)}`
  commit((db) => setExtras(userIn(db, userId), { referralCode: code, referrals: 0 }))
  return code
}

// ─────────────── Kurslar (pulsuz və pullu mini-kurslar) ───────────────

/** Pullu kursda yalnız fraqman (ilk fəsil) açıqdır; tam video, tapşırıq və quiz alışdan sonra */
function assertAccess(u: User, courseId: string, lessonId?: string) {
  const course = courseById(courseId)!
  if (course.price <= 0 || u.extras?.academy?.[courseId]?.purchasedAt) return
  if (lessonId && lessonId === course.lessons[0]?.id) return
  throw new Action2Error('Bu hissə kursu aldıqdan sonra açılır.')
}

/** Demo ödəniş: real pul tutulmur, kart məlumatı soruşulmur */
export function purchaseCourse(userId: ID, courseId: string) {
  const course = courseById(courseId)
  if (!course) throw new Action2Error('Kurs tapılmadı.')
  commit((db) => {
    const u = userIn(db, userId)
    const academy = { ...(u.extras?.academy ?? {}) }
    const p = academy[courseId] ?? { lessons: [] }
    if (p.purchasedAt) return
    academy[courseId] = { ...p, purchasedAt: nowISO() }
    setExtras(u, { academy })
    notify(db, { userId, kind: 'system', title: `Kurs açıldı: ${course.title}`, body: `Demo ödəniş: ${course.price} AZN (real pul tutulmadı). Tam video, tapşırıq və quiz açıqdır.`, link: `/kurslar/${course.id}` })
  })
}

export function markLesson(userId: ID, courseId: string, lessonId: string, done = true) {
  const course = courseById(courseId)
  if (!course) throw new Action2Error('Kurs tapılmadı.')
  commit((db) => {
    const u = userIn(db, userId)
    assertAccess(u, courseId, lessonId)
    const academy = { ...(u.extras?.academy ?? {}) }
    const p = academy[courseId] ?? { lessons: [] }
    const lessons = done ? [...new Set([...p.lessons, lessonId])] : p.lessons.filter((x) => x !== lessonId)
    academy[courseId] = { ...p, lessons }
    setExtras(u, { academy })
    finishCourseIfDone(db, u, courseId)
  })
}

/** Test: bütün suallar düzgün olmalıdır; nəticə qaytarılır */
export function submitQuiz(userId: ID, courseId: string, answers: number[]): { correct: number; total: number; passed: boolean } {
  const course = courseById(courseId)
  if (!course) throw new Action2Error('Kurs tapılmadı.')
  assertAccess(userIn(getDB(), userId), courseId)
  const correct = course.quiz.reduce((a, q, i) => a + (answers[i] === q.answer ? 1 : 0), 0)
  const passed = correct === course.quiz.length
  if (passed) {
    commit((db) => {
      const u = userIn(db, userId)
      const academy = { ...(u.extras?.academy ?? {}) }
      academy[courseId] = { ...(academy[courseId] ?? { lessons: [] }), quizPassed: true }
      setExtras(u, { academy })
      finishCourseIfDone(db, u, courseId)
    })
  }
  return { correct, total: course.quiz.length, passed }
}

function finishCourseIfDone(db: DB, u: User, courseId: string) {
  const course = courseById(courseId)!
  const p = u.extras?.academy?.[courseId]
  if (!p || p.completedAt || !p.quizPassed || !course.lessons.every((l) => p.lessons.includes(l.id))) return
  const academy = { ...(u.extras?.academy ?? {}), [courseId]: { ...p, completedAt: nowISO() } }
  setExtras(u, { academy })
  const cert = `Compass Kurslar: ${course.title} (platforma kursu)`
  if (!u.certificates.includes(cert)) u.certificates = [...u.certificates, cert]
  const skill = course.skillId ? skillName(course.skillId) : undefined
  if (skill && !u.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) u.skills = [...u.skills, skill].slice(0, 15)
  notify(db, { userId: u.id, kind: 'system', title: `Kurs tamamlandı: ${course.title}`, body: 'İndi bu bacarığı xidmət kimi təklif edin — ilk 20 sifarişdə komissiya 0%.', link: `/services/new?sub=${course.subcategoryId}` })
}

// ─────────────── Kollektivlər ───────────────

export interface CollectiveInput {
  name: string
  city: string
  kind: NonNullable<CampusTeam['kind']>
  subcategoryId: string
  tagline: string
  offer: Omit<CollectiveOffer, 'id'>
  memberEmails: string[]
}

export function createCollective(userId: ID, input: CollectiveInput): CampusTeam {
  if (input.name.trim().length < 3) throw new Action2Error('Kollektivin adı ən azı 3 simvol olmalıdır.')
  if (input.offer.title.trim().length < 5) throw new Action2Error('Təklifin adını yazın (məs. "Əl toxuması şərf").')
  if (!(input.offer.unitPrice > 0)) throw new Action2Error('Vahid qiyməti daxil edin.')
  if (!(input.offer.minQty >= 1) || !(input.offer.capacityPerMonth >= input.offer.minQty)) throw new Action2Error('Aylıq tutum minimum sifarişdən az ola bilməz.')
  let created!: CampusTeam
  commit((db) => {
    const u = userIn(db, userId)
    const others = input.memberEmails
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
      .map((e) => db.users.find((x) => x.email.toLowerCase() === e))
      .filter((x): x is User => Boolean(x) && x!.id !== userId)
    const memberIds = [userId, ...new Set(others.map((x) => x.id))].slice(0, 12)
    const share = Math.floor(100 / memberIds.length)
    const split: Record<ID, number> = {}
    memberIds.forEach((m, i) => (split[m] = i === 0 ? 100 - share * (memberIds.length - 1) : share))
    created = {
      id: uid('t'),
      name: input.name.trim(),
      city: input.city,
      memberIds,
      size: memberIds.length,
      split,
      skills: u.skills.slice(0, 3),
      firstIncomes: 0,
      createdAt: nowISO(),
      kind: input.kind,
      subcategoryId: input.subcategoryId,
      tagline: input.tagline.trim().slice(0, 120),
      offers: [{ ...input.offer, title: input.offer.title.trim(), id: 'o1' }],
      ordersDone: 0,
      ownerId: userId,
    }
    db.teams.unshift(created)
    for (const m of memberIds.slice(1)) notify(db, { userId: m, kind: 'system', title: `${fullNameOf(u)} sizi "${created.name}" kollektivinə əlavə etdi`, body: 'Gəlir bölgüsü bərabərdir — kollektiv səhifəsindən baxın.', link: '/kollektivler' })
  })
  return created
}

export function requestCollective(clientId: ID, teamId: ID, offerId: string, qty: number, deadline?: string, note?: string): CollectiveRequest {
  let req!: CollectiveRequest
  commit((db) => {
    userIn(db, clientId)
    const t = db.teams.find((x) => x.id === teamId)
    const o = t?.offers?.find((x) => x.id === offerId)
    if (!t || !o) throw new Action2Error('Təklif tapılmadı.')
    if (t.memberIds.includes(clientId)) throw new Action2Error('Öz kollektivinizə sorğu göndərə bilməzsiniz.')
    if (!(qty >= o.minQty)) throw new Action2Error(`Minimum sifariş: ${o.minQty} ${o.unit}.`)
    if (qty > o.capacityPerMonth * 3) throw new Action2Error(`Bu həcm kollektivin tutumundan çoxdur (ayda ${o.capacityPerMonth} ${o.unit}).`)
    req = { id: uid('rq'), teamId, clientId, offerId, qty: Math.round(qty), deadline, note: note?.trim().slice(0, 500) || undefined, status: 'sent', createdAt: nowISO() }
    db.requests.unshift(req)
    for (const m of t.memberIds) notify(db, { userId: m, kind: 'system', title: `Yeni toplu sifariş sorğusu: ${o.title}`, body: `${req.qty} ${o.unit} · ${o.unitPrice * req.qty} AZN (təxmini)`, link: '/kollektivler?tab=incoming' })
    notify(db, { userId: clientId, kind: 'system', title: `Sorğu göndərildi: ${t.name}`, body: 'Kollektiv adətən 48 saat ərzində cavab verir (demo).', link: '/kollektivler?tab=mine' })
  })
  return req
}

/** Demo: kollektivin cavabını simulyasiya edir (uydurma üzvlü kollektivlər üçün) və ya üzv özü cavab verir */
export function respondCollective(requestId: ID, actorId: ID | 'demo', accept: boolean, message?: string) {
  commit((db) => {
    const r = db.requests.find((x) => x.id === requestId)
    if (!r) throw new Action2Error('Sorğu tapılmadı.')
    if (r.status !== 'sent') throw new Action2Error('Bu sorğuya artıq cavab verilib.')
    const t = db.teams.find((x) => x.id === r.teamId)
    if (actorId !== 'demo' && !t?.memberIds.includes(actorId)) throw new Action2Error('Yalnız kollektiv üzvləri cavab verə bilər.')
    const o = t?.offers?.find((x) => x.id === r.offerId)
    r.status = accept ? 'accepted' : 'declined'
    r.respondedAt = nowISO()
    r.response =
      message?.trim() ||
      (accept
        ? `Salam! ${r.qty} ${o?.unit ?? ''} ${o?.leadDays ?? 7} gün ərzində hazır olur. Nümunəni 2 gün ərzində göndəririk.`
        : 'Təəssüf ki, bu tarixə tutumumuz doludur. Başqa tarix təklif edə bilərik.')
    notify(db, { userId: r.clientId, kind: 'system', title: accept ? `${t?.name}: sorğunuz qəbul edildi` : `${t?.name}: sorğuya cavab`, body: r.response, link: '/kollektivler?tab=mine' })
  })
}

const fullNameOf = (u: User) => `${u.firstName} ${u.lastName}`.trim()
