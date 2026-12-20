/**
 * Smart Match nümayişi: e-ticarət elanı və üç fərqli namizəd.
 *  - Samir: çox e-ticarət layihəsi, az kitabxana (WooCommerce/Shopify)
 *  - Nurlan: az e-ticarət layihəsi, geniş texnologiya yığını (React, Next.js, dizayn sistemləri)
 *  - Vüqar: yeni hesab, portfolio postu yoxdur — 12 il təcrübə CV və LinkedIn-dən gəlir
 * Bütün şəxslər, şirkətlər və rəqəmlər uydurmadır (nümayiş məqsədli).
 */
import { approxCoords } from '@/config/locations'
import { STANDARD_TERMS } from '@/lib/terms'
import { daysAgo, daysFromNow } from '@/lib/utils'
import type { DB, PortfolioItem, Proposal, Review, Service, User } from '@/types'

function person(p: {
  id: string
  first: string
  last: string
  headline: string
  city: string
  district: string
  createdDays: number
  skills: string[]
  bio: string
  languages: string[]
  now: Date
}): User {
  return {
    id: p.id,
    firstName: p.first,
    lastName: p.last,
    email: `${p.id.slice(2)}@demo.compass`,
    rolePreference: 'freelancer',
    headline: p.headline,
    bio: p.bio,
    city: p.city,
    district: p.district,
    coords: approxCoords(p.city, p.district),
    locationConsent: true,
    languages: p.languages,
    skills: p.skills,
    links: {},
    privacy: { publicProfile: true, cvPublic: true, portfolioPublic: true, linksPublic: true, showDistrict: true },
    verification: { email: 'demo', phone: 'demo', identity: 'none', payment: 'none', links: 'added' },
    experience: [],
    education: [],
    certificates: [],
    workPreferences: { remote: true, local: false, availability: 'part' },
    demoCredits: 0,
    profileViews: 30,
    createdAt: daysAgo(p.createdDays, p.now),
    isDemoProfile: true,
  }
}

export function extendSmartMatch(db: DB, now: Date): DB {
  /* ---------------- Namizədlər ---------------- */
  const samir = person({
    id: 'u_samir',
    first: 'Samir',
    last: 'Babayev',
    headline: 'E-ticarət developeri · WooCommerce və Shopify',
    city: 'Bakı',
    district: 'Xətai',
    createdDays: 880,
    languages: ['Azərbaycan', 'Rus', 'İngilis'],
    skills: ['WooCommerce', 'Shopify', 'WordPress', 'PHP', 'Ödəniş inteqrasiyası', 'SEO'],
    bio: '9 ildir onlayn mağazalar qururam: səbət, ödəniş, çatdırılma zonaları və anbar inteqrasiyası. Əsasən WooCommerce və Shopify ilə işləyirəm — sadə, etibarlı və sürətli həllər.',
    now,
  })
  samir.links = { website: 'https://samir-shop.demo' }
  samir.experience = [
    { id: 'sx1', title: 'E-ticarət developeri (frilans)', company: 'Müstəqil', period: '2017 — indi', description: '30-dan çox onlayn mağaza: WooCommerce, Shopify, ödəniş və çatdırılma inteqrasiyası.' },
    { id: 'sx2', title: 'Veb developer', company: 'Uydurma Pərakəndə MMC (demo)', period: '2015 — 2017', description: 'Şirkətin onlayn kataloqu və WordPress saytı.' },
  ]
  samir.cv = {
    fileName: 'Samir_Babayev_CV.pdf',
    uploadedAt: daysAgo(200, now),
    source: 'pdf',
    rawText:
      'Samir Babayev — E-ticarət developeri\nTəcrübə: 2017 — indi, frilans: 30+ onlayn mağaza (WooCommerce, Shopify), ödəniş inteqrasiyası, çatdırılma zonaları, SEO.\n2015 — 2017, Uydurma Pərakəndə MMC (demo): WordPress və PHP.\nBacarıqlar: WooCommerce, Shopify, WordPress, PHP, MySQL, SEO, sürət optimizasiyası.',
  }
  samir.demo = { completedBaseline: 38, metrics: { onTime: 0.97, budget: 0.98, response: 0.9, repeat: 0.41, recommendations: 0, proposalAcceptance: 0.36 }, online: true, responseTime: '1 saat' }

  const nurlan = person({
    id: 'u_nurlan',
    first: 'Nurlan',
    last: 'Əsgərov',
    headline: 'Frontend mühəndis · React, Next.js və dizayn sistemləri',
    city: 'Bakı',
    district: 'Nəsimi',
    createdDays: 320,
    languages: ['Azərbaycan', 'İngilis'],
    skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'Framer Motion', 'Stripe', 'Figma', 'shadcn/ui', 'Storybook', 'Material UI', 'Node.js'],
    bio: '5 ildir frontend üzərində işləyirəm. Dizayn sistemləri, animasiyalı interfeyslər və sürətli Next.js saytları qururam. E-ticarətdə 2 layihəm var, amma texnologiya yığınım genişdir.',
    now,
  })
  nurlan.links = { linkedin: 'https://www.linkedin.com/in/nurlan-demo', github: 'https://github.com/nurlan-demo' }
  nurlan.experience = [
    { id: 'nx1', title: 'Frontend mühəndis', company: 'Uydurma Fintex (demo)', period: '2022 — indi', description: 'Next.js, TypeScript, dizayn sistemi (40+ komponent, Storybook).' },
    { id: 'nx2', title: 'Junior frontend developer', company: 'Uydurma Studiya (demo)', period: '2020 — 2022', description: 'React, Redux, Material UI ilə admin panellər.' },
  ]
  nurlan.cv = {
    fileName: 'Profile.pdf',
    uploadedAt: daysAgo(40, now),
    source: 'linkedin-pdf',
    rawText:
      'Nurlan Əsgərov\nFrontend mühəndis · React, Next.js\nTəcrübə\nUydurma Fintex (demo) — Frontend mühəndis, 2022 — indi: Next.js, TypeScript, Tailwind CSS, Storybook dizayn sistemi.\nUydurma Studiya (demo) — Junior frontend developer, 2020 — 2022: React, Redux Toolkit, Material UI, admin panel.\nBacarıqlar: React, Next.js, TypeScript, Tailwind CSS, Framer Motion, Stripe, Figma, shadcn/ui, Node.js',
  }
  nurlan.demo = { completedBaseline: 12, metrics: { onTime: 0.94, budget: 0.96, response: 0.95, repeat: 0.25, recommendations: 0, proposalAcceptance: 0.3 }, online: true, responseTime: '30 dəqiqə' }

  const vuqar = person({
    id: 'u_vuqar',
    first: 'Vüqar',
    last: 'Məmmədli',
    headline: 'Senior proqram mühəndisi · 12 il təcrübə',
    city: 'Bakı',
    district: 'Yasamal',
    createdDays: 2,
    languages: ['Azərbaycan', 'İngilis', 'Rus'],
    skills: ['Node.js', 'React', 'PostgreSQL', 'Magento', 'E-ticarət arxitekturası', 'Mikroservislər'],
    bio: 'Compass-da yeniyəm, burada hələ sifarişim yoxdur. 12 ildir bank və pərakəndə şirkətlərində böyük e-ticarət sistemləri qurmuşam. İşlərimin siyahısı CV və LinkedIn-də var.',
    now,
  })
  vuqar.links = { linkedin: 'https://www.linkedin.com/in/vuqar-demo', github: 'https://github.com/vuqar-demo' }
  vuqar.experience = [
    { id: 'vx1', title: 'Senior proqram mühəndisi', company: 'Uydurma Bank (demo)', period: '2019 — indi', description: 'Onlayn ödəniş xidmətləri, Node.js və PostgreSQL.' },
    { id: 'vx2', title: 'Aparıcı developer — e-ticarət platforması', company: 'Uydurma Market (demo)', period: '2015 — 2019', description: '1 milyondan çox istifadəçisi olan onlayn mağaza: Magento, React, səbət, ödəniş və restoran şəbəkəsi üçün onlayn sifariş sistemi.' },
    { id: 'vx3', title: 'PHP developer', company: 'Uydurma Veb (demo)', period: '2014 — 2015', description: 'Korporativ saytlar və onlayn kataloqlar.' },
  ]
  vuqar.cv = {
    fileName: 'Profile.pdf',
    uploadedAt: daysAgo(1, now),
    source: 'linkedin-pdf',
    rawText:
      'Vüqar Məmmədli\nSenior proqram mühəndisi\nTəcrübə\nUydurma Bank (demo) — Senior proqram mühəndisi, 2019 — indi: onlayn ödəniş, Node.js, PostgreSQL, mikroservislər.\nUydurma Market (demo) — Aparıcı developer, 2015 — 2019: e-ticarət platforması (1M+ istifadəçi), Magento, React, səbət, ödəniş, admin panel, mobil uyğun interfeys, sürət optimizasiyası; restoran şəbəkəsi üçün onlayn sifariş sistemi.\nUydurma Veb (demo) — PHP developer, 2014 — 2015: korporativ saytlar, onlayn kataloq.\nPortfolio linkləri: github.com/vuqar-demo',
  }

  db.users.push(samir, nurlan, vuqar)

  /* ---------------- Portfolio postları ---------------- */
  const P = (id: string, userId: string, title: string, description: string, theme: string, seed: number, skills: string[], extra: Partial<PortfolioItem> = {}): PortfolioItem => ({
    id,
    userId,
    title,
    description,
    images: [0, 1, 2].map((k) => `gen:${theme}:${seed + k * 5}`),
    projectType: 'client',
    skills,
    links: {},
    visibility: 'public',
    views: 20 + (seed % 50),
    createdAt: daysAgo(15 + (seed % 120), now),
    isDemo: true,
    ...extra,
  })
  db.portfolio.push(
    P('p_sm1', 'u_samir', 'Gül mağazası üçün onlayn mağaza (WooCommerce)', 'Səbət, kartla ödəniş (demo), çatdırılma vaxtı seçimi və admin paneldən məhsul idarəsi. Mobil uyğun, sürətli.', 'web', 301, ['WooCommerce', 'WordPress', 'Ödəniş inteqrasiyası'], { links: { website: 'https://gul-magaza.demo' }, role: 'Tam layihə', completedAt: '2026-09' }),
    P('p_sm2', 'u_samir', 'Geyim butiki — Shopify mağazası', '400+ məhsul, ölçü cədvəli, endirim kuponları və Instagram kataloqu inteqrasiyası.', 'web', 307, ['Shopify', 'E-ticarət', 'SEO'], { links: { website: 'https://butik.demo' }, completedAt: '2026-06' }),
    P('p_sm3', 'u_samir', 'Elektronika mağazası: səbət və taksit kalkulyatoru', 'Mövcud WooCommerce mağazasına taksit kalkulyatoru, sürət optimizasiyası (yüklənmə 4 → 1.6 san).', 'web', 313, ['WooCommerce', 'PHP', 'Sürət optimizasiyası'], { completedAt: '2026-03' }),
    P('p_sm4', 'u_samir', 'Ev tekstili mağazası — çatdırılma zonaları', 'Rayonlar üzrə çatdırılma qiyməti, sifariş izləmə və admin panel hesabatları.', 'web', 319, ['WooCommerce', 'E-ticarət', 'Admin panel'], { completedAt: '2025-11' }),
    P('p_sm5', 'u_samir', 'Kafe menyusu və onlayn sifariş saytı', 'Menyu, səbət və götürmə vaxtı seçimi olan kiçik kafe saytı. Mobil uyğun.', 'web', 325, ['WordPress', 'WooCommerce', 'Onlayn sifariş'], { completedAt: '2025-07' }),
    P('p_sm6', 'u_nurlan', 'Kafe və restoranlar üçün onlayn sifariş vitrini (Next.js)', 'Menyu, səbət və Stripe test rejimində ödəniş olan, mobil uyğun onlayn sifariş saytı. Next.js, TypeScript, Tailwind CSS və Framer Motion animasiyaları.', 'code', 331, ['Next.js', 'TypeScript', 'Tailwind CSS', 'Stripe', 'Framer Motion'], { links: { github: 'https://github.com/nurlan-demo/storefront' }, projectType: 'personal', completedAt: '2026-08' }),
    P('p_sm7', 'u_nurlan', 'Dizayn sistemi: 40+ komponent (Storybook)', 'React, shadcn/ui və Figma tokenləri əsasında komanda üçün komponent kitabxanası.', 'web', 337, ['React', 'Storybook', 'Figma', 'shadcn/ui'], { completedAt: '2026-04' }),
    P('p_sm8', 'u_nurlan', 'Kosmetika brendi üçün e-ticarət frontendi', 'Headless mağaza: məhsul filtrləri, səbət, Redux Toolkit, mobil uyğun interfeys.', 'web', 343, ['React', 'Redux Toolkit', 'E-ticarət', 'Material UI'], { completedAt: '2025-12' }),
  )

  /* ---------------- Xidmətlər ---------------- */
  const svc = (id: string, freelancerId: string, title: string, subcategoryId: string, description: string, tags: string[], prices: [number, number, number], days: [number, number, number], city: string, district: string): Service => ({
    id,
    freelancerId,
    title,
    slug: id,
    categoryId: 'tech',
    subcategoryId,
    description,
    included: ['Mobil uyğun dizayn', 'Admin panel', 'Təhvildən sonra 2 həftə dəstək'],
    tags,
    gallery: [0, 1, 2].map((k) => `gen:web:${prices[0] + k * 7}`),
    packages: [
      { id: 'basic', name: 'Başlanğıc', price: prices[0], deliveryDays: days[0], features: ['10 məhsula qədər', 'Səbət və sifariş forması'] },
      { id: 'standard', name: 'Standart', price: prices[1], deliveryDays: days[1], features: ['100 məhsula qədər', 'Onlayn ödəniş (demo)', 'Admin panel'] },
      { id: 'premium', name: 'Premium', price: prices[2], deliveryDays: days[2], features: ['Limitsiz məhsul', 'Çatdırılma zonaları', 'SEO və sürət optimizasiyası'] },
    ],
    deliveryTypes: ['online'],
    terms: { ...STANDARD_TERMS },
    languages: ['Azərbaycan', 'İngilis'],
    city,
    district,
    coords: approxCoords(city, district),
    status: 'active',
    views: 120 + prices[0],
    createdAt: daysAgo(60, now),
    isDemo: true,
  })
  db.services.push(
    svc('s_sm1', 'u_samir', 'Açar təhvil onlayn mağaza (WooCommerce / Shopify)', 'wordpress', 'Kiçik və orta biznes üçün hazır onlayn mağaza: səbət, ödəniş, çatdırılma və admin panel. 30+ mağaza təcrübəsi.', ['E-ticarət', 'WooCommerce', 'Shopify', 'Onlayn mağaza'], [350, 700, 1200], [7, 12, 20], 'Bakı', 'Xətai'),
    svc('s_sm2', 'u_nurlan', 'Next.js ilə sürətli mağaza vitrini və dizayn sistemi', 'website', 'Müasir, animasiyalı və çox sürətli frontend: Next.js, TypeScript, Tailwind CSS, Stripe test inteqrasiyası.', ['Next.js', 'React', 'E-ticarət', 'Dizayn sistemi'], [450, 850, 1500], [8, 14, 21], 'Bakı', 'Nəsimi'),
  )

  /* ---------------- Rəylər ---------------- */
  const R = (id: string, freelancerId: string, reviewerName: string, serviceTitle: string, rating: number, comment: string, createdDays: number): Review => ({
    id,
    reviewerId: `anon_${id}`,
    reviewerName,
    freelancerId,
    serviceTitle,
    rating,
    comment,
    recommend: rating >= 4,
    createdAt: daysAgo(createdDays, now),
    isDemo: true,
  })
  db.reviews.push(
    R('r_sm1', 'u_samir', 'Lalə M.', 'Gül mağazası üçün onlayn mağaza', 5, 'Mağaza vaxtında hazır oldu, ödəniş və çatdırılma problemsiz işləyir. Admin paneli izah etdi.', 70),
    R('r_sm2', 'u_samir', 'Tofiq Ə.', 'Elektronika mağazası', 5, 'Sayt əvvəlkindən iki dəfə sürətli açılır, satışlar artdı.', 150),
    R('r_sm3', 'u_samir', 'Günel H.', 'Ev tekstili mağazası', 4, 'İş keyfiyyətli idi, bir düzəlişi bir gün gec etdi.', 300),
    R('r_sm4', 'u_nurlan', 'Elmar Q.', 'Kosmetika brendi üçün e-ticarət frontendi', 5, 'Dizayn çox müasir alındı, animasiyalar və mobil versiya mükəmməldir.', 40),
  )

  /* ---------------- Müştərinin elanı (demo müştəri: Kamilə) ---------------- */
  db.jobs.unshift({
    id: 'j_sm1',
    clientId: 'u_kamila',
    title: 'Narıngül Kafe üçün onlayn sifariş saytı (e-ticarət)',
    categoryId: 'tech',
    subcategoryId: 'website',
    templateId: 'website',
    description:
      'Kafemiz üçün menyu, səbət və onlayn ödənişi (demo) olan e-ticarət saytı lazımdır. Sayt mobil uyğun və sürətli olmalıdır, admin paneldən məhsul və qiymət əlavə edə bilək. Gələcəkdə çatdırılma zonaları da əlavə edəcəyik.',
    requirements: [
      { questionId: 'q0', label: 'Sayt növü', value: 'E-ticarət / onlayn sifariş' },
      { questionId: 'q1', label: 'Səhifələr', value: 'Menyu, səbət, ödəniş, admin panel' },
      { questionId: 'q2', label: 'Texnologiya', value: 'Fərq etməz — sürət və etibarlılıq vacibdir' },
    ],
    answers: {},
    budget: 900,
    deadline: daysFromNow(21, now),
    deliveryType: 'online',
    status: 'open',
    createdAt: daysAgo(1, now),
    views: 64,
    isDemo: true,
  })

  const PR = (id: string, fid: string, days: number, intro: string, approach: string, scope: string[], quality: string, portfolioIds: string[], createdDays: number, status: Proposal['status'] = 'submitted'): Proposal => ({
    id,
    jobId: 'j_sm1',
    freelancerId: fid,
    deliveryDays: days,
    intro,
    approach,
    scopeIncluded: scope,
    qualityDescription: quality,
    terms: { ...STANDARD_TERMS },
    portfolioIds,
    attachments: [],
    links: [],
    status,
    createdAt: daysAgo(createdDays, now),
    updatedAt: daysAgo(createdDays, now),
    isDemo: true,
  })
  db.proposals.push(
    PR('pr_sm1', 'u_samir', 12, 'Salam, Kamilə xanım! Kafe və mağazalar üçün 30-dan çox onlayn sifariş saytı qurmuşam — portfolioda kafe menyusu layihəm də var.', 'WooCommerce üzərində menyu, səbət və ödəniş (demo), admin paneldə məhsul və qiymət idarəsi. Çatdırılma zonalarını sonradan əlavə etmək üçün hazır struktur.', ['Menyu və səbət', 'Onlayn ödəniş (demo)', 'Admin panel', 'Mobil uyğun dizayn'], 'Sürət hədəfi: mobil yüklənmə 2 saniyədən az. Təhvildən əvvəl sifariş axınını 3 cihazda test edirəm, admin paneli videoda izah edirəm.', ['p_sm5', 'p_sm1', 'p_sm3'], 0.6),
    PR('pr_sm2', 'u_nurlan', 14, 'Salam! Next.js ilə çox sürətli və müasir görünüşlü sifariş saytı təklif edirəm.', 'Next.js + Tailwind CSS ilə fərdi dizayn, animasiyalı menyu, Stripe test rejimində ödəniş axını, sadə admin panel.', ['Fərdi dizayn', 'Animasiyalı menyu', 'Ödəniş axını (demo)', 'Admin panel'], 'Komponent əsaslı kod, Lighthouse 95+ sürət hədəfi, Figma-da dizayn təsdiqi. Kodu GitHub-da təhvil verirəm.', ['p_sm6', 'p_sm8'], 0.4),
    PR('pr_sm3', 'u_vuqar', 10, 'Salam! Compass-da yeniyəm, amma 12 ildir böyük e-ticarət sistemləri qururam — CV və LinkedIn-də ətraflı var.', 'Əvvəl 30 dəqiqəlik zəng, sonra etibarlı arxitektura: səbət, ödəniş (demo), admin panel; gələcək çatdırılma zonaları üçün genişlənə bilən struktur.', ['Arxitektura planı', 'Səbət və ödəniş (demo)', 'Admin panel', 'Sənədləşmə'], 'Kod icmalı, avtomatik testlər və təhvildən sonra 2 həftə dəstək. Böyük layihələrdəki təcrübəmi kiçik biznesə uyğun sadə formada tətbiq edirəm.', [], 0.2),
  )
  const kamran = db.users.find((u) => u.id === 'u_kamran')
  if (kamran)
    db.proposals.push(
      PR('pr_sm4', 'u_kamran', 9, 'Salam! Kiçik bizneslər üçün mobil uyğun saytlar hazırlayıram.', 'React və WordPress ilə sadə sifariş saytı, səbət və əlaqə forması.', ['Sayt', 'Səbət', 'Əlaqə forması'], 'Kodu səliqəli və sənədləşdirilmiş təhvil verirəm, mobil versiyanı ayrıca test edirəm.', ['p_06'], 0.9, 'viewed'),
    )

  db.notifications.unshift({
    id: 'n_sm1',
    userId: 'u_kamila',
    kind: 'proposal',
    title: 'Smart Match: e-ticarət elanınız üçün 4 müraciət müqayisəyə hazırdır',
    body: 'Sübutlar CV, LinkedIn və portfolio postlarından yığıldı — ən uyğun namizəd ən üstdədir.',
    link: '/jobs/j_sm1',
    read: false,
    createdAt: daysAgo(0.05, now),
  })
  return db
}
