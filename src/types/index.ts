/* ============================================================
 * Compass — məlumat modelləri
 * Sadə, aydın modellər. Real backend-ə (məs. Supabase) köçürüləndə
 * hər bir massiv ayrıca cədvəl kimi saxlanıla bilər.
 * ============================================================ */

export type ID = string
export type ISODate = string

export type RolePreference = 'client' | 'freelancer' | 'both'
export type ActiveRole = 'client' | 'freelancer'

export type DeliveryType = 'online' | 'pickup' | 'inperson' | 'localdelivery'

export type VerificationState = 'none' | 'demo' | 'added'

export interface Coords {
  lat: number
  lng: number
}

/**
 * Razılaşma şərtləri:
 *  - standard: standart şərt (7 gün ərzində 2 düzəliş) — tez-tez düzəliş istəklərinin qarşısını alır
 *  - none: şərtsiz — düzəliş öhdəliyi yoxdur
 *  - custom: tərəflərin qarşılıqlı razılaşdırdığı fərdi şərt
 */
export type TermsMode = 'standard' | 'none' | 'custom'

export interface AgreementTerms {
  mode: TermsMode
  revisionRounds: number
  windowDays: number
  extra?: string
}

export interface Links {
  linkedin?: string
  website?: string
  github?: string
  behance?: string
  instagram?: string
  other?: string
}

export interface PrivacySettings {
  publicProfile: boolean
  cvPublic: boolean
  portfolioPublic: boolean
  linksPublic: boolean
  showDistrict: boolean
}

export interface ExperienceItem {
  id: ID
  title: string
  company: string
  period: string
  description?: string
}

export interface EducationItem {
  id: ID
  school: string
  degree: string
  period: string
}

export interface CvData {
  fileName?: string
  uploadedAt: ISODate
  rawText: string
  source: 'pdf' | 'docx' | 'manual' | 'linkedin-text' | 'linkedin-pdf'
}

/** Seçilmiş demo profillər üçün nümunə göstəricilər (UI-da "Demo" kimi işarələnir) */
export interface DemoProfileData {
  completedBaseline: number
  metrics: {
    onTime: number
    budget: number
    response: number
    repeat: number
    recommendations: number
    proposalAcceptance: number
  }
  online: boolean
  responseTime: string
}

export interface User {
  id: ID
  firstName: string
  lastName: string
  email: string
  /** SHA-256(salt + parol). Yalnız demo — production üçün real auth lazımdır. */
  passwordHash?: string
  salt?: string
  rolePreference: RolePreference
  avatar?: string
  headline?: string
  bio?: string
  city?: string
  district?: string
  coords?: Coords
  locationConsent?: boolean
  languages: string[]
  skills: string[]
  links: Links
  privacy: PrivacySettings
  verification: {
    email: VerificationState
    phone: VerificationState
    identity: VerificationState
    payment: VerificationState
    links: VerificationState
  }
  experience: ExperienceItem[]
  education: EducationItem[]
  certificates: string[]
  cv?: CvData
  workPreferences: { remote: boolean; local: boolean; availability: 'full' | 'part' | 'weekends' }
  demoCredits: number
  profileViews: number
  createdAt: ISODate
  /** true — sintetik nümayiş profili */
  isDemoProfile?: boolean
  demo?: DemoProfileData
  /** Yeni modullar: Kampus, vergi köməkçisi, onboarding, əlçatanlıq və s. */
  extras?: UserExtras
}

export interface ServicePackage {
  id: 'basic' | 'standard' | 'premium'
  name: string
  price: number
  deliveryDays: number
  features: string[]
  /** Paketin öz düzəliş şərti (yoxdursa xidmətin ümumi şərti tətbiq olunur) */
  terms?: AgreementTerms
}

/** Hədəf auditoriya — eyni xidmət fərqli müştərilər üçün fərqli qiymətlə */
export type AudienceId = 'student' | 'individual' | 'smallbiz' | 'company' | 'public'

export interface AudiencePrice {
  id: AudienceId
  /** Əsas paketin bu auditoriya üçün qiyməti; digər paketlər eyni nisbətlə dəyişir */
  price: number
}

export type ServiceStatus = 'active' | 'paused'

export interface Service {
  id: ID
  freelancerId: ID
  title: string
  slug: string
  categoryId: string
  subcategoryId: string
  description: string
  included: string[]
  requirements?: string
  tags: string[]
  gallery: string[]
  packages: ServicePackage[]
  deliveryTypes: DeliveryType[]
  /** Freelancerin təklif etdiyi razılaşma şərti (müştəri dəyişiklik təklif edə bilər) */
  terms: AgreementTerms
  languages: string[]
  city?: string
  district?: string
  coords?: Coords
  status: ServiceStatus
  views: number
  createdAt: ISODate
  isDemo?: boolean
  /** Kimlər üçün — çoxlu seçim, hər auditoriyaya ayrıca qiymət */
  audiences?: AudiencePrice[]
  /** Xidmət həm də bu alt kateqoriyalarda görünür (çoxlu seçim) */
  extraSubcategories?: string[]
  /** Compass Global: elanın digər dillərdə görünüşü */
  translations?: Partial<Record<'en' | 'tr' | 'ru', { title: string; description: string }>>
}

export type JobStatus = 'open' | 'hired' | 'closed'

export interface JobRequirement {
  questionId: string
  label: string
  value: string
}

export interface Job {
  id: ID
  clientId: ID
  title: string
  categoryId: string
  subcategoryId?: string
  templateId: string
  description: string
  requirements: JobRequirement[]
  answers: Record<string, unknown>
  /** Sabit büdcə — müştəri müəyyən edir. Freelancerlər qiymət yarışı aparmır. */
  budget: number
  deadline?: ISODate
  deliveryType: DeliveryType
  city?: string
  district?: string
  coords?: Coords
  status: JobStatus
  createdAt: ISODate
  views: number
  isDemo?: boolean
  /** İlk gəlir zolağı: yalnız 0–2 tamamlanmış sifarişi olanlar müraciət edə bilər */
  starter?: boolean
  /** Kiçik, sürətli mikro-tapşırıq */
  microtask?: boolean
  /** Süni intellekt üçün Azərbaycan dilli məlumat tapşırığı */
  aiData?: boolean
  /** Rəqəmsal ictimai iş (dövlət qurumu sifarişi — demo) */
  publicSector?: boolean
  /** Sifarişçinin göstərilən adı (təşkilat) */
  orgName?: string
}

export type ProposalStatus = 'submitted' | 'viewed' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn'

export interface Attachment {
  id: ID
  name: string
  type: string
  size: number
  /** 'idb:<key>' və ya 'gen:<theme>:<seed>' */
  ref: string
}

/** Müraciət: freelancer müştərinin sabit büdcəsi ilə işə müraciət edir (qiymət təklif etmir) */
export interface Proposal {
  id: ID
  jobId: ID
  freelancerId: ID
  deliveryDays: number
  intro: string
  approach: string
  scopeIncluded: string[]
  qualityDescription: string
  terms: AgreementTerms
  portfolioIds: ID[]
  attachments: Attachment[]
  links: string[]
  status: ProposalStatus
  createdAt: ISODate
  updatedAt: ISODate
  isDemo?: boolean
  /** Demo simulyasiya ilə yaradılıb */
  simulated?: boolean
  /** Başqa müraciət seçildiyi üçün avtomatik bağlanıb (razılaşma alınmasa bərpa olunur) */
  closedByOrderId?: ID
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'delivered'
  | 'revision_requested'
  | 'completed'
  | 'cancelled'

export interface OrderEvent {
  id: ID
  at: ISODate
  by: ID | 'system'
  status?: OrderStatus
  label: string
  note?: string
  attachments?: Attachment[]
}

export interface AgreementEntry {
  id: ID
  at: ISODate
  by: ID
  action: 'offered' | 'proposed' | 'approved' | 'countered' | 'declined'
  terms: AgreementTerms
}

/** İki tərəfli rəqəmsal razılaşma (demo simulyasiya — rəsmi e-imza inteqrasiyası deyil) */
export interface OrderAgreement {
  terms: AgreementTerms
  status: 'agreed' | 'awaiting_client' | 'awaiting_freelancer' | 'failed'
  clientApprovedAt?: ISODate
  freelancerApprovedAt?: ISODate
  history: AgreementEntry[]
  reference: string
  demo: true
}

export interface Order {
  id: ID
  clientId: ID
  freelancerId: ID
  source: 'service' | 'proposal'
  serviceId?: ID
  packageId?: ServicePackage['id']
  jobId?: ID
  proposalId?: ID
  title: string
  price: number
  deliveryDays: number
  dueDate: ISODate
  scope: string[]
  requirementsNote?: string
  agreement: OrderAgreement
  revisionsUsed: number
  status: OrderStatus
  timeline: OrderEvent[]
  payment: {
    status: 'held' | 'released' | 'refunded'
    amount: number
    commissionRate: number
    commissionAmount: number
    freelancerPayout: number
    method: 'demo_card'
    paidAt: ISODate
    reference: string
  }
  deliveredAt?: ISODate
  completedAt?: ISODate
  cancelledAt?: ISODate
  createdAt: ISODate
  isDemo?: boolean
  /** Mentor imzası: yeni başlayanın ilk işlərini təcrübəli freelancer yoxlayır */
  mentorReview?: { mentorId: ID; status: 'pending' | 'approved'; note?: string; at?: ISODate }
  /** Müştərinin bəxşişi (demo) */
  tip?: number
  /** Mübahisə mərkəzi (demo) */
  dispute?: { status: 'open' | 'mediation' | 'resolved'; reason: string; openedBy: ID; openedAt: ISODate; resolution?: string }
  /** Komanda sifarişi / biznes paketi */
  bundleId?: string
}

export interface Review {
  id: ID
  orderId?: ID
  reviewerId: ID
  /** Demo rəylər üçün icazə verilmiş göstərilən ad (məs. "Lalə M.") */
  reviewerName?: string
  freelancerId: ID
  serviceTitle: string
  rating: number
  comment: string
  recommend: boolean
  createdAt: ISODate
  isDemo?: boolean
}

export type ProjectType = 'client' | 'personal' | 'practice' | 'academic'

export interface PortfolioItem {
  id: ID
  userId: ID
  title: string
  description: string
  images: string[]
  projectType: ProjectType
  skills: string[]
  links: { external?: string; github?: string; website?: string; video?: string }
  completedAt?: string
  role?: string
  visibility: 'public' | 'private'
  views: number
  createdAt: ISODate
  isDemo?: boolean
}

export interface Conversation {
  id: ID
  participantIds: [ID, ID]
  orderId?: ID
  jobId?: ID
  lastMessageAt: ISODate
  readAt: Record<ID, ISODate>
}

export interface Message {
  id: ID
  conversationId: ID
  senderId: ID
  text: string
  attachment?: Attachment
  createdAt: ISODate
  auto?: boolean
}

export interface Campaign {
  id: ID
  freelancerId: ID
  serviceId: ID
  durationDays: number
  creditsUsed: number
  startAt: ISODate
  endAt: ISODate
  impressions: number
  clicks: number
  createdAt: ISODate
}

export interface Notification {
  id: ID
  userId: ID
  title: string
  body?: string
  link?: string
  kind: 'proposal' | 'order' | 'message' | 'review' | 'system' | 'invite' | 'promotion'
  read: boolean
  createdAt: ISODate
}

export interface Favorite {
  userId: ID
  kind: 'service' | 'freelancer'
  targetId: ID
  createdAt: ISODate
}

export interface Invitation {
  id: ID
  jobId: ID
  clientId: ID
  freelancerId: ID
  message?: string
  status: 'sent' | 'declined' | 'proposed'
  createdAt: ISODate
}

export interface DB {
  version: number
  seededAt: ISODate
  users: User[]
  services: Service[]
  jobs: Job[]
  proposals: Proposal[]
  orders: Order[]
  reviews: Review[]
  portfolio: PortfolioItem[]
  conversations: Conversation[]
  messages: Message[]
  campaigns: Campaign[]
  notifications: Notification[]
  favorites: Favorite[]
  invitations: Invitation[]
  vacancies: Vacancy[]
  applications: VacancyApplication[]
  teams: CampusTeam[]
  requests: CollectiveRequest[]
}

export interface Session {
  userId: ID
  activeRole: ActiveRole
  remember: boolean
}

export interface LocationPrefs {
  city?: string
  district?: string
  coords?: Coords
  /** 'gps' — brauzerdən (razılıqla), 'manual' — şəhər/rayon seçimi */
  source?: 'gps' | 'manual'
  consent: boolean
  radiusKm?: number
}

// ───────────────────────── Yeni modullar (v4) ─────────────────────────

export type VacancyType = 'fulltime' | 'parttime' | 'internship' | 'project'
export type WorkMode = 'office' | 'remote' | 'hybrid'

export interface Vacancy {
  id: ID
  employerId?: ID
  company: string
  companyKind: string
  title: string
  type: VacancyType
  mode: WorkMode
  city?: string
  district?: string
  coords?: Coords
  /** Maaş aralığı məcburidir — şəffaflıq */
  salaryMin: number
  salaryMax: number
  salaryPeriod: 'month' | 'project'
  hoursPerWeek: number
  skills: string[]
  niceToHave: string[]
  languages: string[]
  description: string
  responsibilities: string[]
  categoryId: string
  studentFriendly: boolean
  accessible: boolean
  homeFriendly: boolean
  /** DMA elektron əmək birjasından gələn vakansiya (demo) */
  dmaReferral?: boolean
  /** İşəgötürənin cavab dərəcəsi (0..1) və orta cavab müddəti */
  responseRate: number
  avgResponseDays: number
  createdAt: ISODate
  deadline?: ISODate
  status: 'open' | 'closed'
  isDemo?: boolean
}

export type ApplicationStatus = 'sent' | 'viewed' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected' | 'withdrawn' | 'expired'
export type RejectReason = 'experience' | 'portfolio' | 'schedule' | 'language' | 'filled' | 'other'

export interface ApplicationEvent {
  at: ISODate
  status: ApplicationStatus
  note?: string
  by: 'system' | 'employer' | 'candidate'
}

export interface VacancyApplication {
  id: ID
  vacancyId: ID
  userId: ID
  status: ApplicationStatus
  matchScore: number
  coverNote: string
  interviewAt?: ISODate
  rejectReason?: RejectReason
  createdAt: ISODate
  updatedAt: ISODate
  /** 7 gün cavab zəmanəti: bu tarixə qədər işəgötürən cavab verməlidir */
  respondBy: ISODate
  timeline: ApplicationEvent[]
  isDemo?: boolean
}

export interface StudentProfile {
  university: string
  faculty?: string
  year?: number
  /** Demo doğrulama — real universitet inteqrasiyası yoxdur */
  verified: 'none' | 'demo'
  examMode: boolean
  maxHoursPerWeek: number
  teamId?: ID
}

export interface CampusTeam {
  id: ID
  name: string
  city: string
  memberIds: ID[]
  /** Komanda ölçüsü (demo komandalarda üzvlər göstərilməyə bilər) */
  size: number
  /** Gəlir bölgüsü (faiz) */
  split: Record<ID, number>
  skills: string[]
  firstIncomes: number
  createdAt: ISODate
  isDemo?: boolean
  /** Kollektiv: tələbə komandası, regional birlik (məs. toxuculuq) və ya peşəkar qrup */
  kind?: 'campus' | 'regional' | 'professional'
  tagline?: string
  subcategoryId?: string
  /** Demo kollektivlərin uydurma üzvləri (yalnız ad və rol) */
  members?: Array<{ name: string; role: string }>
  offers?: CollectiveOffer[]
  ordersDone?: number
  ownerId?: ID
}

/** Kollektivin şirkətlərə toplu təklifi */
export interface CollectiveOffer {
  id: string
  title: string
  unit: string
  unitPrice: number
  minQty: number
  capacityPerMonth: number
  leadDays: number
}

export interface CollectiveRequest {
  id: ID
  teamId: ID
  clientId: ID
  offerId: string
  qty: number
  deadline?: ISODate
  note?: string
  status: 'sent' | 'accepted' | 'declined'
  response?: string
  createdAt: ISODate
  respondedAt?: ISODate
}

/** Kurs irəliləyişi: baxılmış video fəsilləri, test və (pullu kursda) alış */
export interface CourseProgress {
  lessons: string[]
  /** Pullu kurs alınıb (demo ödəniş — real pul tutulmur) */
  purchasedAt?: ISODate
  quizPassed?: boolean
  completedAt?: ISODate
}

export interface UserExtras {
  academy?: Record<string, CourseProgress>
  student?: StudentProfile
  /** Hər ödənişdən vergi/sığorta üçün ayrılan pay (0..0.2) */
  taxReserveRate?: number
  /** "Bir cümlədən profil" tamamlandığı an — ilk gəlirə qədər gün sayğacının başlanğıcı */
  onboardingAt?: ISODate
  onboardingText?: string
  firstIncomeAt?: ISODate
  firstIncomeCelebrated?: boolean
  mentor?: boolean
  dmaParticipant?: boolean
  referralCode?: string
  referrals?: number
  challengesDone?: string[]
  safety?: { onlineOnly: boolean; hideDistrict: boolean }
}
