/**
 * "Bir cümlədən profil": istifadəçi nə bacardığını bir cümlə ilə yazır və ya deyir —
 * sistem bacarıqları tapır, bazar qiymətinə əsaslanan 3 xidmət, təxmini gəlir,
 * uyğun vakansiyalar və işlər hazırlayır. AI əlçatandırsa real AI, deyilsə qaydalar işləyir.
 */
import { CITIES, cityNames } from '@/config/locations'
import { STANDARD_TERMS } from './terms'
import { SKILLS, detectSkills, skillById, skillName } from './skills'
import { aiJSON } from './ai'
import { matchJob, matchVacancy } from './matching'
import { normalize } from './utils'
import type { DB, User } from '@/types'

export interface SuggestedService {
  skillId: string
  title: string
  categoryId: string
  subcategoryId: string
  priceMin: number
  priceMax: number
  deliveryDays: number
  included: string[]
}

export interface OnboardingResult {
  source: 'ai' | 'rules'
  text: string
  skills: string[]
  city?: string
  student: boolean
  hoursPerWeek?: number
  languages: string[]
  summary: string
  services: SuggestedService[]
  incomeMin: number
  incomeMax: number
  vacancies: { id: string; score: number }[]
  jobs: { id: string; score: number }[]
}

const TITLES: Record<string, string> = {
  excel: 'Excel cədvəlləri, formullar və hesabatlar',
  powerpoint: 'Universitet və biznes üçün təqdimat dizaynı',
  word: 'Word sənədlərinin peşəkar tərtibatı',
  canva: 'Canva ilə Instagram post və stori dizaynı',
  'graphic-design': 'Poster, banner və flayer dizaynı',
  logo: 'Kiçik biznes üçün loqo dizaynı',
  figma: 'Mobil və veb interfeys dizaynı (Figma)',
  smm: 'Instagram səhifəsinin aylıq idarə olunması',
  copywriting: 'Satış və sosial media mətnləri',
  'video-editing': 'Reels və TikTok video montajı',
  photography: 'Məhsul və portret fotoçəkilişi',
  translation: 'İngilis və rus dilindən Azərbaycan dilinə tərcümə',
  english: 'İngilis dili tərcüməsi və redaktəsi',
  russian: 'Rus dili tərcüməsi və redaktəsi',
  tutoring: 'Onlayn fərdi dərslər',
  web: 'Kiçik biznes üçün landing səhifəsi',
  javascript: 'React ilə veb tətbiq hissələri',
  python: 'Python ilə avtomatlaşdırma və botlar',
  'data-entry': 'Məlumat daxiletmə və cədvəllərin səliqəyə salınması',
  'customer-support': 'Onlayn müştəri dəstəyi: çat və e-poçt',
  'data-analysis': 'Power BI və Excel hesabatları',
  accounting: 'Kiçik biznes üçün uçot cədvəlləri',
  transcription: 'Azərbaycan dilində səs yazılarının transkripsiyası',
  'data-labeling': 'AI üçün mətn və şəkil etiketləmə',
  baking: 'Ad günü və bayram tortları sifarişlə',
  handmade: 'Əl işi toxuculuq və hədiyyələr (fərdi və korporativ)',
  'home-cooking': 'Ev yeməkləri: ailə və ofis sifarişləri',
  'english-lessons': 'Onlayn ingilis dili danışıq dərsləri',
  'russian-lessons': 'Onlayn rus dili dərsləri (başlanğıc və danışıq)',
}

const INCLUDED: Record<string, string[]> = {
  excel: ['Formullar və avtomatik hesablamalar', 'Səliqəli formatlama', 'Qısa istifadə təlimatı'],
  powerpoint: ['Fərdi slayd dizaynı', 'İnfoqrafika və diaqramlar', '.pptx + PDF'],
  canva: ['3 post + 3 stori', 'Brend rənglərinə uyğun', 'Redaktə oluna bilən Canva linki'],
  smm: ['Aylıq kontent planı', '12 post dizaynı və mətni', 'Həftəlik hesabat'],
  translation: ['Terminologiyanın yoxlanması', 'Korrektura', 'Word formatında təhvil'],
  transcription: ['Dəqiq mətn (zaman nişanları ilə)', 'Natiqlərin işarələnməsi', '2 dəfə yoxlama'],
  baking: ['Fərdi dizayn', 'Təzə məhsullar', 'Götürmə və ya çatdırılma'],
  'home-cooking': ['Gündəlik təzə hazırlanma', 'Gigiyenik qablaşdırma', 'Götürmə və ya çatdırılma'],
  handmade: ['Fərdi rəng və ölçü', 'Hədiyyə qablaşdırması', 'Toplu sifariş mümkündür'],
  'english-lessons': ['45 dəqiqəlik onlayn dərs', 'Səviyyə testi', 'Ev tapşırığı və rəy'],
  'russian-lessons': ['45 dəqiqəlik onlayn dərs', 'Səviyyə testi', 'Danışıq məşqləri'],
}

const ENTRY_DAYS = 2

/** Bazar qiyməti: həmin alt kateqoriyada aktiv xidmətlərin əsas paket qiymətləri */
export function marketRange(db: DB, subcategoryId: string, fallback: [number, number]): [number, number] {
  const prices = db.services
    .filter((s) => s.status === 'active' && s.subcategoryId === subcategoryId)
    .map((s) => s.packages[0]?.price)
    .filter((p): p is number => typeof p === 'number')
    .sort((a, b) => a - b)
  if (prices.length < 2) return fallback
  const lo = prices[0]
  const hi = prices[Math.min(prices.length - 1, Math.floor(prices.length * 0.75))]
  return [Math.max(5, Math.round(lo * 0.8)), Math.max(lo + 5, Math.round(hi))]
}

function detectCity(text: string): string | undefined {
  const t = normalize(text)
  for (const c of CITIES) if (cityNames(c).some((nm) => t.includes(normalize(nm).slice(0, Math.max(3, nm.length - 1))))) return c.name
  return undefined
}

function detectLanguages(text: string): string[] {
  const t = normalize(text)
  const out = ['Azərbaycan']
  if (/ingilis|english/.test(t)) out.push('İngilis')
  if (/\brus|rusca/.test(t)) out.push('Rus')
  if (/türk|turk/.test(t)) out.push('Türk')
  return out
}

function parseRules(text: string) {
  const t = normalize(text)
  const skills = detectSkills(text).slice(0, 5)
  const hours = t.match(/(\d{1,2})\s*saat/)
  return {
    skills,
    city: detectCity(text),
    student: /tələbə|universitet|oxuyuram|bakalavr|magistr|kursda|fakültə/.test(t),
    hoursPerWeek: hours ? Math.min(60, Number(hours[1])) : undefined,
    languages: detectLanguages(text),
  }
}

function suggestService(db: DB, skillId: string, aiTitle?: string, aiIncluded?: string[]): SuggestedService | undefined {
  const def = skillById(skillId)
  if (!def) return undefined
  const [lo, hi] = marketRange(db, def.subcategoryId, def.price)
  return {
    skillId,
    title: (aiTitle && aiTitle.length >= 10 ? aiTitle : TITLES[skillId] ?? `${def.name} xidməti`).slice(0, 80),
    categoryId: def.categoryId,
    subcategoryId: def.subcategoryId,
    priceMin: lo,
    priceMax: hi,
    deliveryDays: def.entry ? ENTRY_DAYS : 4,
    included: (aiIncluded?.length ? aiIncluded : INCLUDED[skillId] ?? ['Pulsuz ilkin məsləhət', 'Standart şərt: 7 gündə 2 düzəliş', 'Vaxtında təhvil']).slice(0, 4),
  }
}

/** Təxmini aylıq gəlir: ayda 3–6 kiçik sifariş (ehtiyatlı fərziyyə) */
function income(services: SuggestedService[]): [number, number] {
  if (!services.length) return [0, 0]
  const avgLo = services.reduce((a, s) => a + s.priceMin, 0) / services.length
  const avgHi = services.reduce((a, s) => a + s.priceMax, 0) / services.length
  return [Math.round((avgLo * 3) / 10) * 10, Math.round((avgHi * 6) / 10) * 10]
}

/** Uyğunluğu hesablamaq üçün müvəqqəti profil (qeydiyyatsız istifadəçi üçün) */
export function previewUser(base: User | null, r: Pick<OnboardingResult, 'skills' | 'city' | 'student' | 'hoursPerWeek' | 'languages'>): User {
  const skills = r.skills.map(skillName)
  const u: User = base
    ? { ...base, skills: [...new Set([...base.skills, ...skills])] }
    : {
        id: 'preview',
        firstName: 'Siz',
        lastName: '',
        email: '',
        rolePreference: 'freelancer',
        languages: r.languages,
        skills,
        links: {},
        privacy: { publicProfile: true, cvPublic: false, portfolioPublic: true, linksPublic: true, showDistrict: false },
        verification: { email: 'none', phone: 'none', identity: 'none', payment: 'none', links: 'none' },
        experience: [],
        education: [],
        certificates: [],
        workPreferences: { remote: true, local: true, availability: 'part' },
        demoCredits: 0,
        profileViews: 0,
        createdAt: new Date().toISOString(),
      }
  u.city = r.city ?? u.city
  u.languages = [...new Set([...(u.languages ?? []), ...r.languages])]
  if (r.student) u.extras = { ...u.extras, student: { university: u.extras?.student?.university ?? '', verified: 'none', examMode: false, maxHoursPerWeek: r.hoursPerWeek ?? 15 } }
  return u
}

interface AiShape {
  skills?: string[]
  city?: string | null
  student?: boolean
  hoursPerWeek?: number | null
  summary?: string
  services?: { skill?: string; title?: string; included?: string[] }[]
}

function aiPrompt(text: string): string {
  const list = SKILLS.map((s) => `${s.id} (${s.name})`).join(', ')
  return [
    'Sən Azərbaycanda fəaliyyət göstərən Compass onlayn məşğulluq platformasının köməkçisisən.',
    `İstifadəçi öz bacarıqları haqqında belə yazıb: """${text.slice(0, 600)}"""`,
    `Yalnız bu bacarıq ID-lərindən istifadə et: ${list}.`,
    'Yalnız JSON qaytar, başqa heç nə yazma. Format:',
    '{"skills":["id",...] (1-5 ədəd, mətndə olmayan bacarığı uydurma), "city": "şəhər adı" və ya null, "student": true/false, "hoursPerWeek": rəqəm və ya null,',
    ' "summary": "istifadəçiyə ikinci şəxsdə, Azərbaycan dilində 1 ruhlandırıcı cümlə", "services": [{"skill":"id","title":"qısa xidmət adı (Azərbaycan dilində, 40-70 simvol)","included":["3 qısa bənd"]}] (2-3 ədəd)}',
    'Qiymət yazma.',
  ].join('\n')
}

export async function runOnboarding(db: DB, text: string, base: User | null, opts: { allowAI?: boolean } = {}): Promise<OnboardingResult> {
  const rules = parseRules(text)
  let source: OnboardingResult['source'] = 'rules'
  let skills = rules.skills
  let summary = ''
  let aiServices: AiShape['services'] = []
  let student = rules.student
  let city = rules.city
  let hours = rules.hoursPerWeek

  if (opts.allowAI !== false) {
    const ai = await aiJSON<AiShape>(aiPrompt(text))
    const valid = ai?.skills?.filter((s) => Boolean(skillById(s))) ?? []
    if (ai && valid.length) {
      source = 'ai'
      skills = [...new Set([...valid, ...rules.skills])].slice(0, 5)
      summary = typeof ai.summary === 'string' ? ai.summary.slice(0, 220) : ''
      aiServices = Array.isArray(ai.services) ? ai.services : []
      student = typeof ai.student === 'boolean' ? ai.student || rules.student : rules.student
      if (ai.city && CITIES.some((c) => c.name === ai.city)) city = ai.city
      if (typeof ai.hoursPerWeek === 'number' && ai.hoursPerWeek > 0) hours = Math.min(60, Math.round(ai.hoursPerWeek))
    }
  }

  if (!skills.length) skills = ['data-entry', 'customer-support']
  const services: SuggestedService[] = []
  const used = new Set<string>()
  for (const a of aiServices ?? []) {
    if (!a.skill || used.has(a.skill) || !skills.includes(a.skill)) continue
    const s = suggestService(db, a.skill, a.title, a.included)
    if (s) {
      services.push(s)
      used.add(a.skill)
    }
  }
  for (const id of skills) {
    if (services.length >= 3) break
    if (used.has(id)) continue
    const s = suggestService(db, id)
    if (s) {
      services.push(s)
      used.add(id)
    }
  }
  // Eyni bacarığın ikinci təklifi: "rus dili bilirəm" → tərcümə + dərs
  for (const id of skills) {
    if (services.length >= 3) break
    const extra = skillById(id)?.extra
    if (!extra || used.has(extra)) continue
    const s = suggestService(db, extra)
    if (s) {
      services.push(s)
      used.add(extra)
    }
  }

  const [incomeMin, incomeMax] = income(services)
  const partial = { skills, city, student, hoursPerWeek: hours, languages: rules.languages }
  const u = previewUser(base, partial)
  const vacancies = db.vacancies
    .filter((v) => v.status === 'open')
    .map((v) => ({ id: v.id, score: matchVacancy(db, u, v).score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  const jobs = db.jobs
    .filter((j) => j.status === 'open' && j.clientId !== base?.id)
    .map((j) => ({ id: j.id, score: matchJob(db, u, j).score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  if (!summary) {
    const names = skills.slice(0, 3).map(skillName).join(', ')
    summary = `${names} bacarıqların artıq bazarda tələb olunur — ilk sifarişə 3 addım qalıb.`
  }
  return { source, text, ...partial, summary, services, incomeMin, incomeMax, vacancies, jobs }
}

/** Seçilmiş təklifdən real xidmət qaralamasını qurur (createService üçün) */
export function serviceDraftFrom(s: SuggestedService, user: User) {
  const mid = Math.round((s.priceMin + s.priceMax) / 2)
  return {
    title: s.title,
    categoryId: s.categoryId,
    subcategoryId: s.subcategoryId,
    description: `${s.title}. ${s.included.join('. ')}. Sifarişdən əvvəl qısa sorğu ilə ehtiyacınızı dəqiqləşdirirəm, işi vaxtında və səliqəli təhvil verirəm.`,
    included: s.included,
    tags: [skillName(s.skillId)],
    gallery: [`gen:${skillById(s.skillId)?.categoryId === 'local' ? 'cake' : 'slides'}:${Math.abs(s.title.length * 97) % 1000}`],
    packages: [{ id: 'basic' as const, name: 'Əsas', price: Math.max(5, Math.round(s.priceMin)), deliveryDays: s.deliveryDays, features: s.included.slice(0, 2) },
      { id: 'standard' as const, name: 'Standart', price: Math.max(10, mid), deliveryDays: s.deliveryDays + 1, features: s.included }],
    deliveryTypes: [s.categoryId === 'local' ? ('pickup' as const) : ('online' as const)],
    terms: STANDARD_TERMS,
    languages: user.languages.length ? user.languages : ['Azərbaycan'],
    city: user.city,
    district: user.district,
  }
}

