/**
 * Bacarıq lüğəti: sərbəst mətndəki ifadələri ("ppt edirəm", "Canva bilirəm") vahid bacarıqlara çevirir.
 * Uyğunlaşdırma, CV, onboarding və DMA analitikası eyni lüğətdən istifadə edir.
 */
import { normalize } from './utils'

export interface SkillDef {
  id: string
  name: string
  aliases: string[]
  categoryId: string
  subcategoryId: string
  /** Boşluq bağlayıcı üçün qısa öyrənmə tövsiyəsi */
  course: string
  /** Bazar qiyməti yoxdursa istifadə olunan ehtiyat aralıq (AZN) */
  price: [number, number]
  /** "Orta rəqəmsal bacarıq" — yüksək İT tələb etmir */
  entry?: boolean
  /** Eyni bacarıqla təklif edilə bilən ikinci xidmət (məs. rus dili → dərs) */
  extra?: string
}

export const SKILLS: SkillDef[] = [
  { id: 'excel', name: 'Excel', aliases: ['excel', 'cədvəl', 'formul', 'pivot', 'eksel', 'spreadsheet', 'formulas'], categoryId: 'office', subcategoryId: 'excel', course: 'Excel: formullar və pivot — 3 saatlıq mini-dərs', price: [15, 60], entry: true },
  { id: 'powerpoint', name: 'PowerPoint / təqdimat', aliases: ['powerpoint', 'ppt', 'slayd', 'təqdimat', 'prezentasiya', 'presentation', 'slides', 'pitch deck'], categoryId: 'design', subcategoryId: 'presentation-design', course: '"Bir slayd — bir fikir": təqdimat dizaynı — 2 saat', price: [20, 70], entry: true },
  { id: 'word', name: 'Word sənədləri', aliases: ['word', 'sənəd tərtibatı', 'referat tərtibatı', 'word document', 'document formatting'], categoryId: 'office', subcategoryId: 'word', course: 'Word: peşəkar sənəd tərtibatı — 1 saat', price: [10, 35], entry: true },
  { id: 'canva', name: 'Canva', aliases: ['canva'], categoryId: 'design', subcategoryId: 'canva', course: 'Canva ilə brend dizaynı — 2 saat', price: [10, 40], entry: true },
  { id: 'graphic-design', name: 'Qrafik dizayn', aliases: ['dizayn', 'photoshop', 'illustrator', 'qrafik', 'poster', 'banner', 'graphic design', 'flyer'], categoryId: 'design', subcategoryId: 'poster', course: 'Kompozisiya və rəng — 4 saatlıq praktikum', price: [20, 80] },
  { id: 'logo', name: 'Loqo və brendinq', aliases: ['loqo', 'logo', 'brend', 'brendinq', 'branding', 'brand identity'], categoryId: 'design', subcategoryId: 'logo', course: 'Loqo dizaynının əsasları — 3 saat', price: [40, 150] },
  { id: 'figma', name: 'Figma / UI dizayn', aliases: ['figma', 'ui', 'ux', 'interfeys', 'ui design', 'ux design', 'interface design'], categoryId: 'design', subcategoryId: 'uiux', course: 'Figma ilə ilk mobil ekran — 3 saat', price: [50, 200] },
  { id: 'smm', name: 'SMM / sosial media', aliases: ['smm', 'sosial media', 'instagram', 'tiktok', 'facebook', 'kontent', 'social media', 'content plan'], categoryId: 'marketing', subcategoryId: 'smm', course: 'Instagram üçün kontent planı — 2 saat', price: [30, 150], entry: true },
  { id: 'copywriting', name: 'Mətn yazarlığı', aliases: ['mətn yaz', 'kopirayt', 'copywriting', 'məqalə', 'bloq', 'yazı yaz', 'copywriter', 'blog post', 'article writing'], categoryId: 'marketing', subcategoryId: 'copywriting', course: 'Satış mətni yazmaq — 2 saat', price: [15, 60], entry: true },
  { id: 'video-editing', name: 'Video montaj', aliases: ['montaj', 'video', 'reels', 'capcut', 'premiere', 'video editing', 'video editor'], categoryId: 'video', subcategoryId: 'video-editing', course: 'CapCut ilə Reels montajı — 2 saat', price: [20, 90] },
  { id: 'photography', name: 'Fotoqrafiya', aliases: ['foto', 'fotoqraf', 'çəkiliş', 'şəkil çək', 'photography', 'photographer', 'photo shoot', 'product photos'], categoryId: 'video', subcategoryId: 'photography', course: 'Məhsul fotoqrafiyası telefonla — 2 saat', price: [30, 120] },
  { id: 'translation', name: 'Tərcümə (EN/RU ↔ AZ)', aliases: ['tərcümə', 'tərcüməçi', 'translate', 'translation', 'translator'], categoryId: 'translation', subcategoryId: 'translation', course: 'Peşəkar tərcümə: terminologiya və redaktə — 2 saat', price: [10, 50], entry: true },
  { id: 'english', name: 'İngilis dili', aliases: ['ingilis', 'english', 'ingiliscə', 'ielts', 'toefl'], categoryId: 'translation', subcategoryId: 'translation', course: 'İşgüzar ingilis dili — 10 dərslik kurs', price: [10, 50], entry: true, extra: 'english-lessons' },
  { id: 'russian', name: 'Rus dili', aliases: ['rus dili', 'rusca', 'russian', 'rusca bilirəm'], categoryId: 'translation', subcategoryId: 'translation', course: 'İşgüzar rus dili — 10 dərslik kurs', price: [10, 45], entry: true, extra: 'russian-lessons' },
  { id: 'english-lessons', name: 'İngilis dili dərsləri', aliases: ['ingilis dili dərs', 'ingilis dili öyrəd', 'speaking club', 'english lessons', 'english teacher', 'teach english'], categoryId: 'education', subcategoryId: 'english', course: 'Onlayn danışıq dərsi necə keçilir — 1 saat', price: [8, 25], entry: true },
  { id: 'russian-lessons', name: 'Rus dili dərsləri', aliases: ['rus dili dərs', 'rus dili öyrəd', 'rusca dərs', 'russian lessons', 'teach russian'], categoryId: 'education', subcategoryId: 'language-learning', course: 'Onlayn danışıq dərsi necə keçilir — 1 saat', price: [8, 25], entry: true },
  { id: 'tutoring', name: 'Repetitorluq', aliases: ['dərs', 'repetitor', 'riyaziyyat', 'fizika', 'kimya', 'müəllim', 'tutor', 'lesson', 'maths', 'math ', 'physics'], categoryId: 'education', subcategoryId: 'tutoring', course: 'Onlayn dərs metodikası — 2 saat', price: [10, 30], entry: true },
  { id: 'web', name: 'Veb sayt', aliases: ['sayt', 'html', 'css', 'wordpress', 'veb', 'landing'], categoryId: 'tech', subcategoryId: 'website', course: 'İlk landing səhifəsi — 4 saat', price: [80, 400] },
  { id: 'javascript', name: 'JavaScript / React', aliases: ['react', 'javascript', 'frontend', ' js '], categoryId: 'tech', subcategoryId: 'javascript', course: 'React əsasları — 6 saat', price: [80, 350] },
  { id: 'python', name: 'Python', aliases: ['python', 'avtomatlaşdırma', 'bot'], categoryId: 'tech', subcategoryId: 'python', course: 'Python ilə avtomatlaşdırma — 5 saat', price: [50, 250] },
  { id: 'data-entry', name: 'Məlumat daxiletmə', aliases: ['məlumat daxil', 'data entry', 'daxiletmə', 'yazı yığ', 'operator', 'data-entry'], categoryId: 'office', subcategoryId: 'data-entry', course: 'Sürətli və dəqiq məlumat daxiletmə — 1 saat', price: [10, 30], entry: true },
  { id: 'customer-support', name: 'Müştəri dəstəyi', aliases: ['müştəri xidmət', 'müştəri dəstə', 'call', 'zəng mərkəz', 'çat dəstəyi', 'customer support', 'customer service', 'support agent', 'live chat'], categoryId: 'office', subcategoryId: 'data-entry', course: 'Onlayn müştəri xidməti standartları — 2 saat', price: [300, 700], entry: true },
  { id: 'data-analysis', name: 'Məlumat analizi', aliases: ['analiz', 'power bi', 'statistika', 'dashboard', 'data analysis', 'analytics', 'data analyst'], categoryId: 'office', subcategoryId: 'data-analysis', course: 'Power BI ilə ilk hesabat — 4 saat', price: [40, 200] },
  { id: 'accounting', name: 'Mühasibat', aliases: ['mühasib', '1c', 'balans', 'uçot', 'accounting', 'bookkeeping'], categoryId: 'office', subcategoryId: 'excel', course: 'Kiçik biznes üçün mühasibat — 4 saat', price: [50, 200] },
  { id: 'transcription', name: 'Transkripsiya', aliases: ['transkripsiya', 'səs yazısı', 'deşifrə', 'subtitr', 'transcription', 'transcribe', 'subtitles'], categoryId: 'ai-data', subcategoryId: 'transcription', course: 'Azərbaycan dilində transkripsiya standartı — 1 saat', price: [8, 30], entry: true },
  { id: 'data-labeling', name: 'Məlumat etiketləmə', aliases: ['etiketləmə', 'annotasiya', 'labeling', 'labelling', 'annotation'], categoryId: 'ai-data', subcategoryId: 'data-labeling', course: 'AI üçün məlumat etiketləmə — 1 saat', price: [8, 30], entry: true },
  { id: 'baking', name: 'Tort və şirniyyat', aliases: ['tort', 'şirniyyat', 'paxlava', 'şəkərbura', 'qənnadı', 'kekс', 'peçenye', 'kapkeyk', 'cake', 'dessert', 'pastry', 'cupcake', 'baking', 'bake '], categoryId: 'local', subcategoryId: 'cakes', course: 'Ev mətbəxi üçün sanitariya və qiymətləndirmə — 1 saat', price: [25, 90], entry: true },
  { id: 'home-cooking', name: 'Ev yeməkləri', aliases: ['yemək bişir', 'ev yeməy', 'ev yeməkləri', 'dolma', 'plov', 'qutab', 'kətə', 'catering', 'aşpaz', 'bişirirəm', 'home cooking', 'home meals', 'cooking', 'office lunch'], categoryId: 'local', subcategoryId: 'home-food', course: 'Ev mətbəxindən sifarişə: gigiyena, qablaşdırma, qiymət — 1 saat', price: [15, 80], entry: true },
  { id: 'handmade', name: 'Əl işi və toxuculuq', aliases: ['əl işi', 'tikiş', 'toxu', 'hörmə', 'hörür', 'hədiyyə', 'şam', 'sabun', 'xalça', 'naxış', 'tikirəm', 'handmade', 'knitting', 'knit ', 'gift box', 'candle', 'crafts'], categoryId: 'local', subcategoryId: 'handmade', course: 'Əl işini onlayn satmaq — 1 saat', price: [15, 60], entry: true },
]

const BY_ID = new Map(SKILLS.map((s) => [s.id, s]))

export function skillById(id: string): SkillDef | undefined {
  return BY_ID.get(id)
}

export function skillName(id: string): string {
  return BY_ID.get(id)?.name ?? id
}

/** Mətndə keçən bacarıqları tapır (sərbəst mətn, CV, profil bacarıqları) */
export function detectSkills(text: string): string[] {
  const t = ` ${normalize(text)} `
  const found: string[] = []
  for (const s of SKILLS) {
    if (s.aliases.some((a) => t.includes(normalize(a)))) found.push(s.id)
  }
  return found
}

/** İstifadəçinin bacarıq siyahısını (sərbəst yazılmış) vahid ID-lərə çevirir */
export function normalizeSkillList(list: string[]): string[] {
  const out = new Set<string>()
  for (const raw of list) for (const id of detectSkills(raw)) out.add(id)
  return [...out]
}

export function skillsForCategory(categoryId: string): SkillDef[] {
  return SKILLS.filter((s) => s.categoryId === categoryId)
}
