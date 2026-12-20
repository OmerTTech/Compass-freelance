/**
 * v4 seed: vakansiyalar, müraciətlər (7 gün zəmanəti ilə), Kampus, mikro-tapşırıqlar,
 * İlk gəlir zolağı, AI məlumat işləri, mentorlar və tərcümələr.
 * Bütün şirkətlər, şəxslər və rəqəmlər uydurmadır (nümayiş məqsədli).
 */
import { approxCoords } from '@/config/locations'
import { matchVacancy } from '@/lib/matching'
import { makeTerms, STANDARD_TERMS, UNLIMITED_ROUNDS } from '@/lib/terms'
import { daysAgo, daysFromNow } from '@/lib/utils'
import type { ApplicationEvent, CampusTeam, DB, Job, RejectReason, Vacancy, VacancyApplication } from '@/types'

type VInput = Omit<Vacancy, 'coords' | 'status' | 'isDemo' | 'createdAt' | 'deadline'> & { createdDays: number; deadlineDays?: number }

function V(v: VInput, now: Date): Vacancy {
  const { createdDays, deadlineDays, ...rest } = v
  return {
    ...rest,
    coords: approxCoords(v.city, v.district),
    createdAt: daysAgo(createdDays, now),
    deadline: deadlineDays ? daysFromNow(deadlineDays, now) : undefined,
    status: 'open',
    isDemo: true,
  }
}

function vacancies(now: Date): Vacancy[] {
  const base = { niceToHave: [] as string[], studentFriendly: false, accessible: false, homeFriendly: false, salaryPeriod: 'month' as const }
  return [
    V({ ...base, id: 'v_01', employerId: 'u_kamila', company: 'Naringül Kafe', companyKind: 'Ailə kafesi', title: 'SMM və Canva dizayneri (part-time)', type: 'parttime', mode: 'hybrid', city: 'Bakı', district: 'Yasamal', salaryMin: 350, salaryMax: 500, hoursPerWeek: 15, skills: ['smm', 'canva'], niceToHave: ['copywriting', 'photography'], languages: ['Azərbaycan'], categoryId: 'marketing', description: 'Kafemizin Instagram səhifəsini canlı saxlayacaq, menyu və kampaniya vizuallarını Canva-da hazırlayacaq kreativ insan axtarırıq. Həftədə 1 gün kafedə çəkiliş, qalan iş uzaqdan.', responsibilities: ['Həftədə 4 post və 6 stori', 'Aylıq kontent planı', 'Kampaniya vizualları', 'Rəylərə cavab'], studentFriendly: true, homeFriendly: true, responseRate: 0.96, avgResponseDays: 1.5, createdDays: 8, deadlineDays: 10 }, now),
    V({ ...base, id: 'v_02', company: 'Mavi Kod Studiyası', companyKind: 'Veb studiya', title: 'Junior frontend developer — təcrübə proqramı', type: 'internship', mode: 'remote', salaryMin: 400, salaryMax: 600, hoursPerWeek: 30, skills: ['javascript', 'web'], niceToHave: ['figma'], languages: ['Azərbaycan', 'İngilis'], categoryId: 'tech', description: '3 aylıq ödənişli təcrübə proqramı. Mentorla real müştəri layihələrində React komponentləri hazırlayacaqsınız. Uğurlu təcrübəçilərə tam ştat təklif olunur.', responsibilities: ['React komponentləri', 'Kod icmalı', 'Həftəlik demo'], studentFriendly: true, responseRate: 0.88, avgResponseDays: 2, createdDays: 4, deadlineDays: 14 }, now),
    V({ ...base, id: 'v_03', company: 'Ulduz Logistika', companyKind: 'Logistika şirkəti', title: 'Məlumat daxiletmə operatoru (uzaqdan)', type: 'parttime', mode: 'remote', salaryMin: 300, salaryMax: 420, hoursPerWeek: 20, skills: ['data-entry', 'excel'], niceToHave: ['russian'], languages: ['Azərbaycan'], categoryId: 'office', description: 'Göndəriş qaimələrinin sistemə daxil edilməsi və Excel hesabatlarının yenilənməsi. Evdən işləmək mümkündür, qrafik çevikdir.', responsibilities: ['Gündəlik 80–120 qaimə', 'Excel hesabatının yenilənməsi', 'Xətaların işarələnməsi'], accessible: true, homeFriendly: true, dmaReferral: true, responseRate: 0.92, avgResponseDays: 1.8, createdDays: 2, deadlineDays: 12 }, now),
    V({ ...base, id: 'v_04', company: 'Turac Turizm', companyKind: 'Qonaq evi və turlar', title: 'İngilis dilli müştəri dəstəyi və tərcüməçi', type: 'parttime', mode: 'hybrid', city: 'Şəki', salaryMin: 400, salaryMax: 550, hoursPerWeek: 20, skills: ['english', 'customer-support'], niceToHave: ['smm'], languages: ['Azərbaycan', 'İngilis'], categoryId: 'translation', description: 'Xarici turistlərin sorğularına çat və e-poçtla cavab vermək, tur təsvirlərini ingilis dilinə tərcümə etmək. Yay mövsümündə bəzi günlər ofisdə.', responsibilities: ['Bron sorğularına cavab', 'Tur təsvirlərinin tərcüməsi', 'Rəylərin izlənməsi'], studentFriendly: true, homeFriendly: true, responseRate: 0.9, avgResponseDays: 2, createdDays: 5, deadlineDays: 20 }, now),
    V({ ...base, id: 'v_05', company: 'Sözlük Dil Mərkəzi', companyKind: 'Dil texnologiyaları', title: 'Azərbaycan dilində transkripsiya mütəxəssisi (AI layihəsi)', type: 'project', mode: 'remote', salaryMin: 150, salaryMax: 400, salaryPeriod: 'project', hoursPerWeek: 10, skills: ['transcription'], niceToHave: ['data-labeling', 'english'], languages: ['Azərbaycan'], categoryId: 'ai-data', description: 'Azərbaycan dilli səs tanıma modeli üçün müxtəlif dialektlərdə səs yazılarının transkripsiyası. Regionlardan olan namizədlər üstündür — dialekt bilgisi dəyərlidir.', responsibilities: ['Səs yazılarının mətnə çevrilməsi', 'Dialekt qeydləri', 'Keyfiyyət yoxlaması'], studentFriendly: true, accessible: true, homeFriendly: true, responseRate: 0.95, avgResponseDays: 1, createdDays: 1, deadlineDays: 15 }, now),
    V({ ...base, id: 'v_06', company: 'Bulud Analitika', companyKind: 'Data startapı', title: 'Junior məlumat analitiki', type: 'fulltime', mode: 'hybrid', city: 'Bakı', district: 'Nərimanov', salaryMin: 900, salaryMax: 1300, hoursPerWeek: 40, skills: ['excel', 'data-analysis'], niceToHave: ['python'], languages: ['Azərbaycan', 'İngilis'], categoryId: 'office', description: 'Pərakəndə müştərilər üçün satış hesabatları və Power BI panelləri hazırlayacaqsınız. Freelance Excel təcrübəniz də nəzərə alınır.', responsibilities: ['Power BI panelləri', 'Həftəlik satış təhlili', 'Məlumatların təmizlənməsi'], responseRate: 0.8, avgResponseDays: 3, createdDays: 6, deadlineDays: 18 }, now),
    V({ ...base, id: 'v_07', company: 'Gəncə Hörmə Atelyesi', companyKind: 'Əl işi istehsalı', title: 'Onlayn mağaza üçün məhsul fotoqrafı', type: 'project', mode: 'office', city: 'Gəncə', salaryMin: 200, salaryMax: 350, salaryPeriod: 'project', hoursPerWeek: 8, skills: ['photography'], niceToHave: ['canva', 'smm'], languages: ['Azərbaycan'], categoryId: 'video', description: '120 əl işi məhsulun ağ fonda və həyat tərzi kadrlarında çəkilişi. Atelye Gəncədədir.', responsibilities: ['Məhsul çəkilişi', 'Retuş', 'Marketplace ölçülərində ixrac'], responseRate: 0.85, avgResponseDays: 2.5, createdDays: 3, deadlineDays: 9 }, now),
    V({ ...base, id: 'v_08', company: 'Narpay Media', companyKind: 'Media agentliyi', title: 'Reels montajçısı (uzaqdan)', type: 'parttime', mode: 'remote', salaryMin: 400, salaryMax: 700, hoursPerWeek: 20, skills: ['video-editing'], niceToHave: ['smm'], languages: ['Azərbaycan'], categoryId: 'video', description: 'Müştəri brendləri üçün həftədə 8–10 qısa video montajı. Altyazı və trend səslərlə işləmək bacarığı vacibdir.', responsibilities: ['Reels/TikTok montajı', 'Altyazılar', 'Brend stilinə uyğunluq'], homeFriendly: true, responseRate: 0.9, avgResponseDays: 2, createdDays: 7, deadlineDays: 11 }, now),
    V({ ...base, id: 'v_09', company: 'Kəklik Market', companyKind: 'Onlayn market', title: 'Çat üzrə müştəri dəstəyi operatoru', type: 'fulltime', mode: 'remote', city: 'Lənkəran', salaryMin: 550, salaryMax: 700, hoursPerWeek: 40, skills: ['customer-support'], niceToHave: ['russian', 'data-entry'], languages: ['Azərbaycan', 'Rus'], categoryId: 'office', description: 'Onlayn sifarişlər üzrə müştəri suallarına çatda cavab. Tam uzaqdan iş; əlilliyi olan namizədlər üçün əlçatan iş yeri və çevik növbələr.', responsibilities: ['Çat sorğuları', 'Sifariş statusunun yoxlanması', 'Geri qaytarma prosesi'], accessible: true, homeFriendly: true, dmaReferral: true, responseRate: 0.93, avgResponseDays: 1.2, createdDays: 2, deadlineDays: 16 }, now),
    V({ ...base, id: 'v_10', company: 'Rəqəmsal Arxiv Layihəsi', companyKind: 'Dövlət qurumu (demo)', title: 'Arxiv sənədlərinin rəqəmsallaşdırılması — rəqəmsal ictimai iş', type: 'project', mode: 'remote', salaryMin: 250, salaryMax: 400, hoursPerWeek: 20, skills: ['data-entry'], niceToHave: ['word'], languages: ['Azərbaycan'], categoryId: 'office', description: 'Kağız arxiv kartlarının skan nüsxələrindən məlumatların vahid cədvələ köçürülməsi. Qeydiyyatdakı işaxtaranlar üçün DMA yönləndirməsi ilə (demo ssenari).', responsibilities: ['Skan nüsxələrdən məlumat köçürmə', 'İkili yoxlama', 'Həftəlik hesabat'], accessible: true, homeFriendly: true, dmaReferral: true, responseRate: 1, avgResponseDays: 1, createdDays: 1, deadlineDays: 30 }, now),
    V({ ...base, id: 'v_11', company: 'Mavi Kod Studiyası', companyKind: 'Veb studiya', title: 'UI/UX dizayn təcrübəçisi', type: 'internship', mode: 'remote', salaryMin: 300, salaryMax: 450, hoursPerWeek: 20, skills: ['figma'], niceToHave: ['canva', 'graphic-design', 'powerpoint'], languages: ['Azərbaycan'], categoryId: 'design', description: 'Mobil tətbiq ekranlarının dizaynında komandaya qoşulun. Təqdimat və vizual dizayn təcrübəsi böyük üstünlükdür.', responsibilities: ['Wireframe və ekranlar', 'Dizayn sistemi', 'İstifadəçi testlərində iştirak'], studentFriendly: true, homeFriendly: true, responseRate: 0.88, avgResponseDays: 2, createdDays: 3, deadlineDays: 12 }, now),
    V({ ...base, id: 'v_12', company: 'Polad Tikinti', companyKind: 'Tikinti şirkəti', title: 'Ofis menecer köməkçisi (Excel və Word)', type: 'fulltime', mode: 'office', city: 'Sumqayıt', salaryMin: 600, salaryMax: 800, hoursPerWeek: 40, skills: ['excel', 'word'], niceToHave: ['accounting'], languages: ['Azərbaycan', 'Rus'], categoryId: 'office', description: 'Sənəd dövriyyəsi, təchizat cədvəlləri və yazışmalar. Ofis Sumqayıtdadır.', responsibilities: ['Sənəd dövriyyəsi', 'Təchizat cədvəli', 'Yazışmalar'], responseRate: 0.62, avgResponseDays: 6, createdDays: 12, deadlineDays: 5 }, now),
    V({ ...base, id: 'v_13', company: 'Lənkəran Çay Evi', companyKind: 'Ailə biznesi', title: 'Sosial media üçün mətn yazarı', type: 'project', mode: 'remote', salaryMin: 120, salaryMax: 250, salaryPeriod: 'project', hoursPerWeek: 6, skills: ['copywriting'], niceToHave: ['smm'], languages: ['Azərbaycan'], categoryId: 'marketing', description: 'Çay brendimizin hekayəsini danışan 20 post mətni və məhsul təsvirləri.', responsibilities: ['20 post mətni', 'Məhsul təsvirləri', 'Hashtag planı'], studentFriendly: true, homeFriendly: true, responseRate: 0.9, avgResponseDays: 2, createdDays: 14, deadlineDays: 6 }, now),
    V({ ...base, id: 'v_14', company: 'Bilik Akademiyası', companyKind: 'Onlayn təhsil', title: 'Onlayn riyaziyyat repetitoru', type: 'parttime', mode: 'remote', salaryMin: 300, salaryMax: 600, hoursPerWeek: 12, skills: ['tutoring'], languages: ['Azərbaycan'], categoryId: 'education', description: 'Abituriyentlər üçün kiçik qruplarda onlayn dərslər. Axşam saatları, tələbələr üçün uyğundur.', responsibilities: ['Həftədə 6 dərs', 'Ev tapşırıqlarının yoxlanması', 'Aylıq irəliləyiş hesabatı'], studentFriendly: true, homeFriendly: true, responseRate: 0.94, avgResponseDays: 1.5, createdDays: 4, deadlineDays: 20 }, now),
    V({ ...base, id: 'v_15', company: 'Dil Laboratoriyası', companyKind: 'AI tədqiqat qrupu (demo)', title: 'AI cavablarının qiymətləndiricisi (Azərbaycan dili)', type: 'project', mode: 'remote', salaryMin: 200, salaryMax: 500, salaryPeriod: 'project', hoursPerWeek: 10, skills: ['data-labeling'], niceToHave: ['english', 'copywriting'], languages: ['Azərbaycan'], categoryId: 'ai-data', description: 'Süni intellektin Azərbaycan dilindəki cavablarını dəqiqlik, üslub və təhlükəsizlik baxımından qiymətləndirin. Dil hissi olan hər kəs uyğundur — İT tələb olunmur.', responsibilities: ['Cavabların müqayisəsi', 'Səhvlərin işarələnməsi', 'Düzgün variantın yazılması'], studentFriendly: true, accessible: true, homeFriendly: true, responseRate: 0.97, avgResponseDays: 1, createdDays: 2, deadlineDays: 25 }, now),
    V({ ...base, id: 'v_16', company: 'Quba Hədiyyə Evi', companyKind: 'Hədiyyə mağazası', title: 'Əl işi hədiyyə qutuları ustası (evdən)', type: 'project', mode: 'office', city: 'Quba', salaryMin: 150, salaryMax: 300, salaryPeriod: 'project', hoursPerWeek: 10, skills: ['handmade'], niceToHave: ['photography'], languages: ['Azərbaycan'], categoryId: 'local', description: 'Bayram mövsümü üçün 60 hədiyyə qutusunun yığılması və bəzədilməsi. Materiallar mağaza tərəfindən verilir, iş evdən görülür.', responsibilities: ['Qutuların yığılması', 'Bəzək', 'Qablaşdırma'], homeFriendly: true, responseRate: 0.85, avgResponseDays: 2, createdDays: 5, deadlineDays: 10 }, now),
  ]
}

const REASON_NOTE: Record<RejectReason, string> = {
  experience: 'Bu mövqe üçün daha çox praktik təcrübə tələb olunurdu.',
  portfolio: 'Portfolioda bu sahə üzrə nümunə görmədik — 1–2 nümunə əlavə etsəniz, yenidən müraciət edin.',
  schedule: 'İş qrafiki uyğun gəlmədi.',
  language: 'Dil tələbi qarşılanmadı.',
  filled: 'Vakansiya artıq doldurulub.',
  other: 'Digər səbəb.',
}

export { REASON_NOTE }

function app(
  db: DB,
  id: string,
  vacancyId: string,
  userId: string,
  createdDays: number,
  path: { status: VacancyApplication['status']; afterDays: number; note?: string; by?: ApplicationEvent['by'] }[],
  now: Date,
  extra: Partial<VacancyApplication> = {},
): VacancyApplication {
  const v = db.vacancies.find((x) => x.id === vacancyId)!
  const u = db.users.find((x) => x.id === userId)!
  const created = daysAgo(createdDays, now)
  const timeline: ApplicationEvent[] = [{ at: created, status: 'sent', by: 'candidate', note: 'Müraciət Canlı CV ilə göndərildi' }]
  for (const p of path) timeline.push({ at: daysAgo(Math.max(0, createdDays - p.afterDays), now), status: p.status, note: p.note, by: p.by ?? 'employer' })
  const last = timeline[timeline.length - 1]
  return {
    id,
    vacancyId,
    userId,
    status: last.status,
    matchScore: matchVacancy(db, u, v).score,
    coverNote: 'Salam! Bu vakansiya mənim bacarıqlarıma çox uyğundur. Portfolioma baxa bilərsiniz.',
    createdAt: created,
    updatedAt: last.at,
    respondBy: daysAgo(createdDays - 7, now),
    timeline,
    isDemo: true,
    ...extra,
  }
}

function microJobs(now: Date): Job[] {
  const J = (id: string, clientId: string, orgName: string, title: string, categoryId: string, subcategoryId: string, budget: number, description: string, flags: Partial<Job>, createdDays: number, deadlineDays: number): Job => ({
    id,
    clientId,
    orgName,
    title,
    categoryId,
    subcategoryId,
    templateId: 'generic',
    description,
    requirements: [],
    answers: {},
    budget,
    deadline: daysFromNow(deadlineDays, now),
    deliveryType: 'online',
    status: 'open',
    createdAt: daysAgo(createdDays, now),
    views: 20 + createdDays * 7,
    isDemo: true,
    microtask: true,
    starter: true,
    ...flags,
  })
  return [
    J('j_10', 'u_bilal', 'Sözlük Dil Mərkəzi (demo)', 'Azərbaycan dilində 40 qısa səs yazısının transkripsiyası', 'ai-data', 'transcription', 25, 'Hər biri 20–40 saniyəlik 40 səs yazısını mətnə çevirin. Nümunə və qaydalar əlavə olunur. Regional dialekt bilgisi üstünlükdür.', { aiData: true }, 1, 4),
    J('j_11', 'u_zaur', 'Dil Laboratoriyası (demo)', '200 AI cavabının qiymətləndirilməsi (Azərbaycan dili)', 'ai-data', 'ai-eval', 30, 'Süni intellektin verdiyi 200 cavabı dəqiqlik və dil düzgünlüyü baxımından 1–5 bal ilə qiymətləndirin, səhvləri qısaca qeyd edin.', { aiData: true }, 2, 5),
    J('j_12', 'u_rashad', 'Rəqəmsal Arxiv Layihəsi — dövlət qurumu (demo)', 'Rəqəmsal arxiv: 150 kartın Excel cədvəlinə köçürülməsi', 'office', 'data-entry', 35, 'Skan edilmiş arxiv kartlarından ad, tarix və sənəd nömrəsini hazır Excel şablonuna köçürün. Rəqəmsal ictimai iş (demo ssenari).', { publicSector: true }, 1, 6),
    J('j_13', 'u_narmin', 'Kiçik kafe', 'Kafe menyusunun ingilis dilinə tərcüməsi (1 səhifə)', 'translation', 'translation', 20, '35 bəndlik menyunun turistlər üçün ingilis dilinə səliqəli tərcüməsi. Yemək adlarının izahı ilə.', {}, 3, 3),
    J('j_14', 'u_zaur', 'Kəklik Market (demo)', 'Şəkil etiketləmə: 300 məhsul şəklinin kateqoriyalara ayrılması', 'ai-data', 'data-labeling', 20, 'Hazır cədvəldə hər məhsul şəklinə uyğun kateqoriyanı seçin (12 kateqoriya). Axtarış sisteminin öyrədilməsi üçün.', { aiData: true }, 2, 4),
  ]
}

const TRANSLATIONS: Record<string, NonNullable<DB['services'][number]['translations']>> = {
  u_nigar: {
    en: { title: 'Professional PowerPoint presentations for university and conferences', description: 'Custom slide design, infographics and speaker notes. One idea per slide, readable on any projector.' },
    tr: { title: 'Üniversite ve konferans için profesyonel PowerPoint sunumu', description: 'Özel slayt tasarımı, infografikler ve konuşmacı notları. Her slaytta tek fikir.' },
    ru: { title: 'Профессиональные презентации PowerPoint для вуза и конференций', description: 'Индивидуальный дизайн слайдов, инфографика и заметки для выступления.' },
  },
  u_rauf: {
    en: { title: 'Logo and brand identity for small businesses', description: 'Two logo concepts, colour palette and typography — delivered in vector formats.' },
    tr: { title: 'Küçük işletmeler için logo ve marka kimliği', description: 'İki logo konsepti, renk paleti ve tipografi — vektör formatında.' },
    ru: { title: 'Логотип и фирменный стиль для малого бизнеса', description: 'Две концепции логотипа, палитра и шрифты — в векторных форматах.' },
  },
  u_elvin: {
    en: { title: 'Excel spreadsheets, formulas and dashboards', description: 'Clean, automated spreadsheets with formulas, pivot tables and a short how-to guide.' },
    tr: { title: 'Excel tabloları, formüller ve raporlar', description: 'Formüller ve pivot tablolarla otomatik, düzenli tablolar.' },
    ru: { title: 'Таблицы Excel, формулы и отчёты', description: 'Аккуратные автоматизированные таблицы с формулами и сводными таблицами.' },
  },
}

/** Əsas seed-i yeni modullarla genişləndirir */
export function extendSeed(db: DB, now: Date): DB {
  db.vacancies = vacancies(now)
  db.jobs.push(...microJobs(now))
  for (const j of db.jobs) if (['j_03', 'j_08'].includes(j.id)) j.starter = true

  // Tələbələr və mentorlar
  const setX = (id: string, x: NonNullable<DB['users'][number]['extras']>) => {
    const u = db.users.find((y) => y.id === id)
    if (u) u.extras = { ...u.extras, ...x }
  }
  const nigarFirst = db.orders.filter((o) => o.freelancerId === 'u_nigar' && o.completedAt).map((o) => o.completedAt!).sort()[0]
  setX('u_nigar', { onboardingAt: daysAgo(40, now), firstIncomeAt: nigarFirst, firstIncomeCelebrated: true, taxReserveRate: 0.05, referralCode: 'NIGAR-25', referrals: 2, challengesDone: ['portfolio-1'] })
  setX('u_aysel', { student: { university: 'Azərbaycan Dövlət İqtisad Universiteti', faculty: 'Marketinq', year: 3, verified: 'demo', examMode: false, maxHoursPerWeek: 15, teamId: 't_01' }, onboardingAt: daysAgo(6, now) })
  setX('u_farid', { student: { university: 'Bakı Dövlət Universiteti', faculty: 'Tətbiqi riyaziyyat', year: 2, verified: 'demo', examMode: true, maxHoursPerWeek: 10, teamId: 't_01' }, onboardingAt: daysAgo(3, now) })
  setX('u_rauf', { mentor: true })
  setX('u_elvin', { mentor: true })
  setX('u_gunay', { mentor: true })

  const teams: CampusTeam[] = [
    { id: 't_01', name: 'Piksel və Rəqəm', city: 'Bakı', memberIds: ['u_aysel', 'u_farid'], size: 2, split: { u_aysel: 50, u_farid: 50 }, skills: ['SMM', 'Canva', 'Riyaziyyat'], firstIncomes: 3, createdAt: daysAgo(5, now), isDemo: true },
    { id: 't_02', name: 'Gəncə Kreativ', city: 'Gəncə', memberIds: [], size: 4, split: {}, skills: ['Foto', 'Reels', 'Mətn'], firstIncomes: 7, createdAt: daysAgo(20, now), isDemo: true },
    { id: 't_03', name: 'Şəki Slaydçıları', city: 'Şəki', memberIds: [], size: 3, split: {}, skills: ['Təqdimat', 'Tərcümə'], firstIncomes: 4, createdAt: daysAgo(12, now), isDemo: true },
    { id: 't_04', name: 'Lənkəran Data', city: 'Lənkəran', memberIds: [], size: 3, split: {}, skills: ['Excel', 'Transkripsiya'], firstIncomes: 5, createdAt: daysAgo(9, now), isDemo: true },
  ]
  // Kollektivlər: tələbə komandaları + regional birliklər (bütün adlar uydurmadır)
  const off = (id: string, title: string, unit: string, unitPrice: number, minQty: number, capacityPerMonth: number, leadDays: number) => ({ id, title, unit, unitPrice, minQty, capacityPerMonth, leadDays })
  const campusMeta: Record<string, Partial<CampusTeam>> = {
    t_01: { kind: 'campus', subcategoryId: 'social-design', tagline: 'UNEC tələbələri: kiçik biznes üçün sosial media paketi', offers: [off('o1', 'Sosial media paketi: 12 post + 4 stori', 'paket', 80, 1, 6, 7)], ordersDone: 3, ownerId: 'u_aysel' },
    t_02: { kind: 'campus', subcategoryId: 'product-photo', tagline: 'Gəncədə məhsul fotosu və Reels — bir günə', offers: [off('o1', 'Məhsul fotosu (10 məhsul, ağ fon)', 'dəst', 60, 1, 12, 3)], ordersDone: 7, members: [{ name: 'Elnur', role: 'Foto' }, { name: 'Səma', role: 'Montaj' }, { name: 'Rüstəm', role: 'Reels' }, { name: 'Aynurə', role: 'Mətn' }] },
    t_03: { kind: 'campus', subcategoryId: 'presentation-design', tagline: 'Şəkidən təqdimat və tərcümə: universitet və konfranslar üçün', offers: [off('o1', 'Təqdimat (15 slayd, AZ/EN)', 'təqdimat', 30, 1, 25, 3)], ordersDone: 4, members: [{ name: 'Nurlan', role: 'Dizayn' }, { name: 'Fəridə', role: 'Tərcümə' }, { name: 'Kənan', role: 'Redaktə' }] },
    t_04: { kind: 'campus', subcategoryId: 'transcription', tagline: 'Lənkəran: Excel və transkripsiya, həcmli işlər üçün', offers: [off('o1', 'Transkripsiya (60 dəqiqəlik səs)', 'saat', 15, 2, 80, 2), off('o2', 'Məlumat daxiletmə (1000 sətir)', 'paket', 25, 1, 30, 3)], ordersDone: 5, members: [{ name: 'Orxan', role: 'Excel' }, { name: 'Ləman', role: 'Transkripsiya' }, { name: 'Vüsal', role: 'Yoxlama' }] },
  }
  for (const t of teams) Object.assign(t, campusMeta[t.id] ?? {})
  teams.push(
    { id: 't_05', name: 'Şəki Toxuculuq Kollektivi', city: 'Şəki', memberIds: [], size: 6, split: {}, skills: ['Toxuculuq', 'Naxış', 'Hədiyyə qablaşdırması'], firstIncomes: 6, createdAt: daysAgo(40, now), isDemo: true, kind: 'regional', subcategoryId: 'handmade', tagline: 'Əl toxuması şərf, papaq və korporativ hədiyyə dəstləri', members: [{ name: 'Gülnar', role: 'Koordinator' }, { name: 'Səbinə', role: 'Toxuculuq' }, { name: 'Aytən', role: 'Toxuculuq' }, { name: 'Zərifə', role: 'Naxış' }, { name: 'Lalə', role: 'Qablaşdırma' }, { name: 'Nərmin', role: 'Foto və sifariş' }], offers: [off('o1', 'Əl toxuması şərf (korporativ hədiyyə)', 'ədəd', 28, 20, 120, 14), off('o2', 'Hədiyyə qutusu: şərf + kəlağayı naxışlı kart', 'qutu', 45, 10, 60, 14)], ordersDone: 9 },
    { id: 't_06', name: 'Lənkəran Ev Mətbəxi', city: 'Lənkəran', memberIds: [], size: 4, split: {}, skills: ['Ev yeməkləri', 'Lavangi', 'Şirniyyat'], firstIncomes: 4, createdAt: daysAgo(25, now), isDemo: true, kind: 'regional', subcategoryId: 'home-food', tagline: 'Ofis naharları və bayram süfrəsi — ev dadı, gigiyena standartı ilə', members: [{ name: 'Mehriban', role: 'Aşpaz' }, { name: 'Şəfa', role: 'Aşpaz' }, { name: 'Tural', role: 'Çatdırılma' }, { name: 'Könül', role: 'Sifariş və hesab' }], offers: [off('o1', 'Ofis naharı (lavangi, plov və ya dolma + salat)', 'porsiya', 7, 15, 600, 2), off('o2', 'Bayram şirniyyat dəsti (2 kq)', 'dəst', 35, 5, 80, 4)], ordersDone: 14 },
    { id: 't_07', name: 'Gəncə Dil Klubu', city: 'Gəncə', memberIds: [], size: 5, split: {}, skills: ['Rus dili', 'İngilis dili', 'Danışıq'], firstIncomes: 5, createdAt: daysAgo(30, now), isDemo: true, kind: 'professional', subcategoryId: 'language-learning', tagline: 'Şirkətlər üçün qrup halında rus və ingilis dili — onlayn', members: [{ name: 'Rəna', role: 'Rus dili' }, { name: 'Murad', role: 'İngilis dili' }, { name: 'Xədicə', role: 'Rus dili' }, { name: 'Elvin', role: 'Danışıq klubu' }, { name: 'Pərvin', role: 'Koordinator' }], offers: [off('o1', 'Korporativ rus dili kursu (8 dərs, 6 nəfərlik qrup)', 'qrup', 240, 1, 8, 5), off('o2', 'İngilis danışıq klubu (ayda 4 görüş)', 'nəfər', 20, 5, 60, 3)], ordersDone: 6 },
    { id: 't_08', name: 'Quba Xalça Emalatxanası', city: 'Quba', memberIds: [], size: 7, split: {}, skills: ['Xalçaçılıq', 'Naxış', 'Dekor'], firstIncomes: 3, createdAt: daysAgo(18, now), isDemo: true, kind: 'regional', subcategoryId: 'creative', tagline: 'Ofis və otel üçün kiçik xalça panno — sifarişlə, ənənəvi naxışla', members: [{ name: 'Sona', role: 'Usta' }, { name: 'Gülşən', role: 'Usta' }, { name: 'Ülviyyə', role: 'Naxış' }, { name: 'Nigar', role: 'Rəng' }, { name: 'Səadət', role: 'Usta' }, { name: 'Fuad', role: 'Çatdırılma' }, { name: 'Aidə', role: 'Koordinator' }], offers: [off('o1', 'Kiçik xalça panno (30×40 sm, ofis dekoru)', 'ədəd', 120, 2, 15, 30)], ordersDone: 2 },
  )
  db.teams = teams
  db.requests = [
    { id: 'rq_01', teamId: 't_05', clientId: 'u_kamila', offerId: 'o1', qty: 40, deadline: daysFromNow(20, now), note: 'Novruz üçün əməkdaşlara hədiyyə — kafe rənglərində (nar qırmızısı).', status: 'accepted', response: 'Salam! 40 şərf 14 gündə hazır olur. Rəng nümunələrini 2 gün ərzində göndəririk (demo).', createdAt: daysAgo(3, now), respondedAt: daysAgo(2, now) },
  ]

  // Mentor imzası: Nigarın davam edən sifarişi (ilk 3 sifariş dövrü)
  const o3 = db.orders.find((o) => o.id === 'o_03')
  if (o3) o3.mentorReview = { mentorId: 'u_rauf', status: 'pending' }

  // Tərcümələr (Compass Global)
  for (const [fid, tr] of Object.entries(TRANSLATIONS)) {
    const s = db.services.find((x) => x.freelancerId === fid)
    if (s) s.translations = tr
  }

  // Kimlər üçün qiymət + paketə görə düzəliş şərti (çoxlu seçim nümunələri)
  const svc = (fid: string, sub: string) => db.services.find((x) => x.freelancerId === fid && x.subcategoryId === sub)
  const ppt = svc('u_nigar', 'presentation-design')
  if (ppt) {
    ppt.audiences = [
      { id: 'student', price: 12 },
      { id: 'individual', price: 15 },
      { id: 'company', price: 25 },
    ]
    ppt.extraSubcategories = ['canva']
    ppt.packages = ppt.packages.map((p) => ({
      ...p,
      terms:
        p.id === 'basic'
          ? makeTerms('custom', { revisionRounds: 1, windowDays: 5 })
          : p.id === 'standard'
            ? { ...STANDARD_TERMS }
            : makeTerms('custom', { revisionRounds: UNLIMITED_ROUNDS, windowDays: 14, extra: 'Limitsiz düzəliş razılaşdırılmış slayd sayı daxilində keçərlidir.' }),
    }))
    ppt.terms = ppt.packages[0].terms ?? ppt.terms
  }
  const xl = svc('u_elvin', 'excel')
  if (xl) xl.audiences = [{ id: 'student', price: Math.max(5, Math.round(xl.packages[0].price * 0.6)) }, { id: 'smallbiz', price: xl.packages[0].price }, { id: 'company', price: Math.round(xl.packages[0].price * 1.5) }]
  const math = svc('u_farid', 'math')
  if (math) math.audiences = [{ id: 'student', price: math.packages[0].price }, { id: 'individual', price: Math.round(math.packages[0].price * 1.3) }]

  // Müraciətlər (7 gün cavab zəmanəti ilə)
  db.applications = []
  const A = (id: string, vacancyId: string, userId: string, createdDays: number, path: Parameters<typeof app>[5], n: Date, extra?: Partial<VacancyApplication>) =>
    db.applications.push(app(db, id, vacancyId, userId, createdDays, path, n, extra))
  A('a_01', 'v_01', 'u_nigar', 6, [{ status: 'viewed', afterDays: 1 }, { status: 'shortlisted', afterDays: 2 }, { status: 'interview', afterDays: 3, note: 'Onlayn müsahibə: 15 dəqiqə' }], now, { interviewAt: daysFromNow(2, now) })
  A('a_02', 'v_11', 'u_nigar', 3, [{ status: 'viewed', afterDays: 1 }], now)
  A('a_03', 'v_13', 'u_nigar', 12, [{ status: 'viewed', afterDays: 1 }, { status: 'rejected', afterDays: 3, note: REASON_NOTE.portfolio }], now, { rejectReason: 'portfolio' })
  A('a_04', 'v_05', 'u_nigar', 1, [], now)
  A('a_05', 'v_12', 'u_nigar', 9, [{ status: 'expired', afterDays: 7, by: 'system', note: 'İşəgötürən 7 gün ərzində cavab vermədi — müraciət avtomatik bağlandı, işəgötürənin cavab dərəcəsi azaldı.' }], now)
  A('a_06', 'v_01', 'u_gunay', 5, [{ status: 'viewed', afterDays: 1 }, { status: 'shortlisted', afterDays: 2 }], now)
  A('a_07', 'v_01', 'u_aysel', 2, [], now)
  A('a_08', 'v_01', 'u_leyla', 4, [{ status: 'viewed', afterDays: 1 }], now)

  db.notifications.push(
    { id: 'n_v1', userId: 'u_nigar', kind: 'system', title: 'Müsahibə dəvəti: Naringül Kafe — SMM və Canva dizayneri', body: 'Müsahibə 2 gün sonra, onlayn.', link: '/applications', read: false, createdAt: daysAgo(0.2, now) },
    { id: 'n_v2', userId: 'u_nigar', kind: 'system', title: 'Yeni vakansiya sizin profilə yüksək uyğundur', body: 'UI/UX dizayn təcrübəçisi — Mavi Kod Studiyası', link: '/vacancies/v_11', read: false, createdAt: daysAgo(0.5, now) },
    { id: 'n_v3', userId: 'u_kamila', kind: 'system', title: 'Vakansiyanıza 4 müraciət var', body: 'SMM və Canva dizayneri — 7 gün cavab zəmanətini unutmayın.', link: '/vacancies/v_01', read: false, createdAt: daysAgo(0.3, now) },
  )
  return db
}
