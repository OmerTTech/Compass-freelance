/**
 * Sintetik demo məlumatları. Bütün adlar uydurmadır; real şəxslərə aid deyil.
 * Demo profillər, rəylər və göstəricilər interfeysdə "Demo" kimi işarələnir.
 * Tarixlər "indi"yə nisbətən hesablanır ki, demo həmişə təzə görünsün.
 */
import { extendSeed } from './seed2'
import { extendSmartMatch } from './seedMatch'
import { extendMoreMatch } from './seedMore'
import { RULES } from '@/config/app'
import { artThemeFor, getSubcategory } from '@/config/categories'
import { approxCoords } from '@/config/locations'
import { hashPassword } from '@/lib/sha256'
import { makeTerms, NO_TERMS, STANDARD_TERMS } from '@/lib/terms'
import { daysAgo, daysFromNow, slugify } from '@/lib/utils'
import type {
  AgreementTerms,
  Campaign,
  Conversation,
  DB,
  DeliveryType,
  DemoProfileData,
  Invitation,
  Job,
  Message,
  Notification,
  Order,
  PortfolioItem,
  Proposal,
  Review,
  Service,
  ServicePackage,
  User,
} from '@/types'

export const SEED_VERSION = 7
const DEMO_PW = 'demo1234'

/* ------------------------------------------------------------------ */
/* İstifadəçilər                                                       */
/* ------------------------------------------------------------------ */

interface FreelancerSeed {
  id: string
  first: string
  last: string
  email?: string
  headline: string
  city: string
  district: string
  languages: string[]
  skills: string[]
  bio: string
  createdDays: number
  demo?: Omit<DemoProfileData, 'metrics'> & { metrics: Omit<DemoProfileData['metrics'], 'recommendations'> }
  links?: User['links']
  experience?: User['experience']
  education?: User['education']
  verified?: Partial<User['verification']>
}

const FREELANCERS: FreelancerSeed[] = [
  {
    id: 'u_nigar',
    first: 'Nigar',
    last: 'Əliyeva',
    email: 'freelancer@example.com',
    headline: 'Təqdimat dizayneri · PowerPoint və Canva',
    city: 'Bakı',
    district: 'Yasamal',
    languages: ['Azərbaycan', 'İngilis', 'Rus'],
    skills: ['PowerPoint', 'Canva', 'Təqdimat strukturu', 'İnfoqrafika', 'Google Slides'],
    bio: 'Biznesin idarə edilməsi üzrə magistr tələbəsiyəm. 3 ildir universitet, konfrans və kiçik biznes üçün təqdimatlar hazırlayıram. Mürəkkəb məlumatı sadə və vizual şəkildə çatdırmağı sevirəm. Compass-da ilk müştərilərimi qazanmağa yeni başlamışam.',
    createdDays: 42,
    links: { linkedin: 'https://www.linkedin.com/in/nigar-demo', behance: 'https://www.behance.net/nigar-demo' },
    experience: [
      { id: 'ex1', title: 'Təqdimat dizayneri (frilans)', company: 'Müstəqil', period: '2023 — indi', description: 'Universitet və QHT layihələri üçün 40+ təqdimat.' },
      { id: 'ex2', title: 'Marketinq təcrübəçisi', company: 'Uydurma MMC (demo)', period: '2022 — 2023', description: 'Sosial media vizualları və aylıq hesabat təqdimatları.' },
    ],
    education: [{ id: 'ed1', school: 'Bakı Biznes Universiteti (demo)', degree: 'Biznesin idarə edilməsi, magistr', period: '2024 — 2026' }],
    verified: { email: 'demo', phone: 'demo', links: 'added' },
  },
  {
    id: 'u_rauf',
    first: 'Rauf',
    last: 'Quliyev',
    headline: 'Qrafik dizayner · Loqo və brend identikası',
    city: 'Bakı',
    district: 'Nəsimi',
    languages: ['Azərbaycan', 'İngilis', 'Türk'],
    skills: ['Loqo dizaynı', 'Brendinq', 'Adobe Illustrator', 'Figma', 'Tipoqrafiya'],
    bio: '8 ildir brend identikası üzərində işləyirəm. Kafe, startap və QHT-lər üçün yaddaqalan, sadə loqolar yaradıram. Hər layihədə mənbə faylları və istifadə qaydaları təqdim edirəm.',
    createdDays: 420,
    demo: { completedBaseline: 46, metrics: { onTime: 0.96, budget: 0.98, response: 0.92, repeat: 0.38, proposalAcceptance: 0.34 }, online: true, responseTime: '1 saat' },
    links: { behance: 'https://www.behance.net/rauf-demo', website: 'https://rauf-design.demo' },
    verified: { email: 'demo', phone: 'demo', identity: 'demo', links: 'added' },
  },
  {
    id: 'u_kamran',
    first: 'Kamran',
    last: 'İsmayılov',
    headline: 'Frontend developer · React və WordPress',
    city: 'Gəncə',
    district: 'Kəpəz',
    languages: ['Azərbaycan', 'İngilis'],
    skills: ['React', 'TypeScript', 'WordPress', 'Tailwind CSS', 'SEO əsasları'],
    bio: 'Gəncədən məsafədən işləyən frontend developerəm. Kiçik bizneslər üçün sürətli, mobil uyğun saytlar hazırlayıram. Kodu səliqəli və sənədləşdirilmiş təhvil verirəm.',
    createdDays: 260,
    demo: { completedBaseline: 18, metrics: { onTime: 0.93, budget: 0.95, response: 0.88, repeat: 0.3, proposalAcceptance: 0.28 }, online: false, responseTime: '3 saat' },
    links: { github: 'https://github.com/kamran-demo', website: 'https://kamran.demo' },
    verified: { email: 'demo', links: 'added' },
  },
  {
    id: 'u_elvin',
    first: 'Elvin',
    last: 'Hüseynov',
    headline: 'Excel və PowerPoint mütəxəssisi',
    city: 'Sumqayıt',
    district: 'Mərkəz',
    languages: ['Azərbaycan', 'Rus'],
    skills: ['Excel', 'Pivot cədvəllər', 'Məlumat daxiletmə', 'PowerPoint', 'Google Sheets'],
    bio: 'Mühasibat təcrübəm var. Excel cədvəllərini səliqəyə salır, formullar və avtomatik hesabatlar qururam. Sadə işlər üçün də müraciət edə bilərsiniz — kiçik tapşırıq yoxdur.',
    createdDays: 150,
    demo: { completedBaseline: 9, metrics: { onTime: 0.95, budget: 0.97, response: 0.9, repeat: 0.22, proposalAcceptance: 0.31 }, online: true, responseTime: '2 saat' },
    verified: { email: 'demo', phone: 'demo' },
  },
  {
    id: 'u_sabina',
    first: 'Səbinə',
    last: 'Rzayeva',
    headline: 'Tərcüməçi · AZ / EN / RU / TR',
    city: 'Bakı',
    district: 'Nərimanov',
    languages: ['Azərbaycan', 'İngilis', 'Rus', 'Türk'],
    skills: ['Yazılı tərcümə', 'Korrektura', 'Lokalizasiya', 'Rəsmi sənədlər', 'Akademik mətnlər'],
    bio: 'Filologiya təhsilliyəm, 6 ildir tərcümə ilə məşğulam. Mətnin mənasını və tonunu qoruyuram, terminologiyaya xüsusi diqqət yetirirəm.',
    createdDays: 380,
    demo: { completedBaseline: 31, metrics: { onTime: 0.97, budget: 0.99, response: 0.95, repeat: 0.41, proposalAcceptance: 0.4 }, online: true, responseTime: '30 dəq' },
    links: { linkedin: 'https://www.linkedin.com/in/sabina-demo' },
    verified: { email: 'demo', phone: 'demo', identity: 'demo', links: 'added' },
  },
  {
    id: 'u_gunay',
    first: 'Günay',
    last: 'Məmmədli',
    headline: 'Ev tortları və şirniyyat',
    city: 'Bakı',
    district: 'Yasamal',
    languages: ['Azərbaycan', 'Rus'],
    skills: ['Ad günü tortları', 'Kapkeyk', 'Milli şirniyyatlar', 'Krem dekor'],
    bio: 'Evdən işləyən qənnadıçıyam. Hər tortu sifarişlə, təbii inqrediyentlərlə hazırlayıram. Yasamaldan götürmək mümkündür, yaxın rayonlara özüm çatdırıram.',
    createdDays: 200,
    demo: { completedBaseline: 14, metrics: { onTime: 0.98, budget: 0.96, response: 0.86, repeat: 0.52, proposalAcceptance: 0.45 }, online: false, responseTime: '4 saat' },
    links: { instagram: 'https://instagram.com/gunay-cakes-demo' },
    verified: { email: 'demo', phone: 'demo' },
  },
  {
    id: 'u_orxan',
    first: 'Orxan',
    last: 'Babayev',
    headline: 'Video montaj · Reels və reklam çarxları',
    city: 'Bakı',
    district: 'Xətai',
    languages: ['Azərbaycan', 'İngilis'],
    skills: ['Premiere Pro', 'CapCut', 'After Effects', 'Subtitr', 'Rəng korreksiyası'],
    bio: 'Bizneslər üçün qısa, dinamik videolar montaj edirəm. Trendləri izləyirəm, amma brendin səsini qoruyuram.',
    createdDays: 300,
    demo: { completedBaseline: 22, metrics: { onTime: 0.9, budget: 0.94, response: 0.84, repeat: 0.27, proposalAcceptance: 0.26 }, online: true, responseTime: '2 saat' },
    verified: { email: 'demo' },
  },
  {
    id: 'u_aysel',
    first: 'Aysel',
    last: 'Kərimova',
    headline: 'SMM və Canva dizayn · Qəbələdən məsafədən',
    city: 'Qəbələ',
    district: 'Mərkəz',
    languages: ['Azərbaycan', 'İngilis'],
    skills: ['Canva', 'Instagram', 'Kontent planı', 'Kopiraytinq', 'Story dizaynı'],
    bio: 'Qəbələdə yaşayıram və məsafədən işləyirəm. Turizm və kiçik bizneslər üçün sosial media kontenti hazırlayıram. Platformaya yeni qoşulmuşam — hər layihəyə maksimum diqqət ayırıram.',
    createdDays: 35,
    demo: { completedBaseline: 4, metrics: { onTime: 0.92, budget: 1, response: 0.95, repeat: 0.25, proposalAcceptance: 0.2 }, online: true, responseTime: '1 saat' },
    verified: { email: 'demo' },
  },
  {
    id: 'u_tural',
    first: 'Tural',
    last: 'Nəsirov',
    headline: 'Fotoqraf · məhsul və tədbir çəkilişləri',
    city: 'Bakı',
    district: 'Səbail',
    languages: ['Azərbaycan', 'İngilis', 'Rus'],
    skills: ['Məhsul fotoqrafiyası', 'Lightroom', 'Studiya işığı', 'Tədbir çəkilişi', 'Retuş'],
    bio: 'Kiçik studiyam var. Onlayn mağazalar üçün ağ fon və lifestyle məhsul fotoları, eləcə də tədbir çəkilişləri edirəm.',
    createdDays: 330,
    demo: { completedBaseline: 27, metrics: { onTime: 0.94, budget: 0.95, response: 0.89, repeat: 0.44, proposalAcceptance: 0.33 }, online: false, responseTime: '3 saat' },
    links: { website: 'https://tural-photo.demo' },
    verified: { email: 'demo', phone: 'demo', identity: 'demo' },
  },
  {
    id: 'u_leyla',
    first: 'Leyla',
    last: 'Abbasova',
    headline: 'Data analitik · Power BI, SQL, Python',
    city: 'Bakı',
    district: 'Nizami',
    languages: ['Azərbaycan', 'İngilis'],
    skills: ['Power BI', 'SQL', 'Python', 'Excel', 'Vizuallaşdırma'],
    bio: 'Məlumatı qərar verməyə kömək edən aydın hesabatlara çevirirəm. Satış, sorğu və əməliyyat məlumatları ilə işləyirəm.',
    createdDays: 190,
    demo: { completedBaseline: 12, metrics: { onTime: 0.96, budget: 0.97, response: 0.91, repeat: 0.33, proposalAcceptance: 0.3 }, online: true, responseTime: '1 saat' },
    links: { github: 'https://github.com/leyla-demo', linkedin: 'https://www.linkedin.com/in/leyla-demo' },
    verified: { email: 'demo', links: 'added' },
  },
  {
    id: 'u_farid',
    first: 'Fərid',
    last: 'Cəfərov',
    headline: 'Riyaziyyat və proqramlaşdırma müəllimi',
    city: 'Qax',
    district: 'Mərkəz',
    languages: ['Azərbaycan', 'Rus'],
    skills: ['Riyaziyyat', 'Python', 'Abituriyent hazırlığı', 'Məntiq məsələləri'],
    bio: 'Qaxda məktəb müəllimiyəm. Onlayn dərslərlə regionlardan və Bakıdan şagirdlərə kömək etmək istəyirəm. Platformada yeniyəm — hələ rəyim yoxdur, amma ilk dərs üçün sınaq görüşü təklif edirəm.',
    createdDays: 6,
    verified: { email: 'demo' },
  },
  {
    id: 'u_mehriban',
    first: 'Mehriban',
    last: 'Səfərova',
    headline: 'Əl işləri · hədiyyə qutuları və ətirli şamlar',
    city: 'Şəki',
    district: 'Mərkəz',
    languages: ['Azərbaycan'],
    skills: ['Hədiyyə qutuları', 'Soya mumu şamlar', 'Qablaşdırma', 'Milli motivlər'],
    bio: 'Şəkidə ev emalatxanamda əl işləri hazırlayıram. Bayramlar və korporativ hədiyyələr üçün fərdi qutular yığıram, Şəki daxilində çatdırır, digər şəhərlərə göndərişi razılaşdırıram.',
    createdDays: 90,
    demo: { completedBaseline: 6, metrics: { onTime: 0.97, budget: 1, response: 0.8, repeat: 0.5, proposalAcceptance: 0.38 }, online: false, responseTime: '5 saat' },
    verified: { email: 'demo', phone: 'demo' },
  },
]

interface ClientSeed {
  id: string
  first: string
  last: string
  email?: string
  headline: string
  city: string
  district: string
}

const CLIENTS: ClientSeed[] = [
  { id: 'u_kamila', first: 'Kamilə', last: 'Nəbiyeva', email: 'client@example.com', headline: 'Kafe sahibi və MBA tələbəsi', city: 'Bakı', district: 'Nərimanov' },
  { id: 'u_narmin', first: 'Nərmin', last: 'Hacıyeva', headline: 'QHT koordinatoru', city: 'Bakı', district: 'Nəsimi' },
  { id: 'u_rashad', first: 'Rəşad', last: 'Əlizadə', headline: 'Startap təsisçisi', city: 'Bakı', district: 'Səbail' },
  { id: 'u_bilal', first: 'Bilal', last: 'Kərimli', headline: 'Onlayn mağaza sahibi', city: 'Sumqayıt', district: 'Mərkəz' },
  { id: 'u_zaur', first: 'Zaur', last: 'Mustafayev', headline: 'Tədbir təşkilatçısı', city: 'Bakı', district: 'Yasamal' },
]

function jitter(id: string, coords?: { lat: number; lng: number }) {
  if (!coords) return undefined
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const dx = ((h % 1000) / 1000 - 0.5) * 0.018
  const dy = (((h >> 10) % 1000) / 1000 - 0.5) * 0.018
  return { lat: Math.round((coords.lat + dy) * 1000) / 1000, lng: Math.round((coords.lng + dx) * 1000) / 1000 }
}

function baseUser(p: { id: string; first: string; last: string; email?: string; headline: string; city: string; district: string; createdDays: number }): User {
  const salt = `s_${p.id}`
  return {
    id: p.id,
    firstName: p.first,
    lastName: p.last,
    email: p.email ?? `${slugify(p.first)}.${slugify(p.last)}@demo.compass`,
    passwordHash: p.email ? hashPassword(DEMO_PW, salt) : undefined,
    salt: p.email ? salt : undefined,
    rolePreference: 'client',
    headline: p.headline,
    city: p.city,
    district: p.district,
    coords: jitter(p.id, approxCoords(p.city, p.district)),
    locationConsent: true,
    languages: ['Azərbaycan'],
    skills: [],
    links: {},
    privacy: { publicProfile: true, cvPublic: false, portfolioPublic: true, linksPublic: true, showDistrict: true },
    verification: { email: 'none', phone: 'none', identity: 'none', payment: 'none', links: 'none' },
    experience: [],
    education: [],
    certificates: [],
    workPreferences: { remote: true, local: true, availability: 'part' },
    demoCredits: RULES.promotion.initialDemoCredits,
    profileViews: 0,
    createdAt: daysAgo(p.createdDays),
    isDemoProfile: !p.email,
  }
}

/* ------------------------------------------------------------------ */
/* Xidmətlər                                                           */
/* ------------------------------------------------------------------ */

type Pk = [number, number, string[]] // qiymət, gün, xüsusiyyətlər

interface ServiceSeed {
  fid: string
  title: string
  sub: string
  desc: string
  included: string[]
  tags: string[]
  basic: Pk
  standard?: Pk
  premium?: Pk
  delivery?: DeliveryType[]
  langs?: string[]
  createdDays: number
  views: number
  requirements?: string
  terms?: AgreementTerms
}

const SERVICES: ServiceSeed[] = [
  // Nigar — təqdimat
  {
    fid: 'u_nigar', sub: 'presentation-design', createdDays: 30, views: 214,
    title: 'Universitet və konfrans üçün peşəkar PowerPoint təqdimatı',
    desc: 'Mövzunuzu aydın struktura salır, hər slaydı oxunaqlı və vizual edirəm. Akademik müdafiə, kurs işi təqdimatı, konfrans çıxışı və layihə təqdimatları üçün uyğundur. Məzmunun müəllifi siz qalırsınız — mən struktur, dizayn və vizuallaşdırmaya kömək edirəm.',
    included: ['Fərdi slayd dizaynı', 'İnfoqrafika və diaqramlar', 'Redaktə oluna bilən .pptx fayl', 'PDF versiya', 'Çıxış üçün qısa qeydlər (Standart və Premium)'],
    tags: ['powerpoint', 'təqdimat', 'universitet', 'konfrans', 'slayd'],
    basic: [15, 3, ['10 slayda qədər', 'Hazır şablon əsasında']],
    standard: [25, 2, ['15 slayda qədər', 'Fərdi dizayn', 'İnfoqrafika']],
    premium: [45, 2, ['25 slayda qədər', 'Fərdi dizayn + animasiya', 'Çıxış qeydləri']],
    requirements: 'Mövzu, mətn və ya əsas fikirlər, varsa universitetin şablonu və son tarix.',
  },
  {
    fid: 'u_nigar', sub: 'presentation-consulting', createdDays: 20, views: 96,
    title: 'Startap və biznes təklifi üçün pitch deck dizaynı',
    desc: 'İnvestor və ya tərəfdaş görüşü üçün 10–15 slaydlıq aydın hekayəli pitch deck. Problem, həll, bazar, biznes modeli və komanda bölmələrini vizual olaraq güclü edirəm.',
    included: ['Hekayə strukturu', 'Bazar və maliyyə qrafikləri', 'Redaktə oluna bilən fayl'],
    tags: ['pitch deck', 'startap', 'biznes təklifi', 'investor'],
    basic: [40, 4, ['10 slayd', 'Struktur məsləhəti']],
    standard: [70, 3, ['15 slayd', 'Qrafiklər', 'İkona dəsti']],
    premium: [120, 3, ['20 slayd', 'İkidilli versiya', 'Prova üçün qısa zəng']],
  },
  {
    fid: 'u_nigar', sub: 'canva', createdDays: 12, views: 58,
    title: 'Canva ilə infoqrafika və illik hesabat dizaynı',
    desc: 'QHT, məktəb və kiçik şirkətlər üçün hesabat və infoqrafikalar. Rəqəmləri başa düşülən vizuallara çevirirəm.',
    included: ['Canva redaktə linki', 'PNG və PDF', 'Brend rənglərinə uyğunlaşdırma'],
    tags: ['canva', 'infoqrafika', 'hesabat'],
    basic: [12, 2, ['1 səhifəlik infoqrafika']],
    standard: [20, 3, ['3 səhifə', 'Qrafiklər']],
    premium: [35, 4, ['6 səhifə', 'Çap üçün versiya']],
  },
  // Rauf — dizayn
  {
    fid: 'u_rauf', sub: 'logo', createdDays: 300, views: 1240,
    terms: makeTerms('custom', { revisionRounds: 3, windowDays: 10, extra: 'Konsept seçildikdən sonra düzəlişlər yalnız seçilmiş konsept üzərində aparılır.' }),
    title: 'Minimalist loqo və brend identikası',
    desc: 'Brendiniz üçün sadə, yaddaqalan və hər ölçüdə işləyən loqo. Araşdırma, eskiz, vektor işlənmə və istifadə qaydaları daxildir.',
    included: ['Bazar və rəqib araşdırması', 'Vektor mənbə faylları (AI, SVG, PDF)', 'Rəng və şrift seçimi', 'Sosial media versiyaları'],
    tags: ['loqo', 'brend', 'brendinq', 'identika', 'minimalist'],
    basic: [60, 5, ['1 konsept', 'PNG + SVG']],
    standard: [120, 5, ['2 konsept', 'Mənbə fayllar', 'Mini brend qaydaları']],
    premium: [220, 7, ['3 konsept', 'Tam brend kitabçası', 'Vizit kart dizaynı']],
  },
  {
    fid: 'u_rauf', sub: 'social-design', createdDays: 210, views: 430,
    title: 'Sosial media üçün brend şablonları dəsti',
    desc: 'Brendinizin üslubunda post və story şablonları — komandanız sonra özü də redaktə edə bilər.',
    included: ['Figma və ya Canva şablonları', 'Post + story ölçüləri', 'Qısa istifadə təlimatı'],
    tags: ['instagram', 'şablon', 'post', 'story'],
    basic: [35, 3, ['5 şablon']],
    standard: [60, 4, ['10 şablon', 'Story versiyaları']],
    premium: [100, 5, ['20 şablon', 'Reels örtükləri']],
  },
  {
    fid: 'u_rauf', sub: 'poster', createdDays: 120, views: 240,
    title: 'Tədbir posteri və afişa dizaynı',
    desc: 'Konsert, sərgi, konfrans və kampaniyalar üçün diqqət çəkən posterlər. Çapa hazır fayl təhvil verirəm.',
    included: ['Çapa hazır PDF (CMYK)', 'Sosial media versiyası'],
    tags: ['poster', 'afişa', 'çap', 'tədbir'],
    basic: [20, 2, ['1 ölçü']],
    standard: [35, 2, ['3 ölçü']],
    premium: [60, 3, ['5 ölçü', 'Animasiyalı versiya']],
  },
  // Kamran — texnologiya
  {
    fid: 'u_kamran', sub: 'frontend', createdDays: 200, views: 510,
    title: 'React ilə müasir və sürətli landing page',
    desc: 'Məhsul və ya kampaniyanız üçün mobil uyğun, sürətli yüklənən landing page. Figma dizaynından və ya sıfırdan hazırlayıram.',
    included: ['Responsiv dizayn', 'Əsas SEO tənzimləmələri', 'Əlaqə forması', 'Mənbə kodu (GitHub)'],
    tags: ['react', 'landing page', 'frontend', 'veb sayt'],
    basic: [150, 6, ['1 səhifə', 'Hazır dizayn əsasında']],
    standard: [280, 8, ['1 səhifə + 3 bölmə', 'Animasiyalar']],
    premium: [450, 12, ['Çoxdilli', 'CMS inteqrasiyası']],
  },
  {
    fid: 'u_kamran', sub: 'wordpress', createdDays: 140, views: 330,
    title: 'WordPress saytında düzəlişlər və sürət optimizasiyası',
    desc: 'Qırılmış bölmələri düzəldir, sürəti artırır, plaginləri yeniləyirəm. Kiçik tapşırıqlar da qəbul olunur.',
    included: ['Xəta düzəlişi', 'Sürət yoxlaması', 'Ehtiyat nüsxə'],
    tags: ['wordpress', 'düzəliş', 'sürət', 'plagin'],
    basic: [30, 2, ['3 kiçik düzəliş']],
    standard: [60, 3, ['Sürət optimizasiyası']],
    premium: [110, 5, ['Tam texniki audit']],
  },
  {
    fid: 'u_kamran', sub: 'website', createdDays: 90, views: 270,
    title: 'Kiçik biznes üçün vizit kart sayt',
    desc: 'Kafe, salon, emalatxana və xidmət biznesləri üçün 3–5 səhifəlik sayt: xidmətlər, qalereya, əlaqə və xəritə linki.',
    included: ['Domen qoşulmasına kömək', 'Mobil uyğunluq', 'Əlaqə forması'],
    tags: ['sayt', 'vizit kart', 'kiçik biznes'],
    basic: [120, 7, ['3 səhifə']],
    standard: [220, 9, ['5 səhifə', 'Qalereya']],
    premium: [350, 12, ['İkidilli', 'Bloq bölməsi']],
  },
  // Elvin — ofis
  {
    fid: 'u_elvin', sub: 'excel', createdDays: 130, views: 380,
    title: 'Excel cədvəllərinin formatlaşdırılması və formullar',
    desc: 'Qarışıq cədvəlləri səliqəyə salır, formullar, şərti formatlaşdırma və avtomatik hesablamalar qururam.',
    included: ['Formullar və yoxlamalar', 'Şərti formatlaşdırma', 'Qısa video izah'],
    tags: ['excel', 'formul', 'cədvəl', 'pivot', 'hesabat'],
    basic: [10, 2, ['1 vərəq']],
    standard: [20, 2, ['3 vərəq', 'Pivot cədvəl']],
    premium: [40, 4, ['Avtomatik hesabat', 'Qrafiklər']],
  },
  {
    fid: 'u_elvin', sub: 'data-entry', createdDays: 100, views: 205,
    title: 'Məlumat daxiletmə və təmizləmə (PDF/kağız → Excel)',
    desc: 'Qaimə, siyahı və anket məlumatlarını diqqətlə Excel-ə köçürür, təkrarları və səhvləri təmizləyirəm.',
    included: ['İkiqat yoxlama', 'Təkrarların silinməsi', 'Səliqəli format'],
    tags: ['məlumat daxiletmə', 'data entry', 'excel', 'pdf'],
    basic: [8, 2, ['200 sətrə qədər']],
    standard: [18, 3, ['1000 sətrə qədər']],
    premium: [35, 5, ['3000 sətrə qədər']],
  },
  {
    fid: 'u_elvin', sub: 'powerpoint', createdDays: 60, views: 150,
    title: 'Hazır PowerPoint təqdimatının səliqəyə salınması',
    desc: 'Mətnləri, şriftləri və düzülüşü vahid üsluba salıram. Tez və sərfəli seçim.',
    included: ['Vahid şrift və rənglər', 'Düzülüş korreksiyası'],
    tags: ['powerpoint', 'təqdimat', 'formatlaşdırma'],
    basic: [10, 1, ['15 slayda qədər']],
    standard: [18, 2, ['30 slayda qədər']],
  },
  // Səbinə — tərcümə
  {
    fid: 'u_sabina', sub: 'translation', createdDays: 360, views: 890,
    title: 'Azərbaycan ↔ İngilis peşəkar tərcümə',
    desc: 'Rəsmi sənəd, sayt kontenti, akademik və marketinq mətnlərinin dəqiq və təbii tərcüməsi. Qiymət 1000 söz üçündür.',
    included: ['Terminologiya yoxlaması', 'Korrektura', 'Orijinal formatın saxlanması'],
    tags: ['tərcümə', 'ingilis', 'azərbaycan', 'sənəd'],
    basic: [15, 2, ['1000 söz']],
    standard: [35, 3, ['2500 söz']],
    premium: [70, 5, ['5000 söz', 'Redaktor yoxlaması']],
    langs: ['Azərbaycan', 'İngilis'],
  },
  {
    fid: 'u_sabina', sub: 'proofreading', createdDays: 240, views: 260,
    title: 'Rus dilindən tərcümə və korrektura',
    desc: 'Rus dilindən Azərbaycan dilinə tərcümə və mövcud tərcümələrin redaktəsi.',
    included: ['Qrammatika və üslub', 'Dəyişikliklərin izlənməsi'],
    tags: ['rus', 'tərcümə', 'korrektura', 'redaktə'],
    basic: [12, 2, ['1000 söz']],
    standard: [28, 3, ['2500 söz']],
    langs: ['Rus', 'Azərbaycan'],
  },
  {
    fid: 'u_sabina', sub: 'localization', createdDays: 80, views: 140,
    title: 'Restoran menyusu və sayt lokalizasiyası',
    desc: 'Menyu, kataloq və saytları turistlər üçün ingilis və rus dillərinə uyğunlaşdırıram.',
    included: ['Mədəni uyğunlaşdırma', 'Menyu terminləri lüğəti'],
    tags: ['menyu', 'lokalizasiya', 'turizm'],
    basic: [25, 3, ['1 dil']],
    standard: [50, 4, ['2 dil']],
    premium: [90, 6, ['3 dil', 'Dizayna yerləşdirmə']],
  },
  // Günay — tortlar (yerli)
  {
    fid: 'u_gunay', sub: 'cakes', createdDays: 180, views: 760, delivery: ['pickup', 'localdelivery'],
    title: 'Ad günü üçün sifarişli ev tortu',
    desc: 'Təbii kərə yağı və təzə meyvələrlə hazırlanmış tortlar. Dizaynı birlikdə seçirik. Yasamaldan götürmə və ya yaxın rayonlara çatdırılma.',
    included: ['Fərdi dizayn', 'Yazı və rəqəm', 'Qutu'],
    tags: ['tort', 'ad günü', 'şirniyyat', 'ev tortu', 'pasta'],
    basic: [45, 2, ['8 nəfərlik']],
    standard: [70, 2, ['14 nəfərlik', 'Meyvəli dekor']],
    premium: [110, 3, ['24 nəfərlik', '2 mərtəbə']],
    requirements: 'Tarix, nəfər sayı, dizayn istəyi və allergiya qeydləri.',
  },
  {
    fid: 'u_gunay', sub: 'cakes', createdDays: 110, views: 320, delivery: ['pickup', 'localdelivery'],
    title: 'Kapkeyk və mini desert dəstləri',
    desc: 'Tədbir, ofis və uşaq ad günləri üçün kapkeyk və mini desertlər. Rəngləri tədbirin mövzusuna uyğunlaşdırıram.',
    included: ['Mövzuya uyğun dekor', 'Bir dəfəlik qablaşdırma'],
    tags: ['kapkeyk', 'desert', 'şirniyyat'],
    basic: [25, 1, ['12 ədəd']],
    standard: [40, 2, ['24 ədəd']],
    premium: [65, 2, ['40 ədəd', 'Fərdi toppers']],
  },
  {
    fid: 'u_gunay', sub: 'cakes', createdDays: 45, views: 210, delivery: ['pickup', 'localdelivery'],
    title: 'Bayram üçün milli şirniyyat qutusu (şəkərbura, paxlava)',
    desc: 'Novruz və bayramlar üçün ənənəvi reseptlə şəkərbura, paxlava və qoğal qutuları.',
    included: ['Hədiyyəlik qutu', 'Tərkib kartı'],
    tags: ['paxlava', 'şəkərbura', 'novruz', 'milli şirniyyat'],
    basic: [30, 2, ['1 kq']],
    standard: [50, 3, ['2 kq', 'Qarışıq çeşid']],
    premium: [80, 3, ['3,5 kq', 'Xonça tərtibatı']],
  },
  // Orxan — video
  {
    fid: 'u_orxan', sub: 'reels', createdDays: 230, views: 640,
    title: 'Instagram Reels montajı (subtitr və musiqi ilə)',
    desc: 'Çəkdiyiniz görüntülərdən dinamik Reels. Subtitr, keçidlər və lisenziyalı musiqi seçimi daxildir.',
    included: ['Subtitr', 'Rəng korreksiyası', 'Lisenziyalı musiqi seçimi'],
    tags: ['reels', 'video', 'montaj', 'tiktok', 'instagram'],
    basic: [15, 2, ['1 video, 30 san']],
    standard: [30, 2, ['3 video']],
    premium: [55, 3, ['6 video', 'Örtük dizaynı']],
  },
  {
    fid: 'u_orxan', sub: 'video-editing', createdDays: 150, views: 280,
    title: 'Reklam çarxı və məhsul videosu montajı',
    desc: 'Məhsulunuzu qısa və aydın göstərən reklam çarxları. Ssenari strukturu ilə kömək edirəm.',
    included: ['Ssenari strukturu', 'Motion yazılar', '3 formatda ixrac'],
    tags: ['reklam', 'video', 'montaj', 'məhsul'],
    basic: [60, 4, ['30 san']],
    standard: [120, 5, ['60 san', 'Motion qrafika']],
    premium: [200, 7, ['90 san', 'Səs effektləri']],
  },
  {
    fid: 'u_orxan', sub: 'video-editing', createdDays: 70, views: 120,
    title: 'Tədbir və konfrans videosunun montajı',
    desc: 'Konfrans, toy və korporativ tədbirlərin xülasə videosu.',
    included: ['Xülasə video', 'Tam versiya'],
    tags: ['tədbir', 'konfrans', 'video'],
    basic: [50, 5, ['3 dəq xülasə']],
    standard: [90, 6, ['5 dəq + qısa versiya']],
  },
  // Aysel — SMM
  {
    fid: 'u_aysel', sub: 'smm', createdDays: 30, views: 88,
    title: 'Kiçik biznes üçün aylıq Instagram idarəetməsi',
    desc: 'Kontent planı, post və story dizaynı, mətnlər və aylıq qısa hesabat. Turizm və yerli bizneslər üçün xüsusi təcrübə.',
    included: ['Aylıq kontent planı', 'Post və story dizaynı', 'Mətnlər', 'Aylıq hesabat'],
    tags: ['smm', 'instagram', 'kontent', 'sosial media'],
    basic: [80, 30, ['8 post']],
    standard: [150, 30, ['12 post + 12 story']],
    premium: [250, 30, ['20 post + 20 story', 'Reels ideyaları']],
  },
  {
    fid: 'u_aysel', sub: 'canva', createdDays: 25, views: 64,
    title: 'Canva ilə post və story dizaynı',
    desc: 'Brendinizə uyğun, redaktə edə biləcəyiniz Canva dizaynları. Yeni başlayan biznes üçün sərfəli.',
    included: ['Canva redaktə linki', 'PNG ixrac'],
    tags: ['canva', 'post', 'story', 'dizayn'],
    basic: [10, 2, ['3 dizayn']],
    standard: [25, 3, ['8 dizayn']],
    premium: [45, 4, ['15 dizayn']],
  },
  // Tural — foto (yerli)
  {
    fid: 'u_tural', sub: 'product-photo', createdDays: 250, views: 590, delivery: ['inperson', 'pickup'],
    title: 'Onlayn mağaza üçün məhsul fotoqrafiyası',
    desc: 'Ağ fon (marketplace standartı) və lifestyle məhsul fotoları. Məhsulları studiyaya gətirə və ya məkanınızda çəkiliş edə bilərik.',
    included: ['Studiya işığı', 'Ağ fon', 'Əsas retuş', 'Veb üçün optimizasiya'],
    tags: ['məhsul fotosu', 'fotoqrafiya', 'onlayn mağaza', 'katalog'],
    basic: [50, 3, ['10 foto']],
    standard: [90, 3, ['25 foto', 'Lifestyle səhnə']],
    premium: [160, 4, ['50 foto', '360° görünüş']],
  },
  {
    fid: 'u_tural', sub: 'local-photo', createdDays: 160, views: 300, delivery: ['inperson'],
    title: 'Ad günü və tədbir çəkilişi',
    desc: 'Ailə, ad günü və korporativ tədbir çəkilişləri. Fotolar 3 gün ərzində onlayn qalereya ilə təhvil verilir.',
    included: ['Onlayn qalereya', 'Rəng korreksiyası'],
    tags: ['tədbir', 'ad günü', 'fotosessiya', 'ailə'],
    basic: [80, 3, ['2 saat']],
    standard: [140, 3, ['4 saat']],
    premium: [220, 4, ['6 saat', 'Çap albomu']],
  },
  {
    fid: 'u_tural', sub: 'retouch', createdDays: 75, views: 150,
    title: 'Foto retuş və rəng korreksiyası',
    desc: 'Portret və məhsul fotolarının peşəkar retuşu, fon təmizlənməsi.',
    included: ['Fon təmizləmə', 'Rəng balansı'],
    tags: ['retuş', 'photoshop', 'foto'],
    basic: [8, 1, ['5 foto']],
    standard: [20, 2, ['15 foto']],
    premium: [40, 3, ['40 foto']],
  },
  // Leyla — data
  {
    fid: 'u_leyla', sub: 'powerbi', createdDays: 170, views: 420,
    title: 'Power BI ilə interaktiv satış dashboard-u',
    desc: 'Satış, anbar və ya maliyyə məlumatlarınızı interaktiv dashboard-a çevirirəm. Avtomatik yenilənmə qurula bilər.',
    included: ['Məlumat modeli', 'İnteraktiv vizuallar', 'İstifadə təlimatı'],
    tags: ['power bi', 'dashboard', 'satış', 'hesabat', 'analiz'],
    basic: [70, 4, ['1 səhifə']],
    standard: [130, 5, ['3 səhifə', 'Filtrlər']],
    premium: [220, 7, ['5 səhifə', 'Avtomatik yenilənmə']],
  },
  {
    fid: 'u_leyla', sub: 'data-analysis', createdDays: 120, views: 230,
    title: 'Sorğu nəticələrinin analizi və hesabat',
    desc: 'Google Forms və ya Excel sorğu nəticələrini təmizləyir, statistik analiz edir, qrafiklərlə hesabat hazırlayıram.',
    included: ['Təmizləmə', 'Qrafiklər', 'Nəticə və tövsiyələr'],
    tags: ['sorğu', 'statistika', 'analiz', 'hesabat'],
    basic: [40, 3, ['300 cavaba qədər']],
    standard: [80, 4, ['1000 cavaba qədər']],
    premium: [140, 6, ['Kəsişmə analizi', 'Təqdimat']],
  },
  {
    fid: 'u_leyla', sub: 'sql', createdDays: 60, views: 95,
    title: 'SQL sorğuları və verilənlər bazası dəstəyi',
    desc: 'Mürəkkəb SQL sorğuları, optimizasiya və hesabat sorğularının yazılması.',
    included: ['Şərhli SQL kodu', 'Performans məsləhəti'],
    tags: ['sql', 'verilənlər bazası', 'sorğu'],
    basic: [25, 2, ['3 sorğu']],
    standard: [50, 3, ['8 sorğu']],
  },
  // Fərid — təhsil
  {
    fid: 'u_farid', sub: 'math', createdDays: 6, views: 18, delivery: ['online', 'inperson'],
    title: 'Riyaziyyat üzrə fərdi dərs (məktəbli və abituriyent)',
    desc: 'Mövzuları sadə dildə izah edir, məsələ həlli vərdişlərini gücləndirirəm. Onlayn dərslər bütün regionlar üçün, əyani dərslər Qaxda. İlk 20 dəqiqəlik tanışlıq görüşü pulsuzdur.',
    included: ['Fərdi plan', 'Ev tapşırığı və izah', 'Aylıq irəliləyiş qeydi'],
    tags: ['riyaziyyat', 'dərs', 'abituriyent', 'repetitor'],
    basic: [10, 1, ['1 dərs (60 dəq)']],
    standard: [36, 7, ['4 dərs paketi']],
    premium: [64, 14, ['8 dərs paketi']],
  },
  {
    fid: 'u_farid', sub: 'programming-lessons', createdDays: 5, views: 11,
    title: 'Python ilə proqramlaşdırmaya giriş',
    desc: 'Sıfırdan başlayanlar üçün Python dərsləri: dəyişənlər, şərtlər, dövrlər, funksiyalar və kiçik layihələr.',
    included: ['Praktik tapşırıqlar', 'Mini layihə'],
    tags: ['python', 'proqramlaşdırma', 'dərs', 'kodlaşdırma'],
    basic: [12, 1, ['1 dərs']],
    standard: [44, 7, ['4 dərs']],
  },
  // Mehriban — əl işləri (yerli)
  {
    fid: 'u_mehriban', sub: 'handmade', createdDays: 80, views: 260, delivery: ['pickup', 'localdelivery'],
    title: 'Fərdi hədiyyə qutuları (Şəki əl işi)',
    desc: 'Bayram, ad günü və korporativ tədbirlər üçün əl ilə yığılmış hədiyyə qutuları. Şəki daxilində çatdırılma, digər şəhərlərə göndəriş razılaşma ilə.',
    included: ['Fərdi kart', 'Ekoloji qablaşdırma'],
    tags: ['hədiyyə', 'əl işi', 'qutu', 'şəki'],
    basic: [20, 3, ['Kiçik qutu']],
    standard: [35, 4, ['Orta qutu', 'Şam + şirniyyat']],
    premium: [60, 5, ['Böyük qutu', 'Fərdi naxış']],
  },
  {
    fid: 'u_mehriban', sub: 'handmade', createdDays: 40, views: 140, delivery: ['pickup', 'localdelivery'],
    title: 'Təbii soya mumundan ətirli şamlar',
    desc: 'Təbii soya mumu və efir yağları ilə hazırlanmış şamlar. Hədiyyə dəstləri mövcuddur.',
    included: ['Şüşə qab', 'Etiket'],
    tags: ['şam', 'əl işi', 'hədiyyə', 'dekor'],
    basic: [12, 3, ['1 şam']],
    standard: [25, 3, ['3 şam dəsti']],
    premium: [45, 5, ['6 şam', 'Fərdi ətir']],
  },
]

/** Bu alt kateqoriyalarda düzəliş anlayışı uyğun deyil — şərtsiz razılaşma */
const NONE_TERMS_SUBS = new Set(['cakes', 'handmade', 'math', 'programming-lessons', 'local-photo'])

function makePackages(s: ServiceSeed): ServicePackage[] {
  const out: ServicePackage[] = []
  const add = (id: ServicePackage['id'], name: string, p?: Pk) => {
    if (p) out.push({ id, name, price: p[0], deliveryDays: p[1], features: p[2] })
  }
  add('basic', 'Əsas', s.basic)
  add('standard', 'Standart', s.standard)
  add('premium', 'Premium', s.premium)
  return out
}

/* ------------------------------------------------------------------ */
/* Rəylər                                                              */
/* ------------------------------------------------------------------ */

const THEME_COMMENTS: Record<string, string[]> = {
  slides: ['Təqdimatın strukturu çox aydın oldu, slaydlar səliqəli və oxunaqlıdır.', 'Müdafiədən əvvəl son anda müraciət etdim, vaxtında və keyfiyyətli təhvil verdi.'],
  logo: ['Loqo konseptləri çox orijinal idi, mənbə faylları da tam təqdim etdi.', 'Brendimizin ruhunu dəqiq tutdu. Kafemizin bütün materiallarında istifadə edirik.'],
  web: ['Sayt mobil versiyada da qüsursuz işləyir, kod səliqəlidir.', 'Saytımız əvvəlkindən xeyli sürətli açılır, hər addımı izah etdi.'],
  code: ['Problemi tez tapdı və həll etdi, izahları da aydın idi.'],
  sheet: ['Excel faylında formulları qurdu, indi hesabatlar avtomatik hazırlanır.', 'Məlumatları diqqətlə köçürdü, bir dənə də səhv tapmadıq.'],
  data: ['Dashboard çox rahat oldu, rəhbərlik üçün hesabatlar indi bir kliklə hazırdır.', 'Sorğu nəticələrini aydın qrafiklərlə təqdim etdi, tövsiyələr də faydalı idi.'],
  translate: ['Tərcümə dəqiq və təbii alındı, terminologiyaya diqqət edib.', 'Rəsmi sənədlərin formatını tam qorudu, çox razı qaldıq.'],
  document: ['Mətn səliqəli və qrammatik cəhətdən təmiz oldu.'],
  cake: ['Tort həm çox dadlı, həm də şəkildəki kimi gözəl idi. Qonaqlar çox bəyəndi.', 'Kapkeyklər təzə və zövqlü idi, vaxtında çatdırıldı.', 'Şəkərbura nənəmin bişirdiyi kimi idi!'],
  video: ['Reels montajı dinamik alındı, subtitrlər də səliqəli idi.', 'Reklam çarxından sonra səhifəmizə maraq artdı.'],
  social: ['Postların dizaynı brendimizə tam uyğun oldu, şablonları da verdi.', 'Kontent planı çox düşünülmüş idi, izləyici sayımız artdı.'],
  photo: ['Məhsul fotoları çox peşəkar çıxdı, onlayn satışlarımız artdı.', 'Tədbirdə çox təbii kadrlar tutdu, hamı fotolardan razıdır.'],
  gift: ['Hədiyyə qutuları zövqlə hazırlanmışdı, vaxtında çatdırıldı.', 'Şamların ətri çox xoşdur, ikinci dəfə sifariş verdim.'],
  tutor: ['Övladım riyaziyyatı daha yaxşı başa düşməyə başladı.'],
  print: ['Poster çap üçün tam hazır idi, rənglər dəqiq çıxdı.'],
  marketing: ['Kampaniya ideyaları praktik və ölçülə bilən idi.'],
  event: ['Dekor gözlədiyimizdən də gözəl oldu.'],
}

const GENERIC_5 = [
  'Hər şey vaxtında və razılaşdığımız kimi oldu. Ünsiyyət çox rahat idi.',
  'Peşəkar yanaşma, suallarıma tez cavab verdi. Yenə müraciət edəcəyəm.',
  'Nəticə gözləntimdən də yaxşı alındı. Təşəkkürlər!',
  'Kiçik düzəlişləri dərhal etdi, çox razı qaldım.',
  'Tapşırığı düzgün başa düşdü və əlavə faydalı təkliflər verdi.',
  'Qiymət-keyfiyyət nisbəti əladır, hər kəsə tövsiyə edirəm.',
]
const GENERIC_4 = [
  'Təhvil bir gün gecikdi, amma nəticə keyfiyyətli idi.',
  'Yaxşı iş idi, sadəcə ilk variantda bir neçə düzəliş lazım oldu.',
  'Ümumilikdə razıyam, ünsiyyət bir az ləng idi.',
]
const GENERIC_3 = ['İş qəbul ediləcək səviyyədə idi, amma gözləntim bir az fərqli idi.']

const REVIEWER_NAMES = [
  'Lalə M.', 'Ruslan Ə.', 'Aynur Q.', 'Samir H.', 'Fidan R.', 'Vüsal K.', 'Könül İ.', 'Emil S.', 'Gülnar A.', 'Nicat B.',
  'Sevinc T.', 'Ramil C.', 'Türkan N.', 'Elşən V.', 'Arzu Z.', 'Cavid M.', 'Ülviyyə H.', 'Pərviz Q.', 'Mələk D.', 'Anar F.',
]

const REVIEW_COUNTS: Record<string, number> = {
  u_rauf: 14, u_kamran: 8, u_elvin: 5, u_sabina: 12, u_gunay: 8, u_orxan: 9, u_aysel: 2, u_tural: 10, u_leyla: 6, u_mehriban: 4,
}

/* ------------------------------------------------------------------ */
/* Əsas generator                                                       */
/* ------------------------------------------------------------------ */

export function createSeed(): DB {
  const now = new Date()
  const users: User[] = []

  for (const f of FREELANCERS) {
    const u = baseUser({ ...f, createdDays: f.createdDays })
    u.rolePreference = f.email ? 'both' : 'freelancer'
    u.languages = f.languages
    u.skills = f.skills
    u.bio = f.bio
    u.links = f.links ?? {}
    u.experience = f.experience ?? []
    u.education = f.education ?? []
    u.verification = { ...u.verification, ...(f.verified ?? {}) }
    u.workPreferences = { remote: true, local: ['u_gunay', 'u_tural', 'u_mehriban', 'u_farid'].includes(f.id), availability: 'part' }
    u.profileViews = f.demo ? 40 + f.demo.completedBaseline * 7 : 12
    if (f.demo) u.demo = { ...f.demo, metrics: { ...f.demo.metrics, recommendations: 0 } }
    users.push(u)
  }
  for (const c of CLIENTS) {
    const u = baseUser({ ...c, createdDays: 120 })
    u.rolePreference = 'client'
    u.verification = { ...u.verification, email: 'demo', payment: c.email ? 'demo' : 'none' }
    u.bio = c.email
      ? 'Nərimanovda kiçik ailə kafesi idarə edirəm, eyni zamanda MBA oxuyuram. Dizayn və təqdimat işləri üçün etibarlı freelancerlər axtarıram.'
      : undefined
    users.push(u)
  }
  const byId = new Map(users.map((u) => [u.id, u]))

  /* --- Xidmətlər --- */
  const services: Service[] = SERVICES.map((s, i) => {
    const owner = byId.get(s.fid)!
    const subInfo = getSubcategory(s.sub)!
    const theme = artThemeFor(s.sub)
    const delivery = s.delivery ?? ['online']
    const local = delivery.some((d) => d !== 'online')
    const id = `s_${String(i + 1).padStart(2, '0')}`
    return {
      id,
      freelancerId: s.fid,
      title: s.title,
      slug: slugify(s.title),
      categoryId: subInfo.category.id,
      subcategoryId: s.sub,
      description: s.desc,
      included: s.included,
      requirements: s.requirements,
      tags: s.tags,
      gallery: [0, 1, 2, 3].map((k) => `gen:${theme}:${i * 7 + k * 3 + 1}`),
      packages: makePackages(s),
      deliveryTypes: delivery,
      terms: s.terms ?? (NONE_TERMS_SUBS.has(s.sub) ? { ...NO_TERMS } : { ...STANDARD_TERMS }),
      languages: s.langs ?? owner.languages.slice(0, 2),
      city: owner.city,
      district: owner.district,
      coords: local ? owner.coords : undefined,
      status: 'active',
      views: s.views,
      createdAt: daysAgo(s.createdDays, now),
      isDemo: true,
    }
  })
  const svcOf = (fid: string, idx = 0) => services.filter((s) => s.freelancerId === fid)[idx]

  /* --- Demo rəylər (seçilmiş profillər üçün) --- */
  const reviews: Review[] = []
  let rc = 0
  for (const [fid, count] of Object.entries(REVIEW_COUNTS)) {
    const own = services.filter((s) => s.freelancerId === fid)
    for (let k = 0; k < count; k++) {
      rc++
      const svc = own[k % own.length]
      const theme = artThemeFor(svc.subcategoryId)
      const roll = (rc * 37) % 20
      const rating = roll === 0 ? 3 : roll < 4 ? 4 : 5
      const pool = rating === 5 ? [...(THEME_COMMENTS[theme] ?? []), ...GENERIC_5] : rating === 4 ? GENERIC_4 : GENERIC_3
      reviews.push({
        id: `r_demo_${rc}`,
        reviewerId: `anon_${rc}`,
        reviewerName: REVIEWER_NAMES[(rc * 7) % REVIEWER_NAMES.length],
        freelancerId: fid,
        serviceTitle: svc.title,
        rating,
        comment: pool[(rc * 5 + k) % pool.length],
        recommend: rating >= 4,
        createdAt: daysAgo(3 + ((k * 13 + rc) % 170), now),
        isDemo: true,
      })
    }
  }
  // Tövsiyə sayı demo rəylərdən hesablanır ki, rəqəmlər bir-birinə uyğun olsun
  for (const u of users) {
    if (u.demo) u.demo.metrics.recommendations = reviews.filter((r) => r.freelancerId === u.id && r.recommend).length
  }

  /* --- Portfolio --- */
  const P = (id: string, userId: string, title: string, description: string, theme: string, seed: number, projectType: PortfolioItem['projectType'], skills: string[], extra: Partial<PortfolioItem> = {}): PortfolioItem => ({
    id,
    userId,
    title,
    description,
    images: [0, 1, 2].map((k) => `gen:${theme}:${seed + k * 5}`),
    projectType,
    skills,
    links: {},
    visibility: 'public',
    views: 10 + (seed % 40),
    createdAt: daysAgo(20 + (seed % 90), now),
    isDemo: true,
    ...extra,
  })
  const portfolio: PortfolioItem[] = [
    P('p_01', 'u_nigar', 'Magistr layihəsinin müdafiə təqdimatı', 'Kiçik bizneslərdə rəqəmsal ödənişlərin tətbiqi mövzusunda 18 slaydlıq müdafiə təqdimatı: tədqiqat sualları, metodologiya və nəticələr aydın infoqrafikalarla.', 'slides', 11, 'academic', ['PowerPoint', 'İnfoqrafika'], { role: 'Müəllif və dizayner', completedAt: '2025-06' }),
    P('p_02', 'u_nigar', 'Ekoloji startap üçün pitch deck konsepti', 'Təcrübə məqsədli hazırlanmış 12 slaydlıq pitch deck: problem, həll, bazar ölçüsü və gəlir modeli.', 'slides', 23, 'practice', ['Pitch deck', 'Hekayə strukturu'], { role: 'Dizayner', completedAt: '2025-11' }),
    P('p_03', 'u_nigar', 'QHT üçün illik hesabat infoqrafikası', 'Gənclər təşkilatının illik fəaliyyət nəticələrini 4 səhifəlik vizual hesabata çevirdim.', 'data', 31, 'client', ['Canva', 'Vizuallaşdırma'], { role: 'Dizayner', completedAt: '2026-10' }),
    P('p_04', 'u_rauf', 'Ailə kafesi üçün brend identikası', 'Loqo, menyu, qablaşdırma və vitrin dizaynı daxil olmaqla tam brend sistemi.', 'logo', 41, 'client', ['Loqo', 'Brendinq'], { role: 'Art direktor', completedAt: '2026-03' }),
    P('p_05', 'u_rauf', 'Milli motivli loqo seriyası', 'Xalça naxışlarından ilhamlanan şəxsi eksperimental loqo seriyası.', 'logo', 52, 'personal', ['Illustrator', 'Tipoqrafiya'], { completedAt: '2025-08' }),
    P('p_06', 'u_kamran', 'Diş klinikası üçün landing page', 'Onlayn qeydiyyat forması olan, mobil uyğun landing page. Yüklənmə müddəti 1 saniyədən az.', 'web', 61, 'client', ['React', 'Tailwind CSS'], { links: { website: 'https://klinika.demo' }, completedAt: '2026-05' }),
    P('p_07', 'u_kamran', 'Hava proqnozu tətbiqi', 'Açıq API ilə işləyən təcrübə layihəsi.', 'code', 67, 'practice', ['TypeScript', 'API'], { links: { github: 'https://github.com/kamran-demo/weather' }, completedAt: '2025-02' }),
    P('p_08', 'u_elvin', 'Anbar uçotu üçün Excel şablonu', 'Mədaxil, məxaric və qalıq avtomatik hesablanan, şərti formatlaşdırmalı şablon.', 'sheet', 71, 'client', ['Excel', 'Formullar'], { completedAt: '2026-01' }),
    P('p_09', 'u_sabina', 'Turizm bələdçisinin ingilis dilinə tərcüməsi', '40 səhifəlik Şəki-Qəbələ turizm bələdçisinin tərcüməsi və korrekturası.', 'translate', 81, 'client', ['Tərcümə', 'Lokalizasiya'], { completedAt: '2026-04' }),
    P('p_10', 'u_gunay', 'Üç mərtəbəli nişan tortu', 'Qaymaqlı krem və təbii çiçəklərlə bəzədilmiş 40 nəfərlik tort.', 'cake', 91, 'client', ['Krem dekor'], { completedAt: '2026-09' }),
    P('p_11', 'u_orxan', 'Kafe üçün Reels seriyası', 'Bir ay ərzində 8 Reels — menyu, komanda və müştəri anları.', 'video', 101, 'client', ['CapCut', 'Subtitr'], { links: { video: 'https://video.demo/reels' }, completedAt: '2026-07' }),
    P('p_12', 'u_aysel', 'Qəbələ butik otelinin Instagram kontenti', 'Mövsümi kampaniya üçün 12 post və story dizaynı, mətnlər.', 'social', 111, 'client', ['Canva', 'Kopiraytinq'], { completedAt: '2026-11' }),
    P('p_13', 'u_aysel', 'Canva şablon dəsti (təcrübə)', 'Kiçik bizneslər üçün hazırladığım 10 şablonluq təcrübə dəsti.', 'social', 117, 'practice', ['Canva'], { completedAt: '2026-10' }),
    P('p_14', 'u_tural', 'Ətir brendi üçün məhsul çəkilişi', 'Ağ fon və lifestyle səhnələrdə 30 məhsul fotosu.', 'photo', 121, 'client', ['Studiya işığı', 'Retuş'], { completedAt: '2026-06' }),
    P('p_15', 'u_leyla', 'Pərakəndə satış dashboard-u', '12 mağazanın satış göstəricilərini birləşdirən Power BI hesabatı.', 'data', 131, 'client', ['Power BI', 'DAX'], { completedAt: '2026-08' }),
    P('p_16', 'u_leyla', 'Açıq məlumatlarla regional məşğulluq analizi', 'Açıq statistik məlumatlar əsasında hazırladığım şəxsi analitik layihə.', 'data', 137, 'personal', ['Python', 'Vizuallaşdırma'], { links: { github: 'https://github.com/leyla-demo/region-analysis' }, completedAt: '2025-12' }),
    P('p_17', 'u_farid', 'Riyaziyyat video dərs seriyası', 'Kəsrlər və tənliklər mövzusunda 6 qısa video dərs.', 'tutor', 141, 'personal', ['Riyaziyyat', 'Video dərs'], { completedAt: '2026-11' }),
    P('p_18', 'u_farid', 'Python tapşırıq toplusu', 'Başlanğıc səviyyə üçün 30 tapşırıq və həlləri.', 'code', 147, 'practice', ['Python'], { links: { github: 'https://github.com/farid-demo/python-tasks' }, completedAt: '2026-10' }),
    P('p_19', 'u_mehriban', 'Novruz hədiyyə qutuları', 'Korporativ müştəri üçün 50 ədəd milli motivli hədiyyə qutusu.', 'gift', 151, 'client', ['Qablaşdırma'], { completedAt: '2026-03' }),
  ]

  /* --- İş elanları --- */
  const J = (id: string, clientId: string, title: string, templateId: string, categoryId: string, subcategoryId: string, description: string, requirements: Array<[string, string]>, budget: number, deadlineDays: number, deliveryType: DeliveryType, createdDays: number, city?: string, district?: string): Job => ({
    id,
    clientId,
    title,
    categoryId,
    subcategoryId,
    templateId,
    description,
    requirements: requirements.map(([label, value], k) => ({ questionId: `q${k}`, label, value })),
    answers: {},
    budget,
    deadline: daysFromNow(deadlineDays, now),
    deliveryType,
    city,
    district,
    coords: city ? approxCoords(city, district) : undefined,
    status: 'open',
    createdAt: daysAgo(createdDays, now),
    views: 20 + createdDays * 6,
    isDemo: true,
  })
  const jobs: Job[] = [
    J('j_01', 'u_kamila', 'Narıngül Kafe üçün loqo dizaynı', 'logo', 'design', 'logo', 'Nərimanovdakı kiçik ailə kafemiz üçün yeni loqo axtarırıq. İsti, səmimi və müasir görünməlidir. Menyu və vitrin üçün də istifadə edəcəyik.', [['Brendin adı', 'Narıngül Kafe'], ['Sahə', 'Qida və kafe'], ['Üslub', 'Minimalist, Müasir'], ['Rənglər', 'Nar qırmızısı və krem'], ['Konsept sayı', '2 konsept'], ['Mənbə fayllar', 'Bəli, mənbə fayllar lazımdır']], 90, 12, 'online', 2),
    J('j_02', 'u_bilal', 'Onlayn mağaza üçün 30 məhsul fotosu', 'photography', 'video', 'product-photo', 'Ev aksesuarları satan onlayn mağazamız üçün ağ fonda məhsul fotoları lazımdır. Məhsulları studiyaya gətirə bilərik.', [['Çəkilişin növü', 'Məhsul çəkilişi'], ['Hazır foto sayı', '30 foto'], ['Retuş', 'Yalnız rəng korreksiyası']], 150, 9, 'inperson', 1, 'Sumqayıt', 'Mərkəz'),
    J('j_03', 'u_rashad', 'Restoran menyusunun ingilis dilinə tərcüməsi', 'translation', 'translation', 'translation', 'Turistlər üçün menyumuzu ingilis dilinə tərcümə etmək lazımdır. Yeməklərin adları düzgün və iştahaçan səslənməlidir.', [['Mənbə dil', 'Azərbaycan'], ['Hədəf dil', 'İngilis'], ['Söz sayı', '1200 söz'], ['Mətnin növü', 'Menyu / kataloq']], 50, 6, 'online', 3),
    J('j_04', 'u_narmin', 'Xeyriyyə tədbiri üçün zal dekorasiyası', 'local', 'local', 'event-decor', '60 nəfərlik xeyriyyə axşamı üçün sadə, zövqlü dekor: masa bəzəyi, foto guşəsi və giriş.', [['Xidmət', 'Tədbir dekorasiyası'], ['Xidmət forması', 'Əyani — mənim məkanımda']], 220, 15, 'inperson', 4, 'Bakı', 'Səbail'),
    J('j_05', 'u_bilal', 'Instagram üçün 12 post dizaynı', 'social', 'design', 'social-design', 'Yeni kolleksiyamız üçün vahid üslubda 12 post və 6 story dizaynı.', [['Platformalar', 'Instagram'], ['Format', 'Post, Story'], ['Say', '12 ədəd'], ['Redaktə faylı', 'Bəli (Canva/Figma/PSD)']], 80, 8, 'online', 2),
    J('j_06', 'u_rashad', 'Satış hesabatı üçün Power BI dashboard', 'data', 'office', 'powerbi', 'Excel-də olan aylıq satış məlumatlarını interaktiv dashboard-a çevirmək istəyirik.', [['Məqsəd', 'Satış hesabatı'], ['Alətlər', 'Power BI, Excel'], ['Həcm', '1 000 – 100 000 sətir'], ['Nəticə', 'Dashboard']], 150, 14, 'online', 5),
    J('j_07', 'u_zaur', 'Ad günü üçün iki mərtəbəli tort (20 nəfərlik)', 'cake', 'local', 'cakes', 'Uşaq ad günü üçün kosmos mövzusunda tort. Qozsuz olmalıdır.', [['Məhsul', 'Ad günü tortu'], ['Say', '20 nəfər'], ['Çatdırılma', 'Özüm götürəcəyəm'], ['Allergiya', 'Qozsuz']], 80, 5, 'pickup', 1, 'Bakı', 'Yasamal'),
    J('j_08', 'u_narmin', 'WordPress saytında kiçik düzəlişlər', 'website', 'tech', 'wordpress', 'QHT saytımızda əlaqə forması işləmir və mobil menyu açılmır. Tez həll lazımdır.', [['Sayt növü', 'Mövcud saytda düzəlişlər'], ['Səhifə sayı', '6 səhifə'], ['Texnologiya', 'WordPress']], 45, 4, 'online', 2),
    J('j_09', 'u_rashad', 'Startap üçün 12 slaydlıq pitch deck', 'presentation', 'design', 'presentation-design', 'Akselerator proqramına müraciət üçün aydın və müasir pitch deck lazımdır. Məzmun hazırdır.', [['Sahə', 'Özəl şirkət'], ['Məqsəd', 'Biznes təklifi'], ['Slayd sayı', '12 slayd'], ['Dil', 'İngilis']], 100, 7, 'online', 6),
  ]

  /* --- Təkliflər --- */
  const PR = (id: string, jobId: string, fid: string, days: number, intro: string, approach: string, scope: string[], quality: string, terms: AgreementTerms, status: Proposal['status'], createdDays: number, portfolioIds: string[] = [], links: string[] = []): Proposal => ({
    id,
    jobId,
    freelancerId: fid,
    deliveryDays: days,
    intro,
    approach,
    scopeIncluded: scope,
    qualityDescription: quality,
    terms,
    portfolioIds,
    attachments: [],
    links,
    status,
    createdAt: daysAgo(createdDays, now),
    updatedAt: daysAgo(createdDays, now),
    isDemo: true,
  })
  const proposals: Proposal[] = [
    PR('pr_01', 'j_01', 'u_rauf', 5, 'Salam! Kafe brendləri üzərində çox işləmişəm — Narıngül adı üçün nar motivi ilə maraqlı ideyalarım var.', 'Əvvəl qısa sorğu ilə kafenin xarakterini öyrənirəm, sonra 2 konsept eskiz təqdim edirəm. Seçdiyiniz konsepti vektor formatda işləyir, menyu və vitrin üçün nümunələr göstərirəm.', ['2 loqo konsepti', 'Vektor mənbə faylları (AI, SVG, PDF)', 'Rəng palitrası və şrift seçimi', 'Menyu və vitrin üçün tətbiq nümunəsi'], 'Loqonu 16 px-dən billboard ölçüsünə qədər oxunaqlılıq testindən keçirirəm. Ağ-qara versiyanı da hazırlayıram ki, çapda problem olmasın. Bütün fayllar səliqəli adlandırılır və qısa istifadə qaydaları ilə təhvil verilir.', makeTerms('custom', { revisionRounds: 3, windowDays: 10, extra: 'Düzəlişlər yalnız seçilmiş konsept üzərində aparılır.' }), 'viewed', 1, ['p_04']),
    PR('pr_02', 'j_01', 'u_aysel', 3, 'Salam! Yeni başlayan dizayneram, kafe və turizm bizneslərinin vizualları ilə işləyirəm.', 'Canva və Figma-da 2 sadə konsept hazırlayıram, seçdiyiniz variantı sosial media üçün də uyğunlaşdırıram.', ['2 loqo konsepti', 'PNG və SVG', 'Instagram profil şəkli versiyası'], 'Sadə və təmiz formalarla işləyirəm ki, loqo kiçik ölçüdə də oxunsun. Rəngləri kafenin interyerinə uyğun seçmək üçün şəkillərinizi istəyəcəm.', { ...STANDARD_TERMS }, 'submitted', 1, ['p_12']),
    PR('pr_03', 'j_01', 'u_nigar', 4, 'Salam, Kamilə xanım! Əvvəlki təqdimat sifarişinizdən kafenizin üslubunu tanıyıram.', 'Nar motivini müasir xətlərlə birləşdirən 2 konsept, sonra seçilən konseptin menyu başlığı və vitrin stikeri üçün tətbiqi.', ['2 loqo konsepti', 'PNG, SVG, PDF', 'Menyu başlığı nümunəsi'], 'Hər konsepti açıq və tünd fonda, eləcə də kiçik ölçüdə yoxlayıram. Rəng kodlarını sənədləşdirirəm ki, çap ustası dəqiq rəngi alsın.', { ...STANDARD_TERMS }, 'submitted', 0, ['p_03']),
    PR('pr_04', 'j_02', 'u_tural', 2, 'Salam! Ev aksesuarlarını çəkmək üçün studiyamda ağ fon və lifestyle guşəsi hazırdır.', 'Məhsulları studiyaya gətirirsiniz, bir gündə çəkiliş, ertəsi gün retuş və təhvil.', ['30 foto', 'Ağ fon', 'Rəng korreksiyası', 'Marketplace ölçüləri'], 'Hər məhsulu 2 bucaqdan çəkirəm, rəngləri real məhsulla müqayisə edirəm.', { ...STANDARD_TERMS }, 'submitted', 0, ['p_14']),
    PR('pr_05', 'j_03', 'u_sabina', 2, 'Salam! Restoran menyuları üzrə 10-dan çox lokalizasiya layihəm olub.', 'Yemək adlarını transliterasiya + qısa izah formatında verirəm ki, turist nə sifariş etdiyini başa düşsün.', ['1200 söz tərcümə', 'Menyu terminləri lüğəti', 'Korrektura'], 'İkinci redaktor oxunuşu və yemək adlarının ardıcıllığı yoxlanılır.', { ...STANDARD_TERMS }, 'shortlisted', 2, ['p_09']),
    PR('pr_06', 'j_08', 'u_kamran', 2, 'Salam! Bu tip problemləri adətən bir gündə həll edirəm.', 'Ehtiyat nüsxə alıram, formanı və mobil menyunu test mühitində düzəldirəm, sonra canlı sayta köçürürəm.', ['Əlaqə formasının düzəlişi', 'Mobil menyu düzəlişi', 'Ehtiyat nüsxə'], 'Dəyişiklikdən əvvəl və sonra 3 fərqli cihazda test edirəm.', { ...STANDARD_TERMS }, 'submitted', 1, ['p_06']),
    PR('pr_07', 'j_07', 'u_gunay', 4, 'Salam! Kosmos mövzulu tortları çox sevirəm, qozsuz reseptim var.', 'Biskvit + krem, planet fiqurları şəkər pastasından. Yasamaldan götürmə.', ['20 nəfərlik 2 mərtəbəli tort', 'Planet fiqurları', 'Yazı'], 'Bütün inqrediyentlər təzə alınır, qozsuz istehsal üçün ayrıca qablardan istifadə edirəm.', { ...NO_TERMS }, 'submitted', 0, ['p_10']),
    PR('pr_08', 'j_09', 'u_nigar', 3, 'Salam! Akselerator müraciətləri üçün bir neçə deck hazırlamışam.', 'Mövcud məzmunu hekayə strukturuna salıram, sonra dizayn və qrafiklər.', ['12 slayd', 'Qrafiklər', 'Redaktə oluna bilən fayl'], 'Hər slaydda bir əsas fikir qaydası; rəqəmlər mənbə ilə yoxlanılır.', { ...STANDARD_TERMS }, 'submitted', 2, ['p_02']),
  ]

  /* --- Sifarişlər (Nigar üçün nümunə tarixçə) --- */
  const mkOrder = (id: string, clientId: string, fid: string, title: string, price: number, days: number, status: Order['status'], createdDays: number, serviceId?: string): Order => {
    const created = daysAgo(createdDays, now)
    const due = daysFromNow(days - createdDays, now)
    const timeline: Order['timeline'] = [
      { id: `${id}_e1`, at: created, by: clientId, status: 'pending', label: 'Sifariş yaradıldı və demo ödəniş simulyasiya edildi' },
      { id: `${id}_e2`, at: daysAgo(createdDays - 0.1, now), by: fid, status: 'accepted', label: 'Freelancer sifarişi qəbul etdi' },
      { id: `${id}_e3`, at: daysAgo(createdDays - 0.2, now), by: fid, status: 'in_progress', label: 'İş başladı' },
    ]
    const o: Order = {
      id,
      clientId,
      freelancerId: fid,
      source: 'service',
      serviceId,
      packageId: 'standard',
      title,
      price,
      deliveryDays: days,
      dueDate: due,
      scope: ['Fərdi slayd dizaynı', 'İnfoqrafika', 'Redaktə oluna bilən .pptx və PDF'],
      agreement: {
        terms: { ...STANDARD_TERMS },
        status: 'agreed',
        clientApprovedAt: created,
        freelancerApprovedAt: created,
        history: [
          { id: `${id}_a1`, at: created, by: fid, action: 'offered', terms: { ...STANDARD_TERMS } },
          { id: `${id}_a2`, at: created, by: clientId, action: 'approved', terms: { ...STANDARD_TERMS } },
        ],
        reference: `AGR-${id.toUpperCase()}`,
        demo: true,
      },
      revisionsUsed: 0,
      status,
      timeline,
      payment: { status: 'held', amount: price, commissionRate: 0, commissionAmount: 0, freelancerPayout: price, method: 'demo_card', paidAt: created, reference: `PAY-${id.toUpperCase()}` },
      createdAt: created,
      isDemo: true,
    }
    if (status === 'completed' || status === 'delivered') {
      o.deliveredAt = daysAgo(createdDays - days + 0.5, now)
      o.timeline.push({ id: `${id}_e4`, at: o.deliveredAt, by: fid, status: 'delivered', label: 'İş təhvil verildi', note: 'Fayllar əlavə olundu.' })
    }
    if (status === 'completed') {
      o.completedAt = daysAgo(createdDays - days, now)
      o.payment.status = 'released'
      o.timeline.push({ id: `${id}_e5`, at: o.completedAt, by: clientId, status: 'completed', label: 'Müştəri işi təsdiqlədi — sifariş tamamlandı' })
    }
    return o
  }
  const nigarSvc = svcOf('u_nigar', 0)
  const orders: Order[] = [
    mkOrder('o_01', 'u_kamila', 'u_nigar', 'MBA kursu üçün konfrans təqdimatı (12 slayd)', 25, 2, 'completed', 24, nigarSvc.id),
    mkOrder('o_02', 'u_narmin', 'u_nigar', 'QHT illik hesabat təqdimatı', 30, 3, 'completed', 12, nigarSvc.id),
    mkOrder('o_03', 'u_bilal', 'u_nigar', 'Məhsul kataloqu üçün təqdimat', 40, 3, 'in_progress', 1, svcOf('u_nigar', 1).id),
    mkOrder('o_04', 'u_kamila', 'u_elvin', 'Kafe xərcləri üçün Excel büdcə cədvəli', 20, 2, 'delivered', 3, svcOf('u_elvin', 0).id),
  ]
  orders[3].scope = ['3 vərəq', 'Pivot cədvəl', 'Formullar və yoxlamalar']
  orders[2].scope = ['15 slayd', 'Məhsul qrafikləri', 'Redaktə oluna bilən fayl']

  reviews.push(
    { id: 'r_01', orderId: 'o_01', reviewerId: 'u_kamila', freelancerId: 'u_nigar', serviceTitle: nigarSvc.title, rating: 5, comment: 'Təqdimat çox səliqəli alındı, müəllimim də dizaynı ayrıca qeyd etdi. Suallarıma həmişə tez cavab verdi.', recommend: true, createdAt: daysAgo(21, now), isDemo: true },
    { id: 'r_02', orderId: 'o_02', reviewerId: 'u_narmin', freelancerId: 'u_nigar', serviceTitle: nigarSvc.title, rating: 4, comment: 'Yaxşı iş idi, qrafiklər aydın idi. Bir düzəliş mərhələsindən sonra tam istədiyimiz kimi oldu.', recommend: true, createdAt: daysAgo(8, now), isDemo: true },
  )

  /* --- Söhbətlər və mesajlar --- */
  const conversations: Conversation[] = [
    { id: 'c_01', participantIds: ['u_kamila', 'u_nigar'], orderId: 'o_01', lastMessageAt: daysAgo(20, now), readAt: { u_kamila: daysAgo(20, now), u_nigar: daysAgo(20, now) } },
    { id: 'c_02', participantIds: ['u_kamila', 'u_rauf'], jobId: 'j_01', lastMessageAt: daysAgo(0.2, now), readAt: { u_rauf: daysAgo(0.2, now) } },
    { id: 'c_03', participantIds: ['u_bilal', 'u_nigar'], orderId: 'o_03', lastMessageAt: daysAgo(0.5, now), readAt: { u_bilal: daysAgo(0.5, now) } },
    { id: 'c_04', participantIds: ['u_kamila', 'u_elvin'], orderId: 'o_04', lastMessageAt: daysAgo(1, now), readAt: { u_elvin: daysAgo(1, now) } },
  ]
  const M = (id: string, conversationId: string, senderId: string, text: string, days: number): Message => ({ id, conversationId, senderId, text, createdAt: daysAgo(days, now) })
  const messages: Message[] = [
    M('m_01', 'c_01', 'u_kamila', 'Salam, Nigar xanım! Konfrans təqdimatı üçün mətnləri göndərirəm. 12 slayd kifayət edər.', 24),
    M('m_02', 'c_01', 'u_nigar', 'Salam! Aldım, təşəkkürlər. Sabah axşama ilk variantı göndərəcəyəm.', 23.9),
    M('m_03', 'c_01', 'u_nigar', 'Təqdimat hazırdır, sifariş səhifəsinə əlavə etdim. Düzəliş lazım olsa yazın.', 22),
    M('m_04', 'c_01', 'u_kamila', 'Çox gözəl alınıb, təşəkkür edirəm!', 20),
    M('m_05', 'c_02', 'u_rauf', 'Salam! Loqo elanınızı gördüm. Kafenin interyerindən bir neçə şəkil paylaşa bilərsiniz? Rəng seçimində kömək edər.', 0.2),
    M('m_06', 'c_03', 'u_bilal', 'Salam! Kataloqda 20 məhsul olacaq, şəkilləri bu gün göndərirəm.', 0.9),
    M('m_07', 'c_03', 'u_nigar', 'Salam, Bilal bəy! Əla, şəkilləri aldıqdan sonra struktur təklifimi paylaşacağam.', 0.8),
    M('m_08', 'c_03', 'u_bilal', 'Göndərdim. Rəng olaraq korporativ mavimizi istifadə edək.', 0.5),
    M('m_09', 'c_04', 'u_elvin', 'Salam! Büdcə cədvəli hazırdır, sifariş səhifəsində təhvil verdim. Pivot cədvəldə ayları filtrləyə bilərsiniz.', 1),
  ]

  /* --- Təşviq kampaniyaları (aktiv) --- */
  const campaigns: Campaign[] = [
    { id: 'cp_01', freelancerId: 'u_rauf', serviceId: svcOf('u_rauf', 0).id, durationDays: 3, creditsUsed: 12, startAt: daysAgo(1, now), endAt: daysFromNow(2, now), impressions: 164, clicks: 9, createdAt: daysAgo(1, now) },
    { id: 'cp_02', freelancerId: 'u_gunay', serviceId: svcOf('u_gunay', 0).id, durationDays: 7, creditsUsed: 25, startAt: daysAgo(2, now), endAt: daysFromNow(5, now), impressions: 311, clicks: 22, createdAt: daysAgo(2, now) },
    { id: 'cp_03', freelancerId: 'u_leyla', serviceId: svcOf('u_leyla', 0).id, durationDays: 3, creditsUsed: 12, startAt: daysAgo(1, now), endAt: daysFromNow(2, now), impressions: 97, clicks: 5, createdAt: daysAgo(1, now) },
  ]
  for (const cp of campaigns) {
    const u = byId.get(cp.freelancerId)
    if (u) u.demoCredits = Math.max(0, u.demoCredits - cp.creditsUsed)
  }

  /* --- Bildirişlər --- */
  const N = (id: string, userId: string, kind: Notification['kind'], title: string, link: string, days: number, read = false, body?: string): Notification => ({ id, userId, kind, title, body, link, createdAt: daysAgo(days, now), read })
  const notifications: Notification[] = [
    N('n_01', 'u_kamila', 'proposal', 'Loqo elanınıza 3 təklif gəldi', '/jobs/j_01', 0.1, false, 'Təklifləri qiymət, keyfiyyət izahı və portfolio üzrə müqayisə edin.'),
    N('n_02', 'u_kamila', 'order', 'Elvin Hüseynov sifarişi təhvil verdi', '/orders/o_04', 1, false, 'İşi yoxlayın: təsdiqləyin və ya düzəliş istəyin.'),
    N('n_03', 'u_kamila', 'message', 'Rauf Quliyev sizə mesaj yazdı', '/messages/c_02', 0.2, false),
    N('n_04', 'u_nigar', 'order', 'Yeni sifariş: Məhsul kataloqu üçün təqdimat', '/orders/o_03', 1, true),
    N('n_05', 'u_nigar', 'review', 'Nərmin Hacıyeva sizə 4★ rəy yazdı', '/freelancers/u_nigar', 8, true),
    N('n_06', 'u_nigar', 'system', 'İlk 20 sifarişində 0% komissiya aktivdir', '/dashboard?tab=commission', 30, true, 'Tamamlanmış hər sifariş sayğaca əlavə olunur.'),
  ]

  const favorites = [
    { userId: 'u_kamila', kind: 'service' as const, targetId: svcOf('u_gunay', 0).id, createdAt: daysAgo(5, now) },
    { userId: 'u_kamila', kind: 'service' as const, targetId: svcOf('u_tural', 0).id, createdAt: daysAgo(4, now) },
    { userId: 'u_kamila', kind: 'freelancer' as const, targetId: 'u_nigar', createdAt: daysAgo(20, now) },
  ]
  const invitations: Invitation[] = [
    { id: 'inv_01', jobId: 'j_09', clientId: 'u_rashad', freelancerId: 'u_nigar', message: 'Salam! Pitch deck portfolionuzu bəyəndim, təklif göndərərsiniz?', status: 'proposed', createdAt: daysAgo(3, now) },
  ]

  return extendMoreMatch(extendSmartMatch(extendSeed({
    version: SEED_VERSION,
    seededAt: now.toISOString(),
    users,
    services,
    jobs,
    proposals,
    orders,
    reviews,
    portfolio,
    conversations,
    messages,
    campaigns,
    notifications,
    favorites,
    invitations,
    vacancies: [],
    applications: [],
    teams: [],
    requests: [],
  }, now), now), now)
}
