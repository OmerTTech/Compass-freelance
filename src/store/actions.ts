/**
 * Bütün biznes əməliyyatları. UI yalnız bu funksiyaları çağırır.
 * Hər funksiya qaydaları yoxlayır (rol, status, limitlər) və xəta mesajlarını Azərbaycan dilində qaytarır.
 */
import { DEMO_ACCOUNTS, DEMO_PASSWORD, RULES, STORAGE_KEYS } from '@/config/app'
import { approxCoords } from '@/config/locations'
import { calculateCommission, completedOrderCount } from '@/lib/commission'
import { clearBlobs } from '@/lib/idb'
import { hashPassword } from '@/lib/sha256'
import { removeKey } from '@/lib/storage'
import { makeTerms, sameTerms, STANDARD_TERMS, termsSummary, UNLIMITED_ROUNDS } from '@/lib/terms'
import { daysFromNow, demoRef, fullName, slugify, uid } from '@/lib/utils'
import type {
  ActiveRole,
  AgreementTerms,
  Attachment,
  Campaign,
  DB,
  ID,
  Job,
  Notification,
  Order,
  OrderEvent,
  OrderStatus,
  PortfolioItem,
  Proposal,
  ProposalStatus,
  RolePreference,
  Service,
  User,
} from '@/types'
import { commit, freshSeed, getDB, replaceDB } from './db'
import { getSession, setSession } from './session'

export class ActionError extends Error {}

const nowISO = () => new Date().toISOString()

function requireUser(db: DB, id?: ID): User {
  const u = db.users.find((x) => x.id === id)
  if (!u) throw new ActionError('Bu əməliyyat üçün daxil olmalısınız.')
  return u
}

function pushNotification(db: DB, n: Omit<Notification, 'id' | 'createdAt' | 'read'>) {
  db.notifications.unshift({ ...n, id: uid('n'), createdAt: nowISO(), read: false })
}

/* ================================================================== */
/* Autentifikasiya                                                     */
/* ================================================================== */

export function register(input: {
  firstName: string
  lastName: string
  email: string
  password: string
  rolePreference: RolePreference
  remember?: boolean
}): User {
  const email = input.email.trim().toLowerCase()
  if (!input.firstName.trim() || !input.lastName.trim()) throw new ActionError('Ad və soyad daxil edin.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ActionError('E-poçt ünvanı düzgün deyil.')
  if (input.password.length < 6) throw new ActionError('Parol ən azı 6 simvol olmalıdır.')
  if (getDB().users.some((u) => u.email.toLowerCase() === email)) throw new ActionError('Bu e-poçt ilə artıq hesab var. Daxil olun.')
  const salt = uid('salt')
  const user: User = {
    id: uid('u'),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    passwordHash: hashPassword(input.password, salt),
    salt,
    rolePreference: input.rolePreference,
    languages: ['Azərbaycan'],
    skills: [],
    links: {},
    privacy: { publicProfile: true, cvPublic: false, portfolioPublic: true, linksPublic: true, showDistrict: true },
    verification: { email: 'none', phone: 'none', identity: 'none', payment: 'none', links: 'none' },
    experience: [],
    education: [],
    certificates: [],
    workPreferences: { remote: true, local: false, availability: 'part' },
    demoCredits: RULES.promotion.initialDemoCredits,
    profileViews: 0,
    createdAt: nowISO(),
  }
  commit((db) => {
    db.users.push(user)
    pushNotification(db, {
      userId: user.id,
      kind: 'system',
      title: `${RULES.commission.freeOrderLimit} ilk sifarişində 0% komissiya hüququn aktivdir`,
      body: 'Profilini tamamla və ilk xidmətini yayımla — yeni freelancerlər axtarışda kəşf dəstəyi alır.',
      link: '/dashboard?tab=commission',
    })
  })
  setSession({ userId: user.id, activeRole: input.rolePreference === 'freelancer' ? 'freelancer' : 'client', remember: input.remember ?? true })
  return user
}

export function login(emailRaw: string, password: string, remember = true): User {
  const email = emailRaw.trim().toLowerCase()
  const user = getDB().users.find((u) => u.email.toLowerCase() === email)
  if (!user || !user.passwordHash || !user.salt || hashPassword(password, user.salt) !== user.passwordHash) {
    throw new ActionError('E-poçt və ya parol yanlışdır.')
  }
  setSession({ userId: user.id, activeRole: user.rolePreference === 'client' ? 'client' : 'freelancer', remember })
  return user
}

export function loginDemo(kind: 'client' | 'freelancer'): User {
  const user = login(DEMO_ACCOUNTS[kind].email, DEMO_PASSWORD, true)
  setSession({ userId: user.id, activeRole: kind, remember: true })
  return user
}

export function logout() {
  setSession(null)
}

export function switchRole(role: ActiveRole) {
  const s = getSession()
  if (!s) return
  setSession({ ...s, activeRole: role })
  const db = getDB()
  const u = db.users.find((x) => x.id === s.userId)
  if (u && role === 'freelancer' && u.rolePreference === 'client') {
    commit((d) => {
      const du = d.users.find((x) => x.id === u.id)
      if (du) du.rolePreference = 'both'
    })
  }
}

/* ================================================================== */
/* Profil                                                              */
/* ================================================================== */

export function updateProfile(userId: ID, patch: Partial<User>) {
  commit((db) => {
    const u = requireUser(db, userId)
    Object.assign(u, patch)
    if (patch.city !== undefined || patch.district !== undefined) {
      u.coords = u.city ? approxCoords(u.city, u.district) : undefined
    }
    const hasLinks = Boolean(u.links.linkedin || u.links.github || u.links.website || u.links.behance)
    if (u.verification.links !== 'demo') u.verification.links = hasLinks ? 'added' : 'none'
  })
}

export function removeCv(userId: ID) {
  commit((db) => {
    const u = requireUser(db, userId)
    delete u.cv
  })
}

export function recordProfileView(userId: ID) {
  commit((db) => {
    const u = db.users.find((x) => x.id === userId)
    if (u) u.profileViews++
  })
}

/* ================================================================== */
/* Xidmətlər                                                           */
/* ================================================================== */

export type ServiceInput = Omit<Service, 'id' | 'slug' | 'freelancerId' | 'views' | 'createdAt' | 'status' | 'coords'> & { status?: Service['status'] }

function validateService(s: ServiceInput) {
  if (s.title.trim().length < 10) throw new ActionError('Başlıq ən azı 10 simvol olmalıdır.')
  if (s.description.trim().length < 40) throw new ActionError('Təsvir ən azı 40 simvol olmalıdır.')
  if (!s.packages.length) throw new ActionError('Ən azı bir paket əlavə edin.')
  for (const p of s.packages) {
    if (!(p.price > 0)) throw new ActionError(`"${p.name}" paketinin qiyməti 0-dan böyük olmalıdır.`)
    if (!(p.deliveryDays > 0)) throw new ActionError(`"${p.name}" paketinin təhvil müddətini göstərin.`)
  }
  if (!s.deliveryTypes.length) throw new ActionError('Xidmətin göstərilmə formasını seçin.')
  if (s.deliveryTypes.some((d) => d !== 'online') && !s.city) throw new ActionError('Yerli xidmət üçün şəhər seçin.')
}

export function createService(freelancerId: ID, input: ServiceInput): Service {
  validateService(input)
  const service: Service = {
    ...input,
    id: uid('s'),
    slug: slugify(input.title),
    freelancerId,
    status: input.status ?? 'active',
    coords: input.deliveryTypes.some((d) => d !== 'online') ? approxCoords(input.city, input.district) : undefined,
    views: 0,
    createdAt: nowISO(),
  }
  commit((db) => {
    requireUser(db, freelancerId)
    db.services.unshift(service)
  })
  return service
}

export function updateService(id: ID, userId: ID, input: ServiceInput) {
  validateService(input)
  commit((db) => {
    const s = db.services.find((x) => x.id === id)
    if (!s || s.freelancerId !== userId) throw new ActionError('Bu xidməti redaktə etmək icazəniz yoxdur.')
    Object.assign(s, input, {
      slug: slugify(input.title),
      coords: input.deliveryTypes.some((d) => d !== 'online') ? approxCoords(input.city, input.district) : undefined,
    })
  })
}

export function setServiceStatus(id: ID, userId: ID, status: Service['status']) {
  commit((db) => {
    const s = db.services.find((x) => x.id === id)
    if (!s || s.freelancerId !== userId) throw new ActionError('İcazə yoxdur.')
    s.status = status
  })
}

export function deleteService(id: ID, userId: ID) {
  commit((db) => {
    const s = db.services.find((x) => x.id === id)
    if (!s || s.freelancerId !== userId) throw new ActionError('İcazə yoxdur.')
    if (db.orders.some((o) => o.serviceId === id && !['completed', 'cancelled'].includes(o.status))) {
      throw new ActionError('Aktiv sifarişi olan xidməti silmək olmaz. Əvəzində dayandırın.')
    }
    db.services = db.services.filter((x) => x.id !== id)
    db.campaigns = db.campaigns.filter((c) => c.serviceId !== id)
  })
}

const viewed = new Set<string>()
export function recordServiceView(id: ID) {
  if (viewed.has(id)) return
  viewed.add(id)
  commit((db) => {
    const s = db.services.find((x) => x.id === id)
    if (s) s.views++
  })
}

/* ================================================================== */
/* İş elanları                                                         */
/* ================================================================== */

export type JobInput = Omit<Job, 'id' | 'clientId' | 'status' | 'createdAt' | 'views' | 'coords'>

function validateJob(j: JobInput) {
  if (j.title.trim().length < 8) throw new ActionError('Elan başlığı ən azı 8 simvol olmalıdır.')
  if (j.description.trim().length < 20) throw new ActionError('Təsviri bir az ətraflı yazın.')
  if (!(j.budget > 0)) throw new ActionError('Sabit büdcəni göstərin (AZN).')
  if (j.deliveryType !== 'online' && !j.city) throw new ActionError('Yerli iş üçün təxmini məkanı seçin.')
}

export function createJob(clientId: ID, input: JobInput): Job {
  validateJob(input)
  const job: Job = {
    ...input,
    id: uid('j'),
    clientId,
    coords: input.city ? approxCoords(input.city, input.district) : undefined,
    status: 'open',
    views: 0,
    createdAt: nowISO(),
  }
  commit((db) => {
    requireUser(db, clientId)
    db.jobs.unshift(job)
  })
  return job
}

export function updateJob(id: ID, clientId: ID, input: JobInput) {
  validateJob(input)
  commit((db) => {
    const j = db.jobs.find((x) => x.id === id)
    if (!j || j.clientId !== clientId) throw new ActionError('İcazə yoxdur.')
    Object.assign(j, input, { coords: input.city ? approxCoords(input.city, input.district) : undefined })
  })
}

export function setJobStatus(id: ID, clientId: ID, status: Job['status']) {
  commit((db) => {
    const j = db.jobs.find((x) => x.id === id)
    if (!j || j.clientId !== clientId) throw new ActionError('İcazə yoxdur.')
    j.status = status
    if (status === 'closed') {
      for (const p of db.proposals) {
        if (p.jobId === id && ['submitted', 'viewed', 'shortlisted'].includes(p.status)) p.status = 'rejected'
      }
    }
  })
}

export function recordJobView(id: ID) {
  if (viewed.has(`job:${id}`)) return
  viewed.add(`job:${id}`)
  commit((db) => {
    const j = db.jobs.find((x) => x.id === id)
    if (j) j.views++
  })
}

export function inviteToJob(clientId: ID, freelancerId: ID, jobId: ID, message?: string) {
  commit((db) => {
    const job = db.jobs.find((j) => j.id === jobId)
    if (!job || job.clientId !== clientId) throw new ActionError('Elan tapılmadı.')
    if (db.invitations.some((i) => i.jobId === jobId && i.freelancerId === freelancerId)) throw new ActionError('Bu freelancer artıq dəvət olunub.')
    db.invitations.unshift({ id: uid('inv'), jobId, clientId, freelancerId, message, status: 'sent', createdAt: nowISO() })
    const client = db.users.find((u) => u.id === clientId)
    pushNotification(db, { userId: freelancerId, kind: 'invite', title: `${fullName(client)} sizi "${job.title}" elanına dəvət etdi`, link: `/jobs/${jobId}` })
  })
}

/* ================================================================== */
/* Təkliflər                                                           */
/* ================================================================== */

export type ProposalInput = Pick<
  Proposal,
  'deliveryDays' | 'intro' | 'approach' | 'scopeIncluded' | 'qualityDescription' | 'terms' | 'portfolioIds' | 'attachments' | 'links'
>

export function submitProposal(jobId: ID, freelancerId: ID, input: ProposalInput): Proposal {
  if (!(input.deliveryDays > 0)) throw new ActionError('Təhvil müddətini daxil edin.')
  if (input.intro.trim().length < 15) throw new ActionError('Qısa təqdimat ən azı 15 simvol olmalıdır.')
  if (input.qualityDescription.trim().length < 30) throw new ActionError('Keyfiyyət izahını ətraflı yazın (ən azı 30 simvol) — müştəri müraciətləri buna görə müqayisə edir.')
  if (!input.scopeIncluded.length) throw new ActionError('Təklifə nələrin daxil olduğunu qeyd edin.')
  const proposal: Proposal = { ...input, id: uid('pr'), jobId, freelancerId, status: 'submitted', createdAt: nowISO(), updatedAt: nowISO() }
  commit((db) => {
    const job = db.jobs.find((j) => j.id === jobId)
    if (!job || job.status !== 'open') throw new ActionError('Bu elan artıq müraciət qəbul etmir.')
    if (job.clientId === freelancerId) throw new ActionError('Öz elanınıza müraciət edə bilməzsiniz.')
    if (db.proposals.some((p) => p.jobId === jobId && p.freelancerId === freelancerId && p.status !== 'withdrawn')) {
      throw new ActionError('Bu elana artıq müraciət etmisiniz.')
    }
    db.proposals.push(proposal)
    for (const inv of db.invitations) if (inv.jobId === jobId && inv.freelancerId === freelancerId) inv.status = 'proposed'
    const f = db.users.find((u) => u.id === freelancerId)
    pushNotification(db, { userId: job.clientId, kind: 'proposal', title: `Yeni müraciət: ${fullName(f)}`, body: `${job.title} · ${input.deliveryDays} gün · ${termsSummary(input.terms)}`, link: `/jobs/${jobId}` })
  })
  return proposal
}

export function setProposalStatus(id: ID, actorId: ID, status: ProposalStatus) {
  commit((db) => {
    const p = db.proposals.find((x) => x.id === id)
    if (!p) throw new ActionError('Müraciət tapılmadı.')
    const job = db.jobs.find((j) => j.id === p.jobId)
    if (status === 'withdrawn') {
      if (p.freelancerId !== actorId) throw new ActionError('İcazə yoxdur.')
      if (p.status === 'accepted') throw new ActionError('Seçilmiş müraciəti geri götürmək olmaz.')
    } else if (job?.clientId !== actorId) {
      throw new ActionError('Bu müraciətin statusunu yalnız elan sahibi dəyişə bilər.')
    }
    p.status = status
    p.updatedAt = nowISO()
    if (status === 'shortlisted' || status === 'rejected') {
      pushNotification(db, {
        userId: p.freelancerId,
        kind: 'proposal',
        title: status === 'shortlisted' ? `Müraciətiniz qısa siyahıya salındı: ${job?.title}` : `Müraciətiniz bu dəfə seçilmədi: ${job?.title}`,
        link: `/jobs/${p.jobId}`,
      })
    }
  })
}

export function markProposalsViewed(jobId: ID, clientId: ID) {
  const db = getDB()
  const job = db.jobs.find((j) => j.id === jobId)
  if (!job || job.clientId !== clientId) return
  if (!db.proposals.some((p) => p.jobId === jobId && p.status === 'submitted')) return
  commit((d) => {
    for (const p of d.proposals) if (p.jobId === jobId && p.status === 'submitted') p.status = 'viewed'
  })
}

/**
 * DEMO: freelancerlərin müraciət göndərməsini simulyasiya edir.
 * Qiymət yarışı yoxdur — hamı müştərinin sabit büdcəsi ilə müraciət edir və
 * yanaşma, keyfiyyət izahı, təhvil müddəti, portfolio və razılaşma şərti ilə fərqlənir.
 */
export function simulateProposals(jobId: ID): number {
  let created = 0
  commit((db) => {
    const job = db.jobs.find((j) => j.id === jobId)
    if (!job || job.status !== 'open') throw new ActionError('Elan aktiv deyil.')
    const already = new Set(db.proposals.filter((p) => p.jobId === jobId && p.status !== 'withdrawn').map((p) => p.freelancerId))
    const daysLeft = job.deadline ? Math.max(1, Math.round((new Date(job.deadline).getTime() - Date.now()) / 86400000)) : 7

    type Tpl = { fid: string; days: number; terms: AgreementTerms; intro: string; approach: string; scope: string[]; quality: string; sample?: boolean }
    let templates: Tpl[]
    if (job.templateId === 'presentation') {
      templates = [
        { fid: 'u_elvin', days: 2, terms: { ...STANDARD_TERMS }, intro: 'Salam! Universitet təqdimatları ilə çox işləmişəm, mətninizi aydın slaydlara çevirərəm.', approach: 'Mətni bölmələrə ayırıram, peşəkar hazır şablon üzərində vahid üslub və səliqəli diaqramlarla 2 günə təhvil verirəm.', scope: ['Slaydların hazırlanması', 'Vahid şablon', 'PDF və .pptx'], quality: 'Hazır peşəkar şablon əsasında işləyirəm. Bütün slaydlarda şrift, rəng və düzülüş vahid olur; mətnləri qrammatik cəhətdən yoxlayıram. Fərdi illüstrasiya daxil deyil.' },
        { fid: 'u_aysel', days: 3, terms: { ...STANDARD_TERMS }, intro: 'Salam! Platformada yeniyəm, təqdimatınıza tam diqqət ayıracağam.', approach: 'Canva-da sadə və təmiz dizayn, ikonlar və bir neçə qrafik; redaktə linkini də verirəm ki, sonradan özünüz dəyişə biləsiniz.', scope: ['Canva təqdimatı', 'PDF ixrac', 'Redaktə linki'], quality: 'Minimal, oxunaqlı dizayn: hər slaydda az mətn, böyük başlıqlar və uyğun ikonlar. Təhvildən əvvəl bütün slaydları mobil və proyektor ölçüsündə yoxlayıram.' },
        { fid: 'u_nigar', days: 1, terms: makeTerms('custom', { revisionRounds: 2, windowDays: 5, extra: 'Çıxışdan əvvəl 15 dəqiqəlik onlayn prova görüşü daxildir.' }), sample: true, intro: 'Salam! Akademik təqdimatlar mənim əsas istiqamətimdir — 1 günə fərdi dizaynla hazırlaya bilərəm.', approach: 'Əvvəl 15 dəqiqəlik qısa sorğu ilə əsas mesajı dəqiqləşdirirəm. Sonra fərdi dizayn, infoqrafika və yumşaq animasiyalar; çıxış üçün qısa qeydlər.', scope: ['Fərdi slayd dizaynı', 'İnfoqrafika və diaqramlar', 'Yumşaq animasiyalar', 'Çıxış qeydləri', '.pptx + PDF'], quality: 'Hər slayd "bir slayd — bir fikir" prinsipi ilə qurulur. Rəqəmləri vizual diaqramlara çevirirəm, oxunaqlılığı proyektor ölçüsündə yoxlayıram. Məzmunun müəllifi siz qalırsınız — mən dizayn və strukturda kömək edirəm. Nümunə slaydı əlavə etdim.' },
      ]
    } else {
      const candidates = db.users
        .filter((u) => u.id !== job.clientId && db.services.some((s) => s.freelancerId === u.id && (s.subcategoryId === job.subcategoryId || s.categoryId === job.categoryId)))
        .map((u) => u.id)
      const pool = [...new Set([...candidates, 'u_aysel', 'u_elvin', 'u_rauf'])]
      templates = pool.slice(0, 3).map((fid, k) => ({
        fid,
        days: Math.max(1, Math.min(daysLeft, [3, 2, 4][k])),
        terms: k === 2 ? makeTerms('custom', { revisionRounds: 1, windowDays: 5, extra: 'Təhvildən sonra 1 həftə pulsuz texniki dəstək.' }) : { ...STANDARD_TERMS },
        intro: ['Salam! Elanınızı diqqətlə oxudum, bu iş mənim təcrübəmə uyğundur.', 'Salam! Oxşar layihələrim var, portfolioda nümunələrə baxa bilərsiniz.', 'Salam! Əvvəlcə qısa zəng edib tələbləri dəqiqləşdirməyi təklif edirəm.'][k],
        approach: ['Tələbləri sadə və aydın formada, mərhələli yerinə yetirirəm.', 'Əvvəl qısa plan, sonra mərhələli təhvil və yoxlama.', 'Əvvəlcə araşdırma, sonra 2 variant və seçilmiş variantın tam işlənməsi.'][k],
        scope: [['Əsas tələblər'], ['Əsas tələblər', 'Mənbə fayllar'], ['Əsas tələblər', 'Mənbə fayllar', 'Əlavə variant']][k],
        quality: ['Tələb olunan nəticə səliqəli formada təhvil verilir; hər mərhələdən sonra qısa hesabat göndərirəm.', 'Hər mərhələdən sonra sizinlə yoxlayıram, fayllar redaktə oluna bilən formatda və aydın adlarla təhvil verilir.', 'İki variant, ətraflı yoxlama siyahısı və təhvildən sonra 1 həftə texniki dəstək.'][k],
      }))
    }

    for (const t of templates) {
      if (already.has(t.fid) || t.fid === job.clientId || !db.users.some((u) => u.id === t.fid)) continue
      db.proposals.push({
        id: uid('pr'),
        jobId,
        freelancerId: t.fid,
        deliveryDays: t.days,
        intro: t.intro,
        approach: t.approach,
        scopeIncluded: t.scope,
        qualityDescription: t.quality,
        terms: t.terms,
        portfolioIds: db.portfolio.filter((p) => p.userId === t.fid).slice(0, 1).map((p) => p.id),
        attachments: t.sample ? [{ id: uid('att'), name: 'nümunə-slayd.png', type: 'image/png', size: 182000, ref: 'gen:slides:777' }] : [],
        links: [],
        status: 'submitted',
        createdAt: nowISO(),
        updatedAt: nowISO(),
        simulated: true,
      })
      created++
    }
    if (created) {
      pushNotification(db, { userId: job.clientId, kind: 'proposal', title: `Elanınıza ${created} yeni müraciət gəldi (demo simulyasiya)`, body: job.title, link: `/jobs/${jobId}` })
    }
  })
  return created
}

/* ================================================================== */
/* Sifarişlər və iki tərəfli razılaşma                                 */
/* ================================================================== */

export interface OrderDraft {
  clientId: ID
  freelancerId: ID
  source: 'service' | 'proposal'
  serviceId?: ID
  packageId?: Order['packageId']
  jobId?: ID
  proposalId?: ID
  title: string
  price: number
  deliveryDays: number
  scope: string[]
  /** Freelancerin xidmətdə/müraciətdə təklif etdiyi şərt */
  offeredTerms: AgreementTerms
  /** Müştərinin seçdiyi şərt (fərqlidirsə freelancerin təsdiqi gözlənilir) */
  chosenTerms: AgreementTerms
  requirementsNote?: string
}

export function createOrder(draft: OrderDraft): Order {
  if (draft.clientId === draft.freelancerId) throw new ActionError('Öz xidmətinizi sifariş edə bilməzsiniz.')
  const created = nowISO()
  const db0 = getDB()
  const completedBefore = completedOrderCount(db0, draft.freelancerId)
  const projected = calculateCommission(draft.price, completedBefore)
  const id = uid('o')
  const agreed = sameTerms(draft.offeredTerms, draft.chosenTerms)
  const initialStatus: OrderStatus = draft.source === 'proposal' && agreed ? 'accepted' : 'pending'
  const timeline: OrderEvent[] = [
    { id: uid('ev'), at: created, by: draft.clientId, status: 'pending', label: 'Sifariş yaradıldı və demo ödəniş simulyasiya edildi (məbləğ qorunur)' },
    agreed
      ? { id: uid('ev'), at: created, by: 'system', label: `Rəqəmsal razılaşma hər iki tərəfdən təsdiqləndi (demo): ${termsSummary(draft.chosenTerms)}` }
      : { id: uid('ev'), at: created, by: draft.clientId, label: `Müştəri fərqli şərt təklif etdi: ${termsSummary(draft.chosenTerms)} — freelancerin təsdiqi gözlənilir` },
  ]
  if (initialStatus === 'accepted') {
    timeline.push({ id: uid('ev'), at: created, by: 'system', status: 'accepted', label: 'Müraciət seçildi — freelancer razılığını müraciət zamanı verib' })
  }
  const order: Order = {
    id,
    clientId: draft.clientId,
    freelancerId: draft.freelancerId,
    source: draft.source,
    serviceId: draft.serviceId,
    packageId: draft.packageId,
    jobId: draft.jobId,
    proposalId: draft.proposalId,
    title: draft.title,
    price: draft.price,
    deliveryDays: draft.deliveryDays,
    dueDate: daysFromNow(draft.deliveryDays),
    scope: draft.scope,
    requirementsNote: draft.requirementsNote,
    agreement: {
      terms: draft.chosenTerms,
      status: agreed ? 'agreed' : 'awaiting_freelancer',
      clientApprovedAt: created,
      freelancerApprovedAt: agreed ? created : undefined,
      history: [
        { id: uid('ag'), at: created, by: draft.freelancerId, action: 'offered', terms: draft.offeredTerms },
        agreed
          ? { id: uid('ag'), at: created, by: draft.clientId, action: 'approved', terms: draft.chosenTerms }
          : { id: uid('ag'), at: created, by: draft.clientId, action: 'proposed', terms: draft.chosenTerms },
      ],
      reference: demoRef('AGR'),
      demo: true,
    },
    revisionsUsed: 0,
    status: initialStatus,
    timeline,
    payment: {
      status: 'held',
      amount: draft.price,
      commissionRate: projected.rate,
      commissionAmount: projected.commission,
      freelancerPayout: projected.freelancerPayout,
      method: 'demo_card',
      paidAt: created,
      reference: demoRef('DEMO-PAY'),
    },
    createdAt: created,
  }

  commit((db) => {
    const client = requireUser(db, draft.clientId)
    db.orders.unshift(order)
    if (client.verification.payment === 'none') client.verification.payment = 'demo'
    if (draft.proposalId) {
      const p = db.proposals.find((x) => x.id === draft.proposalId)
      if (p) {
        p.status = 'accepted'
        p.updatedAt = created
      }
      const job = db.jobs.find((j) => j.id === draft.jobId)
      if (job) job.status = 'hired'
      for (const other of db.proposals) {
        if (other.jobId === draft.jobId && other.id !== draft.proposalId && ['submitted', 'viewed', 'shortlisted'].includes(other.status)) {
          other.status = 'rejected'
          other.closedByOrderId = id
          other.updatedAt = created
          pushNotification(db, { userId: other.freelancerId, kind: 'proposal', title: `Müştəri başqa müraciəti seçdi: ${job?.title ?? ''}`, body: 'Növbəti elanlarda uğurlar! Bu nəticə profil statistikanıza mənfi təsir etmir.', link: `/jobs/${draft.jobId}` })
        }
      }
    }
    pushNotification(db, {
      userId: draft.freelancerId,
      kind: 'order',
      title: agreed ? `Yeni sifariş: ${draft.title}` : `Yeni sifariş — şərtləri təsdiqləyin: ${draft.title}`,
      body: `${fullName(client)} · ${draft.price} AZN · ${termsSummary(draft.chosenTerms)}`,
      link: `/orders/${id}`,
    })
    let conv = db.conversations.find((c) => c.participantIds.includes(draft.clientId) && c.participantIds.includes(draft.freelancerId))
    if (!conv) {
      conv = { id: uid('c'), participantIds: [draft.clientId, draft.freelancerId], orderId: id, lastMessageAt: created, readAt: { [draft.clientId]: created } }
      db.conversations.unshift(conv)
    }
    conv.orderId = id
    conv.lastMessageAt = created
    db.messages.push({ id: uid('m'), conversationId: conv.id, senderId: draft.clientId, text: `📦 Yeni sifariş yaradıldı: "${draft.title}" — ${draft.price} AZN.${draft.requirementsNote ? `\nQeyd: ${draft.requirementsNote}` : ''}`, createdAt: created, auto: true })
  })
  return order
}

/** Müraciət əsasında yaranmış sifariş ləğv olunanda elanı və digər müraciətləri bərpa edir */
function reopenJobAfterFailedOrder(db: DB, o: Order, byClient: boolean) {
  if (!o.proposalId || !o.jobId) return
  const job = db.jobs.find((j) => j.id === o.jobId)
  if (job && job.status === 'hired') job.status = 'open'
  for (const p of db.proposals) {
    if (p.closedByOrderId === o.id) {
      p.status = 'viewed'
      delete p.closedByOrderId
      p.updatedAt = nowISO()
    }
  }
  const chosen = db.proposals.find((p) => p.id === o.proposalId)
  if (chosen) {
    chosen.status = byClient ? 'shortlisted' : 'rejected'
    chosen.updatedAt = nowISO()
  }
}

/** Razılaşmada növbə kimdədir? */
export function agreementTurn(order: Order): ID | undefined {
  if (order.status === 'cancelled') return undefined
  if (order.agreement.status === 'awaiting_freelancer') return order.freelancerId
  if (order.agreement.status === 'awaiting_client') return order.clientId
  return undefined
}

/** Qarşı tərəfin təklif etdiyi şərtləri təsdiqləmək */
export function approveAgreement(orderId: ID, actorId: ID) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new ActionError('Sifariş tapılmadı.')
    if (agreementTurn(o) !== actorId) throw new ActionError('Hazırda təsdiq sizdən gözlənilmir.')
    const at = nowISO()
    const isClient = actorId === o.clientId
    o.agreement.status = 'agreed'
    if (isClient) o.agreement.clientApprovedAt = at
    else o.agreement.freelancerApprovedAt = at
    o.agreement.history.push({ id: uid('ag'), at, by: actorId, action: 'approved', terms: o.agreement.terms })
    o.timeline.push({ id: uid('ev'), at, by: actorId, label: `Razılaşma hər iki tərəfdən təsdiqləndi (demo): ${termsSummary(o.agreement.terms)}` })
    if (o.status === 'pending') {
      o.status = 'accepted'
      o.timeline.push({ id: uid('ev'), at, by: 'system', status: 'accepted', label: 'Sifariş qəbul edildi — işə başlamaq olar' })
    }
    pushNotification(db, { userId: isClient ? o.freelancerId : o.clientId, kind: 'order', title: `Şərtlər təsdiqləndi: ${o.title}`, body: termsSummary(o.agreement.terms), link: `/orders/${o.id}` })
  })
}

/** Əks-təklif: yeni şərtlər təklif olunur, növbə qarşı tərəfə keçir */
export function counterAgreement(orderId: ID, actorId: ID, terms: AgreementTerms) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new ActionError('Sifariş tapılmadı.')
    if (agreementTurn(o) !== actorId) throw new ActionError('Hazırda növbə sizdə deyil.')
    const t = makeTerms(terms.mode, terms)
    if (sameTerms(t, o.agreement.terms)) throw new ActionError('Şərtlər eynidir — təsdiqləyin və ya fərqli şərt seçin.')
    const at = nowISO()
    const isClient = actorId === o.clientId
    o.agreement.terms = t
    o.agreement.status = isClient ? 'awaiting_freelancer' : 'awaiting_client'
    if (isClient) {
      o.agreement.clientApprovedAt = at
      o.agreement.freelancerApprovedAt = undefined
    } else {
      o.agreement.freelancerApprovedAt = at
      o.agreement.clientApprovedAt = undefined
    }
    o.agreement.history.push({ id: uid('ag'), at, by: actorId, action: 'countered', terms: t })
    o.timeline.push({ id: uid('ev'), at, by: actorId, label: `${isClient ? 'Müştəri' : 'Freelancer'} əks-təklif verdi: ${termsSummary(t)}` })
    pushNotification(db, { userId: isClient ? o.freelancerId : o.clientId, kind: 'order', title: `Yeni şərt təklifi: ${o.title}`, body: termsSummary(t), link: `/orders/${o.id}` })
  })
}

/** Razılaşma alınmadı — sifariş ləğv olunur, demo ödəniş qaytarılır */
export function declineAgreement(orderId: ID, actorId: ID) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new ActionError('Sifariş tapılmadı.')
    if (agreementTurn(o) !== actorId) throw new ActionError('Hazırda növbə sizdə deyil.')
    const at = nowISO()
    o.agreement.status = 'failed'
    o.agreement.history.push({ id: uid('ag'), at, by: actorId, action: 'declined', terms: o.agreement.terms })
    o.status = 'cancelled'
    o.cancelledAt = at
    o.payment.status = 'refunded'
    o.timeline.push({ id: uid('ev'), at, by: actorId, status: 'cancelled', label: 'Razılaşma alınmadı — sifariş ləğv edildi, demo məbləğ geri qaytarıldı' })
    reopenJobAfterFailedOrder(db, o, actorId === o.clientId)
    pushNotification(db, { userId: actorId === o.clientId ? o.freelancerId : o.clientId, kind: 'order', title: `Razılaşma alınmadı: ${o.title}`, body: 'Sifariş ləğv edildi, demo ödəniş qaytarıldı.', link: `/orders/${o.id}` })
  })
}

export type OrderAction = 'accept' | 'start' | 'deliver' | 'request_revision' | 'complete' | 'cancel'

export const ORDER_ACTION_LABEL: Record<OrderAction, string> = {
  accept: 'Sifarişi qəbul et',
  start: 'İşə başla',
  deliver: 'İşi təhvil ver',
  request_revision: 'Düzəliş istə',
  complete: 'Təsdiqlə və tamamla',
  cancel: 'Sifarişi ləğv et',
}

/** Hansı istifadəçi hansı statusda hansı düymələri görür */
export function availableOrderActions(order: Order, userId?: ID): OrderAction[] {
  if (!userId) return []
  const isClient = order.clientId === userId
  const isFreelancer = order.freelancerId === userId
  const agreed = order.agreement.status === 'agreed'
  const a: OrderAction[] = []
  switch (order.status) {
    case 'pending':
      if (isFreelancer && agreed) a.push('accept')
      if (isClient || isFreelancer) a.push('cancel')
      break
    case 'accepted':
      if (isFreelancer) a.push('start')
      if (isClient || isFreelancer) a.push('cancel')
      break
    case 'in_progress':
      if (isFreelancer) a.push('deliver')
      break
    case 'revision_requested':
      if (isFreelancer) a.push('deliver')
      break
    case 'delivered':
      if (isClient) {
        a.push('complete')
        if (revisionAvailability(order).allowed) a.push('request_revision')
      }
      break
  }
  return a
}

/** "2/3" və ya limitsiz şərtdə "2/∞" */
export const roundsText = (o: Order) => `${o.revisionsUsed}/${o.agreement.terms.revisionRounds >= UNLIMITED_ROUNDS ? '∞' : o.agreement.terms.revisionRounds}`

export function revisionAvailability(order: Order): { allowed: boolean; reason?: string; daysLeft?: number; roundsLeft: number } {
  const t = order.agreement.terms
  const unlimited = t.revisionRounds >= UNLIMITED_ROUNDS
  const roundsLeft = unlimited ? UNLIMITED_ROUNDS : Math.max(0, t.revisionRounds - order.revisionsUsed)
  if (t.mode === 'none' || t.revisionRounds === 0) return { allowed: false, reason: 'Bu sifariş şərtsiz razılaşma ilə bağlanıb — düzəliş öhdəliyi yoxdur. Əlavə dəyişiklik üçün yeni sifariş yarada bilərsiniz.', roundsLeft: 0 }
  if (roundsLeft <= 0) return { allowed: false, reason: 'Razılaşdırılmış düzəliş mərhələləri bitib. Əlavə dəyişiklik yeni sifariş sayılır.', roundsLeft }
  const from = order.deliveredAt ? new Date(order.deliveredAt).getTime() : Date.now()
  const daysLeft = t.windowDays - Math.floor((Date.now() - from) / 86400000)
  if (daysLeft < 0) return { allowed: false, reason: `Düzəliş müddəti (${t.windowDays} gün) bitib.`, roundsLeft, daysLeft }
  return { allowed: true, roundsLeft, daysLeft }
}

export function transitionOrder(orderId: ID, actorId: ID, action: OrderAction, opts: { note?: string; attachments?: Attachment[] } = {}) {
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o) throw new ActionError('Sifariş tapılmadı.')
    if (!availableOrderActions(o, actorId).includes(action)) throw new ActionError('Bu mərhələdə bu əməliyyat mümkün deyil.')
    const at = nowISO()
    const actor = db.users.find((u) => u.id === actorId)
    const other = actorId === o.clientId ? o.freelancerId : o.clientId
    const ev = (status: OrderStatus | undefined, label: string) =>
      o.timeline.push({ id: uid('ev'), at, by: actorId, status, label, note: opts.note?.trim() || undefined, attachments: opts.attachments?.length ? opts.attachments : undefined })

    switch (action) {
      case 'accept':
        o.status = 'accepted'
        ev('accepted', 'Freelancer sifarişi qəbul etdi')
        break
      case 'start':
        o.status = 'in_progress'
        ev('in_progress', 'İş başladı')
        break
      case 'deliver': {
        const isRevision = o.status === 'revision_requested'
        o.status = 'delivered'
        // ilk təhvil tarixi saxlanılır: həm "vaxtında təhvil" göstəricisi, həm də düzəliş müddəti buna görə hesablanır
        if (!o.deliveredAt) o.deliveredAt = at
        ev('delivered', isRevision ? `Düzəliş təhvil verildi (${roundsText(o)})` : 'İş təhvil verildi')
        break
      }
      case 'request_revision': {
        if (!opts.note || opts.note.trim().length < 10) throw new ActionError('Hansı düzəlişin lazım olduğunu ətraflı yazın.')
        o.revisionsUsed += 1
        o.status = 'revision_requested'
        ev('revision_requested', `Düzəliş istəndi (${roundsText(o)})`)
        break
      }
      case 'complete': {
        const completedBefore = completedOrderCount(db, o.freelancerId)
        const c = calculateCommission(o.price, completedBefore)
        o.status = 'completed'
        o.completedAt = at
        o.payment = { ...o.payment, status: 'released', commissionRate: c.rate, commissionAmount: c.commission, freelancerPayout: c.freelancerPayout }
        ev('completed', 'Müştəri işi təsdiqlədi — sifariş tamamlandı, demo ödəniş freelancerə köçürüldü')
        // İlk gəlir anı: "ilk gəlirə qədər gün" sayğacı burada dayanır
        const fu = db.users.find((u) => u.id === o.freelancerId)
        if (fu && !fu.extras?.firstIncomeAt) fu.extras = { ...fu.extras, firstIncomeAt: at, firstIncomeCelebrated: false }
        const position = completedBefore + 1
        pushNotification(db, {
          userId: o.freelancerId,
          kind: 'order',
          title: c.campaignApplied
            ? `Sifariş tamamlandı — komissiya 0% (${Math.min(position, RULES.commission.freeOrderLimit)}/${RULES.commission.freeOrderLimit})`
            : `Sifariş tamamlandı — standart komissiya ${Math.round(c.rate * 100)}%`,
          body: `${o.title} · Qazanc (demo): ${c.freelancerPayout} AZN`,
          link: `/orders/${o.id}`,
        })
        break
      }
      case 'cancel':
        o.status = 'cancelled'
        o.cancelledAt = at
        o.payment.status = 'refunded'
        ev('cancelled', 'Sifariş ləğv edildi — demo məbləğ müştəriyə qaytarıldı')
        if (o.agreement.status !== 'agreed') o.agreement.status = 'failed'
        reopenJobAfterFailedOrder(db, o, actorId === o.clientId)
        break
    }
    if (action !== 'complete') {
      const titles: Record<OrderAction, string> = {
        accept: 'Sifarişiniz qəbul edildi',
        start: 'İş başladı',
        deliver: 'Sifariş təhvil verildi — yoxlayın',
        request_revision: 'Müştəri düzəliş istədi',
        complete: '',
        cancel: 'Sifariş ləğv edildi',
      }
      pushNotification(db, { userId: other, kind: 'order', title: `${titles[action]}: ${o.title}`, body: actor ? fullName(actor) : undefined, link: `/orders/${o.id}` })
    }
  })
}

export function addReview(orderId: ID, reviewerId: ID, input: { rating: number; comment: string; recommend: boolean }) {
  if (input.rating < 1 || input.rating > 5) throw new ActionError('1-dən 5-ə qədər ulduz seçin.')
  if (input.comment.trim().length < 10) throw new ActionError('Rəyinizi bir-iki cümlə ilə yazın.')
  commit((db) => {
    const o = db.orders.find((x) => x.id === orderId)
    if (!o || o.clientId !== reviewerId) throw new ActionError('Yalnız sifarişçi rəy yaza bilər.')
    if (o.status !== 'completed') throw new ActionError('Rəy yalnız tamamlanmış sifariş üçün yazıla bilər.')
    if (db.reviews.some((r) => r.orderId === orderId)) throw new ActionError('Bu sifariş üçün artıq rəy yazmısınız.')
    db.reviews.unshift({
      id: uid('r'),
      orderId,
      reviewerId,
      freelancerId: o.freelancerId,
      serviceTitle: o.title,
      rating: Math.round(input.rating),
      comment: input.comment.trim(),
      recommend: input.recommend,
      createdAt: nowISO(),
    })
    const reviewer = db.users.find((u) => u.id === reviewerId)
    pushNotification(db, { userId: o.freelancerId, kind: 'review', title: `${fullName(reviewer)} sizə ${Math.round(input.rating)}★ rəy yazdı`, body: o.title, link: `/freelancers/${o.freelancerId}` })
  })
}

/* ================================================================== */
/* Portfolio                                                           */
/* ================================================================== */

export type PortfolioInput = Omit<PortfolioItem, 'id' | 'userId' | 'views' | 'createdAt'>

export function savePortfolio(userId: ID, input: PortfolioInput, id?: ID): ID {
  if (input.title.trim().length < 4) throw new ActionError('Layihə adını yazın.')
  if (input.description.trim().length < 20) throw new ActionError('Layihəni 1-2 cümlə ilə təsvir edin.')
  const newId = id ?? uid('p')
  commit((db) => {
    if (id) {
      const p = db.portfolio.find((x) => x.id === id)
      if (!p || p.userId !== userId) throw new ActionError('İcazə yoxdur.')
      Object.assign(p, input)
    } else {
      db.portfolio.unshift({ ...input, id: newId, userId, views: 0, createdAt: nowISO() })
    }
    // Portfolio postundakı bacarıqlar profilə də düşür (uyğun işlər bunlara görə seçilir)
    const u = db.users.find((x) => x.id === userId)
    if (u) for (const raw of input.skills) {
      const s = raw.trim()
      if (s && !u.skills.some((k) => k.toLowerCase() === s.toLowerCase())) u.skills.push(s)
    }
  })
  return newId
}

export function deletePortfolio(userId: ID, id: ID) {
  commit((db) => {
    const p = db.portfolio.find((x) => x.id === id)
    if (!p || p.userId !== userId) throw new ActionError('İcazə yoxdur.')
    db.portfolio = db.portfolio.filter((x) => x.id !== id)
    for (const pr of db.proposals) pr.portfolioIds = pr.portfolioIds.filter((x) => x !== id)
  })
}

export function recordPortfolioView(id: ID) {
  if (viewed.has(`pf:${id}`)) return
  viewed.add(`pf:${id}`)
  commit((db) => {
    const p = db.portfolio.find((x) => x.id === id)
    if (p) p.views++
  })
}

/* ================================================================== */
/* Mesajlar                                                            */
/* ================================================================== */

export function ensureConversation(a: ID, b: ID, ctx: { orderId?: ID; jobId?: ID } = {}): ID {
  if (a === b) throw new ActionError('Özünüzə mesaj yaza bilməzsiniz.')
  const existing = getDB().conversations.find((c) => c.participantIds.includes(a) && c.participantIds.includes(b))
  if (existing) return existing.id
  const id = uid('c')
  commit((db) => {
    db.conversations.unshift({ id, participantIds: [a, b], ...ctx, lastMessageAt: nowISO(), readAt: { [a]: nowISO() } })
  })
  return id
}

const AUTO_REPLIES = [
  'Salam! Mesajınız üçün təşəkkür edirəm. Tələblərinizi oxudum — bir neçə saat ərzində ətraflı cavab yazacağam.',
  'Salam! Bəli, bu iş üçün vaxtım var. Son tarixi və əlavə materialları paylaşa bilərsiniz?',
  'Təşəkkürlər! Sualınızı qeyd etdim, qısa zamanda dəqiq qiymət və müddət təklif edəcəyəm.',
]

export function sendMessage(conversationId: ID, senderId: ID, text: string, attachment?: Attachment) {
  const body = text.trim()
  if (!body && !attachment) return
  const at = nowISO()
  let autoTarget: ID | undefined
  commit((db) => {
    const c = db.conversations.find((x) => x.id === conversationId)
    if (!c || !c.participantIds.includes(senderId)) throw new ActionError('Söhbət tapılmadı.')
    db.messages.push({ id: uid('m'), conversationId, senderId, text: body, attachment, createdAt: at })
    c.lastMessageAt = at
    c.readAt[senderId] = at
    const otherId = c.participantIds.find((p) => p !== senderId)!
    const other = db.users.find((u) => u.id === otherId)
    const sender = db.users.find((u) => u.id === senderId)
    const recentUnread = db.notifications.some((n) => n.userId === otherId && n.kind === 'message' && !n.read && n.link === `/messages/${conversationId}`)
    if (!recentUnread) pushNotification(db, { userId: otherId, kind: 'message', title: `${fullName(sender)} sizə mesaj yazdı`, body: body.slice(0, 80), link: `/messages/${conversationId}` })
    // Demo profillər üçün avtomatik cavab (yalnız bir dəfə, açıq şəkildə işarələnir)
    if (other?.isDemoProfile && !other.email.includes('example.com')) {
      const hadAuto = db.messages.some((m) => m.conversationId === conversationId && m.auto && m.senderId === otherId)
      if (!hadAuto) autoTarget = otherId
    }
  })
  if (autoTarget) {
    const target = autoTarget
    window.setTimeout(() => {
      commit((db) => {
        const c = db.conversations.find((x) => x.id === conversationId)
        if (!c) return
        const t = nowISO()
        db.messages.push({ id: uid('m'), conversationId, senderId: target, text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)], createdAt: t, auto: true })
        c.lastMessageAt = t
        const sender = db.users.find((u) => u.id === target)
        pushNotification(db, { userId: senderId, kind: 'message', title: `${fullName(sender)} cavab yazdı (demo avtomatik cavab)`, link: `/messages/${conversationId}` })
      })
    }, 1800)
  }
}

export function markConversationRead(conversationId: ID, userId: ID) {
  const db = getDB()
  const c = db.conversations.find((x) => x.id === conversationId)
  if (!c) return
  const last = c.lastMessageAt
  const unreadNotifs = db.notifications.some((n) => n.userId === userId && !n.read && n.link === `/messages/${conversationId}`)
  if (c.readAt[userId] && c.readAt[userId] >= last && !unreadNotifs) return
  commit((d) => {
    const cc = d.conversations.find((x) => x.id === conversationId)
    if (cc) cc.readAt[userId] = nowISO()
    for (const n of d.notifications) if (n.userId === userId && n.link === `/messages/${conversationId}`) n.read = true
  })
}

/* ================================================================== */
/* Seçilmişlər, bildirişlər                                            */
/* ================================================================== */

export function toggleFavorite(userId: ID, kind: 'service' | 'freelancer', targetId: ID): boolean {
  let added = false
  commit((db) => {
    const idx = db.favorites.findIndex((f) => f.userId === userId && f.kind === kind && f.targetId === targetId)
    if (idx >= 0) db.favorites.splice(idx, 1)
    else {
      db.favorites.unshift({ userId, kind, targetId, createdAt: nowISO() })
      added = true
    }
  })
  return added
}

export function markAllNotificationsRead(userId: ID) {
  commit((db) => {
    for (const n of db.notifications) if (n.userId === userId) n.read = true
  })
}

export function markNotificationRead(id: ID) {
  commit((db) => {
    const n = db.notifications.find((x) => x.id === id)
    if (n) n.read = true
  })
}

/* ================================================================== */
/* Təşviq (Sponsorlu yerləşdirmə)                                      */
/* ================================================================== */

export function isCampaignActive(c: Campaign, now = Date.now()) {
  return new Date(c.startAt).getTime() <= now && new Date(c.endAt).getTime() > now
}

export function startCampaign(freelancerId: ID, serviceId: ID, days: number): Campaign {
  const opt = RULES.promotion.options.find((o) => o.days === days)
  if (!opt) throw new ActionError('Müddət seçin.')
  const campaign: Campaign = {
    id: uid('cp'),
    freelancerId,
    serviceId,
    durationDays: days,
    creditsUsed: opt.credits,
    startAt: nowISO(),
    endAt: daysFromNow(days),
    impressions: 0,
    clicks: 0,
    createdAt: nowISO(),
  }
  commit((db) => {
    const u = requireUser(db, freelancerId)
    const s = db.services.find((x) => x.id === serviceId)
    if (!s || s.freelancerId !== freelancerId) throw new ActionError('Xidmət tapılmadı.')
    if (s.status !== 'active') throw new ActionError('Dayandırılmış xidməti təşviq etmək olmaz.')
    if (db.campaigns.some((c) => c.serviceId === serviceId && isCampaignActive(c))) throw new ActionError('Bu xidmət üçün artıq aktiv kampaniya var.')
    if (u.demoCredits < opt.credits) throw new ActionError('Demo kreditləriniz kifayət etmir.')
    u.demoCredits -= opt.credits
    db.campaigns.unshift(campaign)
    pushNotification(db, { userId: freelancerId, kind: 'promotion', title: `Sponsorlu kampaniya başladı: ${s.title}`, body: `${opt.label} · ${opt.credits} demo kredit`, link: '/dashboard?tab=promotion' })
  })
  return campaign
}

export function stopCampaign(freelancerId: ID, campaignId: ID) {
  commit((db) => {
    const c = db.campaigns.find((x) => x.id === campaignId)
    if (!c || c.freelancerId !== freelancerId) throw new ActionError('İcazə yoxdur.')
    c.endAt = nowISO()
  })
}

const impressionsSeen = new Set<string>()
export function recordImpressions(campaignIds: ID[]) {
  const fresh = campaignIds.filter((id) => !impressionsSeen.has(id))
  if (!fresh.length) return
  fresh.forEach((id) => impressionsSeen.add(id))
  commit((db) => {
    for (const c of db.campaigns) if (fresh.includes(c.id)) c.impressions++
  })
}

export function recordSponsoredClick(campaignId: ID) {
  commit((db) => {
    const c = db.campaigns.find((x) => x.id === campaignId)
    if (c) c.clicks++
  })
}

/* ================================================================== */
/* Demo məlumatlarını sıfırlama                                        */
/* ================================================================== */

export async function resetDemo() {
  const s = getSession()
  const next = freshSeed()
  replaceDB(next)
  await clearBlobs()
  removeKey(STORAGE_KEYS.assistant)
  if (s && !next.users.some((u) => u.id === s.userId)) setSession(null)
}
