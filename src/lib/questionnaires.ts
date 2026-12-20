/**
 * Kateqoriyaya xas sual mühərriki.
 * Hər şablon müştəriyə yalnız aid olan sualları verir; cavablar strukturlaşdırılmış iş elanına çevrilir.
 * Yeni şablon əlavə etmək üçün TEMPLATES siyahısına element əlavə etmək kifayətdir.
 */
import type { ArtTheme } from '@/config/categories'
import type { DeliveryType, JobRequirement } from '@/types'
import { formatDate, normalize } from './utils'

export type QuestionType = 'single' | 'multi' | 'number' | 'text' | 'textarea' | 'date' | 'budget' | 'location' | 'delivery'

export interface Question {
  id: string
  label: string
  help?: string
  type: QuestionType
  options?: string[]
  placeholder?: string
  required?: boolean
  min?: number
  max?: number
  unit?: string
  showIf?: { id: string; in: string[] }
}

export type Answers = Record<string, unknown>

export interface JobTemplate {
  id: string
  name: string
  description: string
  categoryId: string
  subcategoryId: string
  artTheme: ArtTheme
  defaultDelivery: DeliveryType
  suggestedBudget: [number, number]
  keywords: string[]
  note?: string
  questions: Question[]
  title: (a: Answers) => string
}

const deadline = (label = 'Çatdırılma tarixi nədir?'): Question => ({
  id: 'deadline',
  label,
  type: 'date',
  required: true,
  help: 'Real son tarixi seçin — freelancerlər buna uyğun təklif verəcək.',
})

const budget = (label = 'Büdcəniz nə qədərdir?'): Question => ({
  id: 'budget',
  label,
  type: 'budget',
  required: true,
  unit: 'AZN',
  help: 'Büdcəni siz təyin edirsiniz. Qiymət yarışı yoxdur: freelancerlər bu məbləğlə müraciət edir və yanaşma, keyfiyyət, portfolio ilə seçilir.',
})

const materials = (label = 'Əlavə nümunə və materiallarınız varmı?'): Question => ({
  id: 'materials',
  label,
  type: 'textarea',
  placeholder: 'Nümunə linklər, mövcud fayllar, üslub istəkləri… (istəyə bağlı)',
})

const location = (): Question => ({
  id: 'location',
  label: 'Təxmini məkanınız haradadır?',
  type: 'location',
  required: true,
  help: 'Yalnız şəhər və rayon göstərilir — dəqiq ünvan heç vaxt paylaşılmır.',
})

const s = (v: unknown) => (typeof v === 'string' ? v : '')
const n = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0)

export const TEMPLATES: JobTemplate[] = [
  {
    id: 'presentation',
    name: 'Təqdimat (PowerPoint)',
    description: 'Universitet, konfrans, biznes və hesabat təqdimatları',
    categoryId: 'design',
    subcategoryId: 'presentation-design',
    artTheme: 'slides',
    defaultDelivery: 'online',
    suggestedBudget: [15, 60],
    keywords: ['təqdimat', 'prezentasiya', 'slayd', 'slide', 'powerpoint', 'ppt', 'sunum', 'pitch'],
    note: 'Akademik dürüstlük: freelancer dizayn, struktur və formatlaşdırmada kömək edir. Qiymətləndirilən işin məzmun müəllifliyi sizdə qalmalıdır.',
    questions: [
      { id: 'field', label: 'Hansı sahə üzrə təqdimat istəyirsiniz?', type: 'single', required: true, options: ['Universitet', 'Dərs / Təhsil', 'Özəl şirkət', 'Dövlət qurumu', 'Elmi tədqiqat', 'Konfrans', 'Digər'] },
      { id: 'purpose', label: 'Çıxışınız nə üçün olacaq?', type: 'single', required: true, options: ['Məlumatlandırma', 'Layihə təqdimatı', 'Akademik müdafiə', 'Biznes təklifi', 'Satış və marketinq', 'Hesabat'] },
      { id: 'slides', label: 'Neçə slayd lazımdır?', type: 'number', required: true, min: 1, max: 200, unit: 'slayd', placeholder: 'məs. 15' },
      { id: 'language', label: 'Təqdimatın dili nə olmalıdır?', type: 'single', required: true, options: ['Azərbaycan', 'İngilis', 'Rus', 'Türk', 'İkidilli'] },
      deadline(),
      { id: 'design', label: 'Xüsusi dizayn və animasiya lazımdırmı?', type: 'single', required: true, options: ['Bəli — xüsusi dizayn və animasiya', 'Yalnız xüsusi dizayn', 'Sadə və səliqəli dizayn kifayətdir'] },
      budget(),
      materials(),
    ],
    title: (a) => `${s(a.field) && s(a.field) !== 'Digər' ? `${s(a.field)} üçün ` : ''}${n(a.slides) ? `${n(a.slides)} slaydlıq ` : ''}peşəkar təqdimat`,
  },
  {
    id: 'logo',
    name: 'Loqo dizaynı',
    description: 'Yeni brend, kafe, mağaza və ya layihə üçün loqo',
    categoryId: 'design',
    subcategoryId: 'logo',
    artTheme: 'logo',
    defaultDelivery: 'online',
    suggestedBudget: [40, 200],
    keywords: ['loqo', 'logo', 'brend', 'brendinq', 'emblem'],
    questions: [
      { id: 'brand', label: 'Brendin adı nədir?', type: 'text', required: true, placeholder: 'məs. Narıngül Kafe' },
      { id: 'industry', label: 'Hansı sahədə fəaliyyət göstərirsiniz?', type: 'single', required: true, options: ['Qida və kafe', 'Pərakəndə satış', 'Texnologiya', 'Təhsil', 'Gözəllik', 'QHT / sosial layihə', 'Digər'] },
      { id: 'style', label: 'Hansı üslub sizə yaxındır?', type: 'multi', required: true, options: ['Minimalist', 'Müasir', 'Klassik', 'Əyləncəli', 'Lüks', 'Milli motivlər'] },
      { id: 'colors', label: 'Brend rəngləriniz varmı?', type: 'text', placeholder: 'məs. tünd yaşıl və qızılı (istəyə bağlı)' },
      { id: 'concepts', label: 'Neçə ilkin konsept istəyirsiniz?', type: 'single', required: true, options: ['1 konsept', '2 konsept', '3 konsept'] },
      { id: 'source', label: 'Mənbə fayllar (AI, SVG, PDF) lazımdırmı?', type: 'single', required: true, options: ['Bəli, mənbə fayllar lazımdır', 'Xeyr, PNG kifayətdir'] },
      deadline(),
      budget(),
      materials('Bəyəndiyiniz nümunələr varmı?'),
    ],
    title: (a) => `${s(a.brand) || 'Brend'} üçün loqo dizaynı`,
  },
  {
    id: 'social',
    name: 'Sosial media dizaynı',
    description: 'Post, story və karusel dizaynları, kontent planı',
    categoryId: 'design',
    subcategoryId: 'social-design',
    artTheme: 'social',
    defaultDelivery: 'online',
    suggestedBudget: [30, 150],
    keywords: ['post', 'story', 'stori', 'instagram', 'sosial media', 'smm', 'karusel', 'tiktok', 'canva'],
    questions: [
      { id: 'platforms', label: 'Hansı platformalar üçün?', type: 'multi', required: true, options: ['Instagram', 'Facebook', 'TikTok', 'LinkedIn', 'Telegram'] },
      { id: 'format', label: 'Nə növ dizayn lazımdır?', type: 'multi', required: true, options: ['Post', 'Story', 'Karusel', 'Reels örtüyü', 'Reklam banneri'] },
      { id: 'count', label: 'Neçə ədəd dizayn lazımdır?', type: 'number', required: true, min: 1, max: 200, unit: 'ədəd', placeholder: 'məs. 12' },
      { id: 'colors', label: 'Brend rəngləri və şriftləri varmı?', type: 'text', placeholder: 'məs. #3683FF, Inter şrifti (istəyə bağlı)' },
      { id: 'source', label: 'Redaktə oluna bilən fayl lazımdırmı?', type: 'single', required: true, options: ['Bəli (Canva/Figma/PSD)', 'Xeyr, hazır şəkillər kifayətdir'] },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => `${n(a.count) ? `${n(a.count)} ədəd ` : ''}sosial media dizaynı${Array.isArray(a.platforms) && a.platforms.length ? ` (${(a.platforms as string[]).join(', ')})` : ''}`,
  },
  {
    id: 'website',
    name: 'Veb sayt hazırlanması',
    description: 'Vizit kart sayt, onlayn mağaza, landing page və ya düzəlişlər',
    categoryId: 'tech',
    subcategoryId: 'website',
    artTheme: 'web',
    defaultDelivery: 'online',
    suggestedBudget: [150, 900],
    keywords: ['sayt', 'veb', 'website', 'landing', 'wordpress', 'onlayn mağaza', 'internet mağaza', 'frontend'],
    questions: [
      { id: 'type', label: 'Hansı növ sayt lazımdır?', type: 'single', required: true, options: ['Vizit kart sayt', 'Korporativ sayt', 'Onlayn mağaza', 'Landing page', 'Bloq', 'Mövcud saytda düzəlişlər'] },
      { id: 'pages', label: 'Təxminən neçə səhifə olacaq?', type: 'number', required: true, min: 1, max: 100, unit: 'səhifə', placeholder: 'məs. 5' },
      { id: 'tech', label: 'Tələb olunan texnologiyalar', type: 'multi', options: ['WordPress', 'React', 'HTML/CSS', 'Laravel', 'Fərqi yoxdur'] },
      { id: 'responsive', label: 'Mobil uyğunluq tələbi', type: 'single', required: true, options: ['Mobil və desktop — hər ikisi vacibdir', 'Əsasən desktop'] },
      { id: 'design', label: 'Hazır dizaynınız varmı?', type: 'single', required: true, options: ['Bəli, dizayn hazırdır (Figma/şəkil)', 'Xeyr, dizayn da lazımdır'] },
      { id: 'hosting', label: 'Domen və hostinq vəziyyəti', type: 'single', required: true, options: ['Domen və hostinq var', 'Qurulmasına kömək lazımdır', 'Bilmirəm'] },
      deadline(),
      budget(),
      materials('Nümunə saytlar və ya əlavə qeydlər'),
    ],
    title: (a) => `${s(a.type) || 'Veb sayt'}${n(a.pages) ? ` (${n(a.pages)} səhifə)` : ''}`,
  },
  {
    id: 'excel',
    name: 'Excel işləri',
    description: 'Cədvəllər, formullar, pivot, məlumat daxiletmə',
    categoryId: 'office',
    subcategoryId: 'excel',
    artTheme: 'sheet',
    defaultDelivery: 'online',
    suggestedBudget: [15, 80],
    keywords: ['excel', 'cədvəl', 'formul', 'pivot', 'məlumat daxil', 'data entry', 'xls'],
    questions: [
      { id: 'tasks', label: 'Hansı işlər lazımdır?', type: 'multi', required: true, options: ['Cədvəl formatlaşdırma', 'Formullar', 'Pivot cədvəllər', 'Qrafiklər', 'Məlumat daxiletmə', 'Avtomatlaşdırma (makro)'] },
      { id: 'rows', label: 'Təxminən neçə sətir məlumat var?', type: 'number', min: 1, max: 1000000, unit: 'sətir', placeholder: 'məs. 500' },
      { id: 'ready', label: 'Mənbə fayl hazırdırmı?', type: 'single', required: true, options: ['Bəli, fayl hazırdır', 'Xeyr, məlumatlar kağız/PDF formatındadır', 'Sıfırdan cədvəl lazımdır'] },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => `Excel işi: ${Array.isArray(a.tasks) && a.tasks.length ? (a.tasks as string[]).slice(0, 2).join(', ').toLowerCase() : 'cədvəl hazırlanması'}`,
  },
  {
    id: 'data',
    name: 'Məlumat analizi',
    description: 'Hesabat, dashboard, sorğu nəticələrinin analizi',
    categoryId: 'office',
    subcategoryId: 'data-analysis',
    artTheme: 'data',
    defaultDelivery: 'online',
    suggestedBudget: [60, 300],
    keywords: ['analiz', 'dashboard', 'power bi', 'hesabat', 'statistika', 'sql', 'python', 'sorğu'],
    questions: [
      { id: 'goal', label: 'Analizin məqsədi nədir?', type: 'single', required: true, options: ['Satış hesabatı', 'İdarəetmə dashboard-u', 'Sorğu nəticələri', 'Proqnoz', 'Digər'] },
      { id: 'tools', label: 'Üstünlük verdiyiniz alətlər', type: 'multi', options: ['Excel', 'Power BI', 'Python', 'SQL', 'Fərqi yoxdur'] },
      { id: 'size', label: 'Məlumatın həcmi', type: 'single', required: true, options: ['1 000 sətirdən az', '1 000 – 100 000 sətir', '100 000+ sətir', 'Bilmirəm'] },
      { id: 'output', label: 'Nəticə hansı formatda olsun?', type: 'multi', required: true, options: ['Dashboard', 'PDF hesabat', 'Təqdimat', 'Təmizlənmiş cədvəl'] },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => `${s(a.goal) || 'Məlumat analizi'} — analiz və vizuallaşdırma`,
  },
  {
    id: 'video',
    name: 'Video montaj',
    description: 'Reels, YouTube, reklam və tədbir videoları',
    categoryId: 'video',
    subcategoryId: 'video-editing',
    artTheme: 'video',
    defaultDelivery: 'online',
    suggestedBudget: [25, 200],
    keywords: ['video', 'montaj', 'reels', 'tiktok', 'youtube', 'çarx', 'klip'],
    questions: [
      { id: 'type', label: 'Hansı növ video?', type: 'single', required: true, options: ['Reels / TikTok', 'YouTube video', 'Reklam çarxı', 'Tədbir videosu', 'Təqdimat videosu'] },
      { id: 'duration', label: 'Hazır videonun müddəti', type: 'single', required: true, options: ['60 saniyəyə qədər', '1–5 dəqiqə', '5–15 dəqiqə', '15 dəqiqədən çox'] },
      { id: 'footage', label: 'Xam görüntülər hazırdırmı?', type: 'single', required: true, options: ['Bəli, hazırdır', 'Qismən', 'Xeyr, çəkiliş də lazımdır'] },
      { id: 'extras', label: 'Əlavələr', type: 'multi', options: ['Subtitr', 'Musiqi', 'Rəng korreksiyası', 'Motion qrafika', 'Səs təmizləmə'] },
      { id: 'format', label: 'Format', type: 'single', required: true, options: ['Şaquli 9:16', 'Üfüqi 16:9', 'Kvadrat 1:1'] },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => `${s(a.type) || 'Video'} montajı`,
  },
  {
    id: 'translation',
    name: 'Tərcümə',
    description: 'Sənəd, sayt, akademik və marketinq mətnləri',
    categoryId: 'translation',
    subcategoryId: 'translation',
    artTheme: 'translate',
    defaultDelivery: 'online',
    suggestedBudget: [20, 120],
    keywords: ['tərcümə', 'translate', 'çevirmək', 'tercume', 'lokalizasiya', 'korrektura'],
    questions: [
      { id: 'from', label: 'Mənbə dil', type: 'single', required: true, options: ['Azərbaycan', 'İngilis', 'Rus', 'Türk', 'Alman', 'Digər'] },
      { id: 'to', label: 'Hədəf dil', type: 'single', required: true, options: ['İngilis', 'Azərbaycan', 'Rus', 'Türk', 'Alman', 'Digər'] },
      { id: 'words', label: 'Təxminən neçə söz?', type: 'number', required: true, min: 1, max: 500000, unit: 'söz', placeholder: 'məs. 2000' },
      { id: 'content', label: 'Mətnin növü', type: 'single', required: true, options: ['Rəsmi sənəd', 'Akademik mətn', 'Texniki mətn', 'Marketinq', 'Sayt kontenti', 'Menyu / kataloq'] },
      { id: 'formatting', label: 'Formatlaşdırma tələbləri', type: 'single', required: true, options: ['Orijinal formatı saxlamaq lazımdır', 'Sadə mətn kifayətdir'] },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => `${s(a.from) || 'Mətn'} → ${s(a.to) || 'hədəf dil'} tərcümə${n(a.words) ? ` (${n(a.words)} söz)` : ''}`,
  },
  {
    id: 'tutoring',
    name: 'Fərdi dərs',
    description: 'Riyaziyyat, dil, proqramlaşdırma dərsləri',
    categoryId: 'education',
    subcategoryId: 'tutoring',
    artTheme: 'tutor',
    defaultDelivery: 'online',
    suggestedBudget: [10, 30],
    keywords: ['dərs', 'repetitor', 'müəllim', 'kurs', 'ielts', 'riyaziyyat', 'hazırlıq'],
    note: 'Dərs, izah və öyrənmə dəstəyi göstərilir. Başqasının əvəzinə imtahan, test və ya qiymətləndirilən tapşırıq yerinə yetirilmir.',
    questions: [
      { id: 'subject', label: 'Hansı fənn?', type: 'single', required: true, options: ['Riyaziyyat', 'İngilis dili', 'Proqramlaşdırma', 'Fizika', 'Rus dili', 'Digər'] },
      { id: 'level', label: 'Səviyyə', type: 'single', required: true, options: ['Məktəb', 'Abituriyent', 'Universitet', 'Peşəkar', 'Başlanğıc'] },
      { id: 'format', label: 'Dərs formatı', type: 'single', required: true, options: ['Onlayn', 'Əyani'] },
      { id: 'location', label: 'Təxmini məkanınız (əyani dərs üçün)', type: 'location', showIf: { id: 'format', in: ['Əyani'] } },
      { id: 'perWeek', label: 'Həftədə neçə dərs?', type: 'number', required: true, min: 1, max: 14, unit: 'dərs', placeholder: 'məs. 2' },
      deadline('Nə vaxt başlamaq istəyirsiniz?'),
      budget('Bir dərs üçün büdcəniz'),
    ],
    title: (a) => `${s(a.subject) || 'Fənn'} üzrə fərdi dərs (${(s(a.level) || 'səviyyə').toLowerCase()})`,
  },
  {
    id: 'cake',
    name: 'Tort və şirniyyat',
    description: 'Ad günü, toy və bayram tortları, kapkeyklər',
    categoryId: 'local',
    subcategoryId: 'cakes',
    artTheme: 'cake',
    defaultDelivery: 'pickup',
    suggestedBudget: [40, 150],
    keywords: ['tort', 'pasta', 'şirniyyat', 'kapkeyk', 'paxlava', 'şəkərbura', 'desert', 'ad günü'],
    questions: [
      { id: 'product', label: 'Hansı məhsul?', type: 'single', required: true, options: ['Ad günü tortu', 'Toy / nişan tortu', 'Kapkeyk dəsti', 'Milli şirniyyat qutusu', 'Digər'] },
      { id: 'quantity', label: 'Neçə nəfərlik / neçə ədəd?', type: 'number', required: true, min: 1, max: 1000, unit: 'nəfər/ədəd', placeholder: 'məs. 20' },
      { id: 'delivery', label: 'Götürmə və ya çatdırılma?', type: 'delivery', required: true, options: ['pickup', 'localdelivery'] },
      deadline('Hansı tarixə lazımdır?'),
      { id: 'allergies', label: 'Allergiya və ya pəhriz qeydləri', type: 'textarea', placeholder: 'məs. qozsuz, şəkəri az (istəyə bağlı)' },
      location(),
      budget(),
      materials('Dizayn istəkləri (rəng, yazı, nümunə şəkil)'),
    ],
    title: (a) => `${s(a.product) || 'Tort'}${n(a.quantity) ? ` — ${n(a.quantity)} nəfərlik` : ''}`,
  },
  {
    id: 'handmade',
    name: 'Əl işləri və hədiyyələr',
    description: 'Hədiyyə qutuları, şamlar, toxuma və dekor',
    categoryId: 'local',
    subcategoryId: 'handmade',
    artTheme: 'gift',
    defaultDelivery: 'localdelivery',
    suggestedBudget: [20, 120],
    keywords: ['əl işi', 'hədiyyə', 'şam', 'toxuma', 'suvenir', 'hədiyyə qutusu'],
    questions: [
      { id: 'product', label: 'Hansı məhsul?', type: 'single', required: true, options: ['Hədiyyə qutusu', 'Ətirli şamlar', 'Toxuma məmulat', 'Ev dekoru', 'Korporativ suvenir', 'Digər'] },
      { id: 'quantity', label: 'Neçə ədəd?', type: 'number', required: true, min: 1, max: 1000, unit: 'ədəd', placeholder: 'məs. 10' },
      { id: 'personal', label: 'Fərdiləşdirmə (ad, loqo, yazı)', type: 'text', placeholder: 'istəyə bağlı' },
      { id: 'delivery', label: 'Götürmə və ya çatdırılma?', type: 'delivery', required: true, options: ['pickup', 'localdelivery'] },
      deadline('Hansı tarixə lazımdır?'),
      location(),
      budget(),
    ],
    title: (a) => `${s(a.product) || 'Əl işi'}${n(a.quantity) ? ` — ${n(a.quantity)} ədəd` : ''}`,
  },
  {
    id: 'photography',
    name: 'Foto çəkiliş',
    description: 'Məhsul, portret, tədbir və ailə çəkilişləri',
    categoryId: 'video',
    subcategoryId: 'photography',
    artTheme: 'photo',
    defaultDelivery: 'inperson',
    suggestedBudget: [60, 300],
    keywords: ['foto', 'fotoqraf', 'çəkiliş', 'fotosessiya', 'məhsul fotosu'],
    questions: [
      { id: 'type', label: 'Çəkilişin növü', type: 'single', required: true, options: ['Məhsul çəkilişi', 'Portret', 'Tədbir', 'Ailə', 'Daşınmaz əmlak'] },
      { id: 'place', label: 'Çəkiliş harada olacaq?', type: 'single', required: true, options: ['Fotoqrafın studiyasında', 'Mənim məkanımda', 'Açıq havada'] },
      { id: 'hours', label: 'Təxmini müddət', type: 'number', required: true, min: 1, max: 24, unit: 'saat', placeholder: 'məs. 2' },
      { id: 'photos', label: 'Neçə hazır foto lazımdır?', type: 'number', min: 1, max: 1000, unit: 'foto', placeholder: 'məs. 30' },
      { id: 'retouch', label: 'Retuş lazımdırmı?', type: 'single', required: true, options: ['Bəli, peşəkar retuş', 'Yalnız rəng korreksiyası', 'Xeyr'] },
      deadline('Çəkiliş tarixi'),
      location(),
      budget(),
    ],
    title: (a) => `${s(a.type) || 'Foto'} çəkilişi${n(a.photos) ? ` (${n(a.photos)} foto)` : ''}`,
  },
  {
    id: 'local',
    name: 'Yerli xidmət',
    description: 'Tədbir dekoru, çap və digər əyani xidmətlər',
    categoryId: 'local',
    subcategoryId: 'event-decor',
    artTheme: 'event',
    defaultDelivery: 'inperson',
    suggestedBudget: [50, 300],
    keywords: ['dekor', 'bəzək', 'şar', 'tədbir', 'çap', 'vizit kart', 'flayer'],
    questions: [
      { id: 'type', label: 'Hansı xidmət lazımdır?', type: 'single', required: true, options: ['Tədbir dekorasiyası', 'Çap işləri', 'Quraşdırma / yığma', 'Digər'] },
      { id: 'details', label: 'Qısa izah', type: 'textarea', required: true, placeholder: 'məs. 30 nəfərlik ad günü üçün şar və masa dekoru' },
      { id: 'delivery', label: 'Xidmət necə göstəriləcək?', type: 'delivery', required: true, options: ['inperson', 'localdelivery', 'pickup'] },
      deadline('Hansı tarixə lazımdır?'),
      location(),
      budget(),
    ],
    title: (a) => `${s(a.type) || 'Yerli xidmət'}`,
  },
  {
    id: 'generic',
    name: 'Digər tapşırıq',
    description: 'Siyahıda olmayan istənilən iş',
    categoryId: 'marketing',
    subcategoryId: 'digital-marketing',
    artTheme: 'marketing',
    defaultDelivery: 'online',
    suggestedBudget: [20, 200],
    keywords: [],
    questions: [
      { id: 'summary', label: 'Qısaca nə lazımdır?', type: 'text', required: true, placeholder: 'məs. Word sənədinin formatlaşdırılması' },
      { id: 'details', label: 'Ətraflı izah', type: 'textarea', required: true, placeholder: 'Nəticədə nə almaq istəyirsiniz? Hansı fayl formatında?' },
      { id: 'mode', label: 'İş onlayn, yoxsa yerində görüləcək?', type: 'single', required: true, options: ['Onlayn', 'Yerində (əyani)'] },
      { id: 'location', label: 'Təxmini məkanınız', type: 'location', showIf: { id: 'mode', in: ['Yerində (əyani)'] } },
      deadline(),
      budget(),
      materials(),
    ],
    title: (a) => s(a.summary) || 'Fərdi tapşırıq',
  },
]

export function getTemplate(id?: string): JobTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[TEMPLATES.length - 1]
}

export function visibleQuestions(t: JobTemplate, a: Answers): Question[] {
  return t.questions.filter((q) => {
    if (!q.showIf) return true
    const v = a[q.showIf.id]
    return typeof v === 'string' && q.showIf.in.includes(v)
  })
}

export const DELIVERY_OPTION_LABEL: Record<string, string> = {
  pickup: 'Özüm götürəcəyəm',
  localdelivery: 'Satıcı çatdırsın (yerli)',
  inperson: 'Əyani — mənim məkanımda',
  online: 'Onlayn',
}

export function formatAnswer(q: Question, v: unknown): string {
  if (v === undefined || v === null || v === '') return ''
  switch (q.type) {
    case 'multi':
      return Array.isArray(v) ? v.join(', ') : String(v)
    case 'number':
      return `${v}${q.unit ? ` ${q.unit}` : ''}`
    case 'date':
      return formatDate(String(v), true)
    case 'budget':
      return typeof v === 'number' && v > 0 ? `${v} AZN` : ''
    case 'location': {
      const l = v as { city?: string; district?: string }
      return [l.city, l.district].filter(Boolean).join(', ')
    }
    case 'delivery':
      return DELIVERY_OPTION_LABEL[String(v)] ?? String(v)
    default:
      return String(v)
  }
}

export function isAnswered(q: Question, v: unknown): boolean {
  if (q.type === 'multi') return Array.isArray(v) && v.length > 0
  if (q.type === 'budget') return typeof v === 'number' && v > 0
  if (q.type === 'location') return Boolean((v as { city?: string } | undefined)?.city)
  if (q.type === 'number') return typeof v === 'number' && v > 0
  return v !== undefined && v !== null && String(v).trim() !== ''
}

export function buildRequirements(t: JobTemplate, a: Answers): JobRequirement[] {
  return visibleQuestions(t, a)
    .filter((q) => !['budget', 'materials'].includes(q.id))
    .map((q) => ({ questionId: q.id, label: q.label.replace(/\?$/, ''), value: formatAnswer(q, a[q.id]) }))
    .filter((r) => r.value)
}

export function buildDescription(t: JobTemplate, a: Answers): string {
  const lines = [`${t.name} üzrə sifariş. Ətraflı tələblər:`, '']
  for (const r of buildRequirements(t, a)) lines.push(`• ${r.label}: ${r.value}`)
  const m = typeof a.materials === 'string' ? a.materials.trim() : ''
  if (m) lines.push('', `Əlavə qeydlər: ${m}`)
  if (t.note) lines.push('', t.note)
  return lines.join('\n')
}

/** Sərbəst mətndən uyğun şablonu və bəzi dəyərləri müəyyənləşdirir (AI köməkçisi də istifadə edir) */
export function detectTemplate(text: string): { template?: JobTemplate; answers: Answers; score: number } {
  const t = normalize(text)
  let best: JobTemplate | undefined
  let bestScore = 0
  for (const tpl of TEMPLATES) {
    let sc = 0
    for (const k of tpl.keywords) if (t.includes(normalize(k))) sc += k.length > 5 ? 2 : 1.5
    if (sc > bestScore) {
      bestScore = sc
      best = tpl
    }
  }
  const answers: Answers = {}
  const num = t.match(/(\d{1,4})\s*(slayd|slide|sehife|post|soz|nefer|ededd?|foto|deq)/)
  if (best && num) {
    const value = Number(num[1])
    const map: Record<string, string> = { presentation: 'slides', social: 'count', translation: 'words', cake: 'quantity', handmade: 'quantity', website: 'pages', photography: 'photos' }
    const key = map[best.id]
    if (key) answers[key] = value
  }
  if (best?.id === 'presentation') {
    if (t.includes('universitet') || t.includes('tələbə') || t.includes('telebe')) answers.field = 'Universitet'
    else if (t.includes('konfrans')) answers.field = 'Konfrans'
    else if (t.includes('sirket') || t.includes('biznes')) answers.field = 'Özəl şirkət'
    if (t.includes('ingilis')) answers.language = 'İngilis'
    else if (t.includes('rus')) answers.language = 'Rus'
    else if (t.includes('azerbaycan')) answers.language = 'Azərbaycan'
  }
  return { template: bestScore > 0 ? best : undefined, answers, score: bestScore }
}
