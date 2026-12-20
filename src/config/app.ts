/**
 * Platforma qaydaları — komissiya, düzəliş siyasəti, təşviq qiymətləri və s.
 * Demo dəyərlərdir; real buraxılışdan əvvəl biznes və hüquqi yoxlama tələb olunur.
 */
export const RULES = {
  commission: {
    /** İlk neçə tamamlanmış sifarişdə komissiya 0% olur */
    freeOrderLimit: 20,
    /** Kampaniyadan sonra tətbiq olunan standart komissiya (demo nümunə dəyəri) */
    standardRate: 0.1,
    /** Komissiya freelancerin qazancından tutulur — müştəri üçün gizli əlavə yoxdur */
    paidBy: 'freelancer' as const,
  },
  /**
   * Razılaşma və düzəliş siyasəti.
   * Standart şərt təvazökardır: təhvildən sonra 7 gün ərzində 2 düzəliş — tez-tez düzəliş istəklərinin qarşısını alır.
   * Tərəflər şərtsiz razılaşa və ya qarşılıqlı fərdi şərt təsdiqləyə bilər (məhdudiyyətlər daxilində).
   */
  revision: {
    standardWindowDays: 7,
    standardRounds: 2,
    /** Fərdi şərtdə düzəliş sayına limit yoxdur; 999 = "Limitsiz" */
    customMaxRounds: 999,
    customMinWindowDays: 1,
    customMaxWindowDays: 60,
    extraMaxLength: 300,
    definition:
      'Düzəliş — razılaşdırılmış iş həcmi daxilində rəng, mətn, düzülüş və kiçik məzmun dəyişiklikləridir. Yeni bölmə, yeni məhsul və ya ilkin tapşırıqda olmayan tələblər yeni sifariş sayılır.',
  },
  /** Freelancer "yeni" sayılır, əgər tamamlanmış sifarişi bu saydan azdırsa */
  newFreelancerThreshold: 5,
  /** Göstəricilərin hesablanması üçün minimum məlumat sayı */
  minSampleForMetrics: 3,
  promotion: {
    initialDemoCredits: 50,
    options: [
      { days: 1, credits: 5, label: '1 gün' },
      { days: 3, credits: 12, label: '3 gün' },
      { days: 7, credits: 25, label: '7 gün' },
    ],
    /** Gündəlik təxmini göstərilmə (yalnız demo proqnoz) */
    estimatedDailyImpressions: 180,
    maxSponsoredSlots: 2,
  },
  currency: 'AZN',
} as const

/** LocalStorage açarları — versiya dəyişəndə demo məlumatı yenidən yaradılır */
export const STORAGE_KEYS = {
  db: 'compass.db.v4',
  session: 'compass.session.v1',
  location: 'compass.location.v1',
  assistant: 'compass.assistant.v1',
} as const

export const DEMO_PASSWORD = 'demo1234'

export const DEMO_ACCOUNTS = {
  client: { email: 'client@example.com', label: 'Demo müştəri' },
  freelancer: { email: 'freelancer@example.com', label: 'Demo freelancer' },
} as const
