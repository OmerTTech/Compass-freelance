/**
 * İerarxik kateqoriya sistemi. Yeni kateqoriya əlavə etmək üçün sadəcə bu siyahıya element əlavə edin.
 * artTheme — demo örtük şəkillərinin mövzusu; templateId — iş elanı sual şablonu.
 */
export type ArtTheme =
  | 'slides'
  | 'logo'
  | 'social'
  | 'print'
  | 'web'
  | 'code'
  | 'sheet'
  | 'data'
  | 'document'
  | 'tutor'
  | 'translate'
  | 'video'
  | 'photo'
  | 'cake'
  | 'gift'
  | 'event'
  | 'marketing'

export type CategoryIcon =
  | 'palette'
  | 'code'
  | 'sheet'
  | 'cap'
  | 'video'
  | 'megaphone'
  | 'store'
  | 'languages'
  | 'sparkles'

export interface Subcategory {
  id: string
  name: string
  artTheme: ArtTheme
  templateId: string
  keywords?: string[]
}

export interface Category {
  id: string
  name: string
  short: string
  icon: CategoryIcon
  description: string
  subcategories: Subcategory[]
}

export const CATEGORIES: Category[] = [
  {
    id: 'design',
    name: 'Qrafik dizayn',
    short: 'Dizayn',
    icon: 'palette',
    description: 'Loqo, sosial media, təqdimat, poster və UI/UX dizaynı',
    subcategories: [
      { id: 'logo', name: 'Loqo dizaynı', artTheme: 'logo', templateId: 'logo', keywords: ['loqo', 'logo', 'brend', 'brendinq'] },
      { id: 'social-design', name: 'Sosial media dizaynı', artTheme: 'social', templateId: 'social', keywords: ['post', 'instagram', 'stori', 'story', 'sosial'] },
      { id: 'presentation-design', name: 'Təqdimat dizaynı', artTheme: 'slides', templateId: 'presentation', keywords: ['təqdimat', 'slayd', 'prezentasiya', 'powerpoint', 'ppt'] },
      { id: 'poster', name: 'Poster dizaynı', artTheme: 'print', templateId: 'generic', keywords: ['poster', 'afişa'] },
      { id: 'banner', name: 'Banner dizaynı', artTheme: 'print', templateId: 'generic', keywords: ['banner', 'reklam lövhəsi'] },
      { id: 'uiux', name: 'UI/UX dizayn', artTheme: 'web', templateId: 'website', keywords: ['ui', 'ux', 'figma', 'interfeys'] },
      { id: 'illustration', name: 'İllüstrasiya', artTheme: 'logo', templateId: 'generic', keywords: ['illüstrasiya', 'rəsm'] },
      { id: 'canva', name: 'Canva dizaynı', artTheme: 'social', templateId: 'social', keywords: ['canva'] },
    ],
  },
  {
    id: 'tech',
    name: 'Proqramlaşdırma və texnologiya',
    short: 'Texnologiya',
    icon: 'code',
    description: 'Veb saytlar, frontend, backend, WordPress, Python və SQL',
    subcategories: [
      { id: 'website', name: 'Veb saytlar', artTheme: 'web', templateId: 'website', keywords: ['sayt', 'veb', 'website', 'landing'] },
      { id: 'frontend', name: 'Frontend', artTheme: 'web', templateId: 'website', keywords: ['react', 'frontend', 'html', 'css'] },
      { id: 'backend', name: 'Backend', artTheme: 'code', templateId: 'website', keywords: ['backend', 'api', 'server'] },
      { id: 'wordpress', name: 'WordPress', artTheme: 'web', templateId: 'website', keywords: ['wordpress', 'wp'] },
      { id: 'python', name: 'Python', artTheme: 'code', templateId: 'generic', keywords: ['python', 'skript', 'bot'] },
      { id: 'javascript', name: 'JavaScript', artTheme: 'code', templateId: 'generic', keywords: ['javascript', 'js'] },
      { id: 'sql', name: 'SQL və verilənlər bazası', artTheme: 'data', templateId: 'data', keywords: ['sql', 'baza', 'database'] },
      { id: 'tech-support', name: 'Texniki dəstək', artTheme: 'code', templateId: 'generic', keywords: ['texniki', 'kompüter', 'quraşdırma'] },
    ],
  },
  {
    id: 'office',
    name: 'Ofis və məlumat',
    short: 'Ofis',
    icon: 'sheet',
    description: 'Excel, PowerPoint, Word, Power BI, məlumat daxiletmə və analiz',
    subcategories: [
      { id: 'excel', name: 'Excel', artTheme: 'sheet', templateId: 'excel', keywords: ['excel', 'cədvəl', 'formul', 'pivot'] },
      { id: 'powerpoint', name: 'PowerPoint', artTheme: 'slides', templateId: 'presentation', keywords: ['powerpoint', 'ppt', 'slayd'] },
      { id: 'word', name: 'Word sənədləri', artTheme: 'document', templateId: 'generic', keywords: ['word', 'sənəd'] },
      { id: 'powerbi', name: 'Power BI', artTheme: 'data', templateId: 'data', keywords: ['power bi', 'dashboard', 'hesabat'] },
      { id: 'data-entry', name: 'Məlumat daxiletmə', artTheme: 'sheet', templateId: 'excel', keywords: ['məlumat daxil', 'data entry', 'daxiletmə'] },
      { id: 'data-cleaning', name: 'Məlumatların təmizlənməsi', artTheme: 'sheet', templateId: 'excel', keywords: ['təmizləmə', 'cleaning'] },
      { id: 'data-analysis', name: 'Məlumat analizi', artTheme: 'data', templateId: 'data', keywords: ['analiz', 'analitika', 'statistika'] },
      { id: 'doc-format', name: 'Sənəd formatlaşdırma', artTheme: 'document', templateId: 'generic', keywords: ['format', 'formatlaşdırma', 'tərtibat'] },
    ],
  },
  {
    id: 'translation',
    name: 'Tərcümə və dil',
    short: 'Tərcümə',
    icon: 'languages',
    description: 'Yazılı tərcümə, lokalizasiya, redaktə və korrektura',
    subcategories: [
      { id: 'translation', name: 'Yazılı tərcümə', artTheme: 'translate', templateId: 'translation', keywords: ['tərcümə', 'translate', 'ingilis', 'rus'] },
      { id: 'localization', name: 'Sayt və tətbiq lokalizasiyası', artTheme: 'translate', templateId: 'translation', keywords: ['lokalizasiya'] },
      { id: 'proofreading', name: 'Redaktə və korrektura', artTheme: 'document', templateId: 'translation', keywords: ['redaktə', 'korrektura', 'qrammatika'] },
    ],
  },
  {
    id: 'education',
    name: 'Təhsil',
    short: 'Təhsil',
    icon: 'cap',
    description: 'Fərdi dərslər, riyaziyyat, ingilis dili, proqramlaşdırma dərsləri',
    subcategories: [
      { id: 'tutoring', name: 'Fərdi dərs', artTheme: 'tutor', templateId: 'tutoring', keywords: ['dərs', 'repetitor', 'müəllim'] },
      { id: 'math', name: 'Riyaziyyat', artTheme: 'tutor', templateId: 'tutoring', keywords: ['riyaziyyat', 'math'] },
      { id: 'english', name: 'İngilis dili', artTheme: 'translate', templateId: 'tutoring', keywords: ['ingilis dili', 'ielts', 'english'] },
      { id: 'programming-lessons', name: 'Proqramlaşdırma dərsləri', artTheme: 'code', templateId: 'tutoring', keywords: ['proqramlaşdırma dərsi', 'kodlaşdırma'] },
      { id: 'academic-support', name: 'Akademik dəstək', artTheme: 'document', templateId: 'generic', keywords: ['akademik', 'mənbə', 'formatlaşdırma'] },
      { id: 'language-learning', name: 'Dil öyrənmə', artTheme: 'translate', templateId: 'tutoring', keywords: ['dil kursu', 'danışıq'] },
    ],
  },
  {
    id: 'video',
    name: 'Video və fotoqrafiya',
    short: 'Video və foto',
    icon: 'video',
    description: 'Video montaj, Reels, foto çəkiliş, retuş və motion qrafika',
    subcategories: [
      { id: 'video-editing', name: 'Video montaj', artTheme: 'video', templateId: 'video', keywords: ['video', 'montaj'] },
      { id: 'reels', name: 'Reels montajı', artTheme: 'video', templateId: 'video', keywords: ['reels', 'tiktok', 'shorts'] },
      { id: 'photography', name: 'Fotoqrafiya', artTheme: 'photo', templateId: 'photography', keywords: ['foto', 'fotoqraf', 'çəkiliş'] },
      { id: 'retouch', name: 'Foto retuş', artTheme: 'photo', templateId: 'generic', keywords: ['retuş', 'photoshop'] },
      { id: 'product-photo', name: 'Məhsul fotoqrafiyası', artTheme: 'photo', templateId: 'photography', keywords: ['məhsul fotosu', 'katalog'] },
      { id: 'motion', name: 'Motion qrafika', artTheme: 'video', templateId: 'video', keywords: ['motion', 'animasiya'] },
    ],
  },
  {
    id: 'marketing',
    name: 'Biznes və marketinq',
    short: 'Marketinq',
    icon: 'megaphone',
    description: 'SMM, kontent, kopiraytinq, rəqəmsal marketinq və araşdırma',
    subcategories: [
      { id: 'smm', name: 'Sosial media idarəetməsi', artTheme: 'social', templateId: 'social', keywords: ['smm', 'sosial media', 'instagram səhifə'] },
      { id: 'content', name: 'Kontent yaradılması', artTheme: 'marketing', templateId: 'social', keywords: ['kontent', 'məzmun'] },
      { id: 'copywriting', name: 'Kopiraytinq', artTheme: 'document', templateId: 'generic', keywords: ['mətn yazma', 'kopiraytinq', 'copywriting'] },
      { id: 'digital-marketing', name: 'Rəqəmsal marketinq', artTheme: 'marketing', templateId: 'generic', keywords: ['marketinq', 'reklam', 'target'] },
      { id: 'presentation-consulting', name: 'Təqdimat məsləhəti', artTheme: 'slides', templateId: 'presentation', keywords: ['pitch', 'təqdimat məsləhəti'] },
      { id: 'research', name: 'Araşdırma dəstəyi', artTheme: 'data', templateId: 'data', keywords: ['araşdırma', 'bazar araşdırması', 'sorğu'] },
    ],
  },
  {
    id: 'local',
    name: 'Yerli və yaradıcı xidmətlər',
    short: 'Yerli xidmətlər',
    icon: 'store',
    description: 'Ev tortları, əl işləri, tədbir dekoru, yerli foto və çap',
    subcategories: [
      { id: 'cakes', name: 'Tort və şirniyyat', artTheme: 'cake', templateId: 'cake', keywords: ['tort', 'pasta', 'şirniyyat', 'kapkeyk', 'paxlava'] },
      { id: 'handmade', name: 'Əl işləri', artTheme: 'gift', templateId: 'handmade', keywords: ['əl işi', 'hədiyyə', 'şam', 'toxuma', 'toxuculuq', 'hörmə', 'xalça'] },
      { id: 'home-food', name: 'Ev yeməkləri və catering', artTheme: 'cake', templateId: 'local', keywords: ['ev yeməyi', 'catering', 'dolma', 'plov', 'qutab', 'yemək'] },
      { id: 'event-decor', name: 'Tədbir dekorasiyası', artTheme: 'event', templateId: 'local', keywords: ['dekor', 'şar', 'tədbir', 'ad günü bəzəyi'] },
      { id: 'local-photo', name: 'Yerli fotoqrafiya', artTheme: 'photo', templateId: 'photography', keywords: ['ailə çəkilişi', 'tədbir çəkilişi'] },
      { id: 'printing', name: 'Çap və dizayn', artTheme: 'print', templateId: 'local', keywords: ['çap', 'vizit kart', 'flayer'] },
      { id: 'creative', name: 'Yaradıcı istehsal', artTheme: 'gift', templateId: 'handmade', keywords: ['yaradıcı', 'suvenir'] },
    ],
  },
]

const subIndex = new Map<string, { category: Category; sub: Subcategory }>()
for (const c of CATEGORIES) for (const s of c.subcategories) subIndex.set(s.id, { category: c, sub: s })

CATEGORIES.push({
  id: 'ai-data',
  name: 'Süni intellekt üçün məlumat',
  short: 'AI məlumat',
  icon: 'sparkles',
  description: 'Azərbaycan dilində transkripsiya, tərcümə yoxlaması, mətn etiketləmə və AI cavablarının qiymətləndirilməsi',
  subcategories: [
    { id: 'transcription', name: 'Transkripsiya', artTheme: 'document', templateId: 'generic', keywords: ['transkripsiya', 'səs yazısı', 'deşifrə'] },
    { id: 'translation-check', name: 'Tərcümə yoxlaması', artTheme: 'translate', templateId: 'translation', keywords: ['tərcümə yoxlaması', 'redaktə'] },
    { id: 'data-labeling', name: 'Mətn və şəkil etiketləmə', artTheme: 'data', templateId: 'generic', keywords: ['etiketləmə', 'annotasiya', 'labeling'] },
    { id: 'ai-eval', name: 'AI cavablarının qiymətləndirilməsi', artTheme: 'data', templateId: 'generic', keywords: ['ai cavab', 'qiymətləndirmə'] },
  ],
})

export function getCategory(id?: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}

export function getSubcategory(id?: string): { category: Category; sub: Subcategory } | undefined {
  return id ? subIndex.get(id) : undefined
}

export function categoryLabel(categoryId?: string, subcategoryId?: string): string {
  const sub = getSubcategory(subcategoryId)
  if (sub) return sub.sub.name
  return getCategory(categoryId)?.name ?? 'Digər'
}

export function artThemeFor(subcategoryId?: string): ArtTheme {
  return getSubcategory(subcategoryId)?.sub.artTheme ?? 'marketing'
}
