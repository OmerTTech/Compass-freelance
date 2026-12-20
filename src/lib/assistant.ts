/**
 * Compass köməkçisi — QAYDALARA ƏSASLANAN (real süni intellekt modeli çağırılmır).
 *
 * Əsas qayda: köməkçi əvvəlcə KİMİN danışdığını müəyyən edir.
 *  • Freelancer (və ya "mən X edə bilirəm" deyən qonaq) → yalnız freelancer cavabları:
 *    xidmət yarat, qiymət, müraciət, CV, təlim. Heç vaxt "iş elanı yarat"a yönləndirilmir.
 *  • Müştəri (və ya "mənə X lazımdır" deyən qonaq) → yalnız müştəri cavabları:
 *    elan sihirbazı, hazır xidmətlər, müraciətlərin müqayisəsi.
 * Arxitektura AI API-yə keçid üçün hazırdır: eyni `AssistantEngine` interfeysi.
 */
import { RULES } from '@/config/app'
import { getSubcategory } from '@/config/categories'
import type { ActiveRole, DB, User } from '@/types'
import { campaignStatus } from './commission'
import { profileCompleteness } from './metrics'
import { detectTemplate, getTemplate, TEMPLATES, type Answers } from './questionnaires'
import { serviceMinPrice } from './ranking'
import { detectSkills, skillById } from './skills'
import { normalize } from './utils'

export interface AssistantAction {
  label: string
  to: string
}

export interface AssistantReply {
  text: string
  actions?: AssistantAction[]
  chips?: string[]
}

export interface AssistantContext {
  role: ActiveRole
  user: User | null
  db: DB
}

export interface AssistantEngine {
  readonly kind: 'rule-based' | 'ai'
  respond(input: string, ctx: AssistantContext): Promise<AssistantReply>
}

type Mode = 'freelancer' | 'client'

const FREELANCER_CHIPS = ['Bacarığımı təklifə çevir', 'Qiyməti necə təyin edim?', 'Müraciət hazırla', 'Profilimi gücləndir', 'LinkedIn-dən idxal', '0% komissiya necə işləyir?']
const CLIENT_CHIPS = ['Mənə hansı xidmət lazımdır?', 'İş elanını necə yazım?', 'Müraciətləri necə müqayisə edim?', 'Düzəliş şərtləri necədir?', 'Ödəniş təhlükəsizdirmi?']
const GUEST_CHIPS = ['Bacarığımla pul qazanmaq istəyirəm', 'Mənə xidmət lazımdır', 'Necə işləyir?', 'Ödəniş təhlükəsizdirmi?']

export function quickChips(role: ActiveRole, loggedIn: boolean): string[] {
  if (!loggedIn) return GUEST_CHIPS
  return role === 'freelancer' ? FREELANCER_CHIPS : CLIENT_CHIPS
}

export function welcomeMessage(role: ActiveRole, user: User | null): AssistantReply {
  const name = user ? `, ${user.firstName}` : ''
  if (!user)
    return {
      text: `Salam! Mən Compass köməkçisiyəm. Bacarığınızla gəlir qazanmaq istəyirsiniz, yoxsa xidmət sifariş etmək? Öz sözlərinizlə yazın — məsələn, "ingilis dili bilirəm" və ya "kafem üçün loqo lazımdır".`,
      chips: GUEST_CHIPS,
    }
  if (role === 'freelancer')
    return {
      text: `Salam${name}! Freelancer rejimindəsiniz. Bacarığınızı hazır xidmətə çevirməkdə, qiymət seçməkdə, müraciət hazırlamaqda, CV və LinkedIn-də kömək edirəm.`,
      chips: FREELANCER_CHIPS,
    }
  return {
    text: `Salam${name}! Müştəri rejimindəsiniz. Nə lazım olduğunu öz sözlərinizlə yazın — məsələn, "universitet üçün 15 slaydlıq təqdimat lazımdır". Uyğun kateqoriyanı, hazır xidmətləri və elanın strukturunu təklif edəcəyəm.`,
    chips: CLIENT_CHIPS,
  }
}

/** Söz başlanğıcına görə uyğunluq (şəkilçilərə icazə verir: "pul" ≠ "populyar") */
const has = (t: string, words: string[]) =>
  words.some((w) => {
    const n = normalize(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(^|[^a-z0-9])${n}`).test(t)
  })

/** "Mən bunu edə bilərəm" — təklif tərəfi (normallaşdırılmış mətndə) */
const SUPPLY =
  /(bilirem|bacariram|bacarigim|edirem|ede bilerem|hazirlayiram|cekirem|bisirirem|tikirem|toxuyuram|horurem|oyredirem|ders kecirem|ders verirem|tercume edirem|teklif edirem|freelancer ol|frilanser ol|pul qazan|gelir elde|is axtariram|islemek isteyirem|xidmet vermek|sifaris qebul|bacarigimi|i can |i know |i speak |i make |i bake |i teach |i design |i build |my skill|earn money|make money|become a freelancer|find work|looking for work)/
/** "Mənə bu lazımdır" — tələb tərəfi */
const DEMAND = /(lazimdir|lazimdi|lazim|isteyirem|ehtiyacim|hazirlatmaq|tapsirmaq|kim eder|kim ede biler|sifaris vermek|sifaris etmek|xidmet lazim|dizayner axtariram|usta axtariram|freelancer axtariram|isci axtariram|muellim axtariram|i need|we need|need a |looking for a |want to order|hire )/

function modeOf(t: string, ctx: AssistantContext): Mode {
  if (ctx.user && ctx.role === 'freelancer') {
    // Freelancer yalnız açıq şəkildə işçi axtardığını yazarsa müştəri cavabı alır
    return /(sifaris vermek isteyirem|elan yerlesdir|isci axtariram|freelancer axtariram|want to order|post a job|hire a freelancer)/.test(t) ? 'client' : 'freelancer'
  }
  if (ctx.user && ctx.role === 'client') {
    // Müştəri "mən X bilirəm, necə freelancer olum" yazarsa — freelancer yolu göstərilir (rol dəyişmir)
    return SUPPLY.test(t) && !DEMAND.test(t) ? 'freelancer' : 'client'
  }
  return SUPPLY.test(t) && !DEMAND.test(t) ? 'freelancer' : 'client'
}

export function encodePrefill(a: Answers): string {
  try {
    return encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(a)))))
  } catch {
    return ''
  }
}

export function decodePrefill(raw: string | null): Answers {
  if (!raw) return {}
  try {
    return JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(raw))))) as Answers
  } catch {
    return {}
  }
}

function categoryPriceHint(db: DB, subcategoryId: string): string | undefined {
  const prices = db.services.filter((s) => s.subcategoryId === subcategoryId && s.status === 'active').map(serviceMinPrice).sort((a, b) => a - b)
  if (prices.length < 2) return undefined
  return `${prices[0]}–${prices[prices.length - 1]} AZN`
}

const termsText = (mode: Mode) =>
  `Sifarişdən əvvəl tərəflər rəqəmsal razılaşmanı (demo) təsdiqləyir. Seçimlər:\n• Standart — təhvildən sonra ${RULES.revision.standardWindowDays} gün ərzində ${RULES.revision.standardRounds} düzəliş.\n• Şərtsiz — düzəliş öhdəliyi yoxdur (məs. tort, dərs).\n• Fərdi — düzəliş sayı və müddəti tərəflərin razılığı ilə, istəsəniz limitsiz.\nHər paketin öz düzəliş şərti ola bilər. Hər iki tərəf təsdiqləmədən iş başlamır.${
    mode === 'freelancer' ? '\n\nFreelancer kimi: xidmət yaradanda hər paket üçün şərt seçirsiniz — müştəri paket seçəndə həmin şərt avtomatik gəlir.' : '\n\nMüştəri kimi: paket seçəndə onun düzəliş şərtini görürsünüz, istəsəniz fərdi şərt təklif edirsiniz.'
  }\n\nQeyd: bu ekran rəsmi SİMA inteqrasiyası deyil, prototip simulyasiyasıdır.`

/* ───────────────────────── Freelancer cavabları ───────────────────────── */

function freelancerReply(t: string, raw: string, ctx: AssistantContext): AssistantReply {
  const me = ctx.user
  const startLink = `/start?q=${encodeURIComponent(raw.slice(0, 200))}`

  if (has(t, ['komissiya', '0%', '20 sifaris', 'pulsuz sifaris', 'commission', 'fee'])) {
    let extra = ''
    if (me) {
      const c = campaignStatus(ctx.db, me.id)
      extra = c.active ? `\n\nSizin vəziyyət: ${c.completed} / ${c.limit} tamamlanmış sifariş — daha ${c.remainingFree} sifarişdə komissiya 0%.` : `\n\nKampaniya tamamlanıb — standart ${Math.round(c.standardRate * 100)}% tətbiq olunur.`
    }
    return {
      text: `İlk ${RULES.commission.freeOrderLimit} tamamlanmış sifarişinizdə platforma komissiyası 0%-dir — qazancın hamısı sizindir. Ləğv edilmiş sifarişlər sayılmır. Sonra ${Math.round(RULES.commission.standardRate * 100)}% (demo dəyər) tətbiq olunur və hər sifarişdən əvvəl açıq göstərilir.${extra}`,
      actions: me ? [{ label: 'Komissiya sayğacım', to: '/dashboard?tab=commission' }] : [{ label: 'Qeydiyyatdan keç', to: '/register' }],
    }
  }
  if (has(t, ['duzelis', 'sert', 'razilasma', 'muqavile', 'revision', 'sima', 'imza', 'terms', 'agreement', 'contract'])) return { text: termsText('freelancer'), actions: [{ label: 'Xidmət yarat', to: '/services/new' }] }
  if (has(t, ['odenis', 'kart', 'tehlukesiz', 'eskrou', 'escrow', 'pul nece', 'pulumu', 'payment', 'pay ', 'safe', 'secure', 'card'])) {
    return {
      text: 'Müştəri sifarişdə ödənişi edir, pul platformada qorunur (eskrou). İş təsdiqlənəndə məbləğ sizə köçürülür — AZN ilə, yerli karta (real versiyada lisenziyalı ödəniş tərəfdaşı ilə). Prototipdə ödəniş yalnız simulyasiyadır.',
      actions: me ? [{ label: 'Gəlirlərim', to: '/dashboard?tab=commission' }] : undefined,
    }
  }
  if (has(t, ['linkedin', 'cv', 'rezume', 'pasport', 'resume'])) {
    return {
      text: 'İki yol var:\n• Canlı CV — Compass-da tamamlanan hər sifariş CV-yə təsdiqlənmiş sətir kimi düşür, QR kodla yoxlanılır.\n• LinkedIn-dən idxal — LinkedIn profilinizdə "Daha çox → PDF kimi saxla" seçin, həmin PDF-i "Ayarlar → CV və LinkedIn" bölməsinə yükləyin. Məlumat brauzerdə oxunur, siz yoxlayıb seçirsiniz. LinkedIn parolunuz heç vaxt soruşulmur.',
      actions: [
        { label: 'LinkedIn / CV idxalı', to: '/settings?tab=cv' },
        { label: 'Canlı CV', to: '/cv' },
      ],
    }
  }
  if (has(t, ['kurs', 'oyren', 'telim', 'inkisaf', 'akademiya', 'ders almaq', 'course', 'learn', 'training', 'academy'])) {
    return {
      text: 'Compass Akademiyada pulsuz mini-dərslər var: Canva, Excel, təqdimat, tərcümə, transkripsiya, müştəri ilə ünsiyyət. Hər dərsdən sonra kiçik tapşırıq — onu portfolioya əlavə edə bilərsiniz.',
      actions: [{ label: 'Akademiya', to: '/akademiya' }],
    }
  }
  if (has(t, ['kollektiv', 'qrup', 'komanda', 'birlikde', 'collective', 'team', 'group'])) {
    return {
      text: 'Kollektivlər — eyni bacarığı olan insanlar (məs. Şəkidə hörmə edən xanımlar) birləşib böyük sifarişləri birlikdə götürür. Şirkət 200 ədədlik sifarişi bir kollektivə verir, gəlir üzvlər arasında razılaşdırılmış faizlə bölünür.',
      actions: [{ label: 'Kollektivlər', to: '/kollektivler' }],
    }
  }
  if (me && has(t, ['profil', 'gorunurluk', 'guclen', 'visibility', 'strengthen'])) {
    const { percent, missing } = profileCompleteness(ctx.db, me)
    return {
      text: missing.length
        ? `Profiliniz ${percent}% tamamdır. Növbəti addımlar:\n${missing.slice(0, 5).map((m) => `• ${m}`).join('\n')}\n\nSıralamada sifariş sayı istifadə olunmur — keyfiyyət, uyğunluq və cavab sürəti daha vacibdir.`
        : 'Profiliniz tam doldurulub! Portfolionu yeniləyin və müraciətlərdə konkret nümunə göstərin.',
      actions: [{ label: 'Profili redaktə et', to: '/settings' }],
    }
  }
  if (has(t, ['qiymet', 'necheye', 'neceye', 'tarif', 'price', 'pricing', 'how much', 'rate'])) {
    const mine = me ? ctx.db.services.filter((s) => s.freelancerId === me.id) : []
    const sub = mine[0]?.subcategoryId ?? 'presentation-design'
    const hint = categoryPriceHint(ctx.db, sub)
    return {
      text: `Qiymət təyin edərkən:\n• İşi paketlərə bölün (Əsas / Standart / Premium) və hər paketdə nəyin DAXİL olduğunu yazın.\n• Fərqli müştərilər üçün fərqli qiymət qoya bilərsiniz — məsələn, tələbələr üçün ucuz, şirkətlər üçün tam qiymət ("Kimlər üçün" bölməsi).\n• Yeni başlayırsınızsa, bazarın aşağı-orta hissəsindən başlayın, amma işinizi dəyərsizləşdirməyin.${hint ? `\n\n"${getSubcategory(sub)?.sub.name}" üzrə platformadakı başlanğıc qiymətlər: ${hint} (demo).` : ''}`,
      actions: [{ label: 'Xidmət yarat', to: '/services/new' }],
    }
  }
  if (has(t, ['tesvir', 'xidmet yaz', 'xidmet yarat', 'xidmetimi', 'elanimi yaz', 'description', 'create a service', 'create service', 'my service'])) {
    const skills = me?.skills.slice(0, 3).join(', ') || 'bacarıqlarınız'
    return {
      text: `Təsvir üçün qısa şablon:\n\n"${skills} üzrə [nəticə] hazırlayıram. [Kim üçün] uyğundur. İşə daxildir: [3-4 konkret bənd]. Təhvil: [fayl formatları]. Məndən lazım olanlar: [müştəridən tələb olunan məlumat]."\n\nİlk cümlədə müştərinin əldə edəcəyi NƏTİCƏNİ yazın, alətləri sonra qeyd edin.`,
      actions: [{ label: 'Xidmət yaratmağa keç', to: '/services/new' }],
    }
  }
  if (has(t, ['muraciet', 'teklif yaz', 'proposal', 'apply', 'application'])) {
    return {
      text: 'Güclü müraciət:\n1. Elanı oxuduğunuzu göstərən 1 cümlə.\n2. Yanaşma: hansı addımlarla işləyəcəksiniz.\n3. İş həcmi: nələr daxildir.\n4. Keyfiyyət: alətlər, yoxlama, fayl formatları.\n5. Portfolio nümunəsi və ya kiçik vizual nümunə.\n6. Razılaşma şərti.\n\nQiymət yarışı yoxdur — elandakı büdcə sabitdir, siz keyfiyyətlə seçilirsiniz.',
      actions: [
        { label: 'Açıq elanlar', to: '/jobs' },
        { label: 'İlk gəlir zolağı', to: '/jobs?lane=starter' },
      ],
    }
  }
  if (has(t, ['elan', 'is tap', 'sifaris tap', 'vakansiya', 'is var', 'find work', 'find a job', 'jobs', 'vacanc'])) {
    return {
      text: 'Sizin üçün iş tapmağın 3 yolu:\n• Açıq iş elanları — büdcə sabitdir, keyfiyyətlə müraciət edirsiniz.\n• İlk gəlir zolağı — bəzi kiçik işləri yalnız yeni başlayanlar görür.\n• Vakansiyalar — uyğunluq faizi və "nə çatmır" izahı ilə.',
      actions: [
        { label: 'İş elanları', to: '/jobs' },
        { label: 'Vakansiyalar', to: '/vacancies' },
      ],
    }
  }

  // Bacarıq cümləsi → təklifə çevir (heç vaxt elan sihirbazına yox)
  const skills = detectSkills(raw)
  const tpl = detectTemplate(raw).template
  if (skills.length || tpl) {
    const def = skills.length ? skillById(skills[0]) : undefined
    const sub = def?.subcategoryId ?? tpl?.subcategoryId
    const subInfo = sub ? getSubcategory(sub) : undefined
    const hint = sub ? categoryPriceHint(ctx.db, sub) : undefined
    const names = skills.map((s) => skillById(s)?.name).filter(Boolean).slice(0, 3).join(', ')
    // Eyni bacarığın ikinci təklifi: məs. rus dili → tərcümə + onlayn dərs
    const extraDef = def?.extra ? skillById(def.extra) : undefined
    const extraSub = extraDef ? getSubcategory(extraDef.subcategoryId) : undefined
    return {
      text: `Əla — ${names || subInfo?.sub.name || 'bu bacarıq'} ilə Compass-da xidmət təklif edə bilərsiniz.${subInfo ? `\nKateqoriya: ${subInfo.category.name} → ${subInfo.sub.name}.` : ''}${extraSub ? `\nEyni bacarıqla həm də: ${extraDef!.name} (${extraSub.category.name} → ${extraSub.sub.name}).` : ''}${hint ? `\nPlatformadakı oxşar xidmətlərin başlanğıc qiyməti: ${hint} (demo).` : ''}\n\nBacarıqlarınız profilə CV, LinkedIn idxalı və portfolio postları ilə düşür — Smart Match sizə uyğun işləri uyğunluq faizi ilə göstərir.`,
      actions: [
        { label: 'Smart Match: uyğun işlər', to: '/smart?mode=work' },
        { label: 'Bacarığımı təklifə çevir', to: startLink },
        ...(sub ? [{ label: 'Bu kateqoriyada xidmət yarat', to: `/services/new?sub=${sub}` }] : []),
        ...(extraDef ? [{ label: `${extraDef.name} kimi təklif et`, to: `/services/new?sub=${extraDef.subcategoryId}` }] : []),
        ...(subInfo && !extraDef ? [{ label: 'Bu sahədə açıq işlər', to: `/jobs?cat=${subInfo.category.id}` }] : []),
      ],
    }
  }
  if (has(t, ['bacarigimi teklife', 'pul qazan', 'freelancer ol', 'gelir', 'earn', 'make money', 'become a freelancer', 'income', 'my skill'])) {
    return {
      text: 'Bacarıqlarınız profilə əsasən CV / LinkedIn idxalı və portfolio postları ilə düşür. Tez baxmaq üçün sürətli axtarışa yazın — məsələn, "Excel və Canva bilirəm, Şəkidə yaşayıram": qiymət aralığı və uyğun işlər dərhal görünəcək.',
      actions: [{ label: 'CV / LinkedIn idxalı', to: '/settings?tab=cv' }, { label: 'Portfolio postu', to: '/settings?tab=portfolio' }, { label: 'Sürətli axtarış', to: '/start' }],
    }
  }
  return {
    text: 'Freelancer kimi kömək edə biləcəyim mövzular: xidmət yaratmaq, qiymət, müraciət, CV / LinkedIn, təlim və kollektivlər. Sualınızı başqa sözlə yazın və ya mövzu seçin. (Qaydalara əsaslanan köməkçi.)',
    chips: FREELANCER_CHIPS,
  }
}

/* ───────────────────────── Müştəri cavabları ───────────────────────── */

function clientReply(t: string, raw: string, ctx: AssistantContext): AssistantReply {
  if (has(t, ['komissiya', '0%', 'elave odenis', 'gizli', 'commission', 'fee', 'hidden'])) {
    return {
      text: `Müştəri üçün gizli əlavə ödəniş yoxdur — gördüyünüz qiyməti ödəyirsiniz. Freelancerlər ilk ${RULES.commission.freeOrderLimit} sifarişdə 0% komissiya ilə işləyir, sonra komissiya onların qazancından tutulur.`,
    }
  }
  if (has(t, ['duzelis', 'sert', 'razilasma', 'muqavile', 'revision', 'sima', 'imza', 'terms', 'agreement', 'contract'])) return { text: termsText('client') }
  if (has(t, ['odenis', 'kart', 'tehlukesiz', 'eskrou', 'escrow', 'pul', 'payment', 'pay ', 'safe', 'secure', 'card'])) {
    return {
      text: 'Ödəniş eskrou məntiqindədir: pulunuz platformada saxlanılır, işi təsdiqləyəndə freelancerə köçürülür; razılaşma alınmasa və ya sifariş ləğv olunsa geri qaytarılır. Prototipdə ödəniş yalnız simulyasiyadır — kart məlumatı soruşulmur.',
      actions: ctx.user ? [{ label: 'Ödəniş tarixçəm', to: '/dashboard?tab=payments' }] : undefined,
    }
  }
  if (has(t, ['yaxin', 'mekan', 'rayon', 'konum', 'unvan', 'catdirilma', 'nearby', 'near me', 'location', 'delivery'])) {
    return {
      text: 'Xidmətlər səhifəsində şəhər, rayon və radius seçə bilərsiniz. Yerli xidmətlər (tort, foto, dekor) məsafəyə görə sıralanır. Dəqiq ünvan heç vaxt göstərilmir — yalnız təxmini rayon.',
      actions: [{ label: 'Yaxınlıqdakı xidmətlər', to: '/services?sort=nearest&mode=local' }],
    }
  }
  if (has(t, ['kollektiv', 'toplu sifaris', 'cox sayda', 'korporativ hediyye', 'bulk order', 'collective', 'corporate gift'])) {
    return {
      text: 'Böyük sifarişlər üçün kollektivlərə baxın: məsələn, regionlarda hörmə, tikiş və ya şirniyyat edən xanımların birləşdiyi qruplar. Bir sifariş — bir razılaşma, iş üzvlər arasında bölünür.',
      actions: [{ label: 'Kollektivlər', to: '/kollektivler' }],
    }
  }
  if (has(t, ['muqayise', 'hansini sec', 'secim', 'muraciet', 'compare', 'choose', 'applications'])) {
    return {
      text: 'Müraciətləri müqayisə edərkən qiymətə baxmağa ehtiyac yoxdur — büdcəni siz təyin etmisiniz. Bunlara baxın:\n• Keyfiyyət izahı və iş həcmi\n• Portfolio və nümunə\n• Təhvil müddəti\n• Razılaşma şərti\n• Rəylər — amma yeni freelancerlərə də şans verin.',
      actions: ctx.user ? [{ label: 'Elanlarım', to: '/dashboard?tab=jobs' }] : undefined,
    }
  }
  if (has(t, ['elan', 'nece yazim', 'tapsiriq', 'job post', 'post a job', 'write a job'])) {
    return {
      text: 'İş elanı sihirbazı xidmət kateqoriyaları ilə eyni siyahıdan istifadə edir: əvvəl kateqoriya, sonra alt kateqoriya, sonra ona uyğun suallar (məs. təqdimat üçün: məqsəd, slayd sayı, dil, tarix, büdcə). Büdcəni siz təyin edirsiniz — freelancerlər qiymət yarışmır.',
      actions: [{ label: 'İş elanı yarat', to: '/jobs/new' }],
    }
  }
  const detected = detectTemplate(raw)
  if (detected.template) {
    const tpl = detected.template
    const sub = getSubcategory(tpl.subcategoryId)
    const hint = categoryPriceHint(ctx.db, tpl.subcategoryId)
    const known = Object.entries(detected.answers)
      .map(([k, v]) => {
        const q = tpl.questions.find((x) => x.id === k)
        return q ? `• ${q.label.replace(/\?$/, '')}: ${v}${q.unit ? ` ${q.unit}` : ''}` : ''
      })
      .filter(Boolean)
    return {
      text: `Sizə **${tpl.name}** lazım olduğu görünür (kateqoriya: ${sub?.category.name ?? ''} → ${sub?.sub.name ?? ''}).${known.length ? `\n\nMətndən götürdüklərim:\n${known.join('\n')}` : ''}\n\nTəxmini bazar diapazonu: ${hint ?? `${tpl.suggestedBudget[0]}–${tpl.suggestedBudget[1]} AZN`} (demo). Hazır xidmətlərdən birbaşa sifariş edə və ya elan yerləşdirə bilərsiniz.`,
      actions: [
        { label: 'Hazır xidmətlərə bax', to: `/services?sub=${tpl.subcategoryId}` },
        { label: 'Bu məlumatlarla elan yarat', to: `/jobs/new?template=${tpl.id}&sub=${tpl.subcategoryId}${Object.keys(detected.answers).length ? `&prefill=${encodePrefill(detected.answers)}` : ''}` },
      ],
    }
  }
  if (has(t, ['hansi xidmet', 'neye ehtiyac', 'ne lazim', 'bilmirem', 'komek', 'xidmet lazim', 'which service', 'what do i need', 'i need a service', 'help me'])) {
    return {
      text: 'Nə etmək istədiyinizi bir cümlə ilə yazın — məsələn:\n• "Kafem üçün loqo lazımdır"\n• "Ad günü üçün 20 nəfərlik tort"\n• "Excel-də satış cədvəlini düzəltmək"\nUyğun kateqoriyanı və hazır xidmətləri göstərəcəyəm.',
      chips: TEMPLATES.slice(0, 6).map((x) => x.name),
    }
  }
  if (has(t, ['nece isleyir', 'compass nedir', 'how does it work', 'how it works', 'what is compass'])) {
    return {
      text: 'Compass insanların bacarıqlarını hazır təkliflərə çevirir. Siz hazır xidmətdən sifariş verirsiniz və ya elan yerləşdirirsiniz; ödəniş iş təsdiqlənənə qədər qorunur, şərtlər iki tərəfin razılığı ilə müəyyən olunur.',
      actions: [{ label: 'Necə işləyir', to: '/how-it-works' }],
    }
  }
  return {
    text: 'Bunu tam başa düşmədim. Ehtiyacınızı bir cümlə ilə yazın və ya mövzu seçin. (Qaydalara əsaslanan köməkçi.)',
    chips: ctx.user ? CLIENT_CHIPS : GUEST_CHIPS,
  }
}

function respondSync(input: string, ctx: AssistantContext): AssistantReply {
  const t = normalize(input)
  if (/^(salam|hello|hi|hey|sabahiniz|axsaminiz)\b/.test(t) && t.length < 20) return welcomeMessage(ctx.role, ctx.user)
  const mode = modeOf(t, ctx)
  return mode === 'freelancer' ? freelancerReply(t, input, ctx) : clientReply(t, input, ctx)
}

/** Hazırkı mühərrik: qaydalara əsaslanır, xarici API çağırmır */
export const ruleBasedEngine: AssistantEngine = {
  kind: 'rule-based',
  async respond(input, ctx) {
    const n = normalize(input)
    // Çiplər
    if (n === normalize('Bacarığımı təklifə çevir') || n === normalize('Bacarığımla pul qazanmaq istəyirəm'))
      return freelancerReply('bacarigimi teklife', input, { ...ctx, role: ctx.user ? ctx.role : 'freelancer' })
    if (n === normalize('Mənə xidmət lazımdır')) return clientReply('hansi xidmet', input, ctx)
    if (n === normalize('LinkedIn-dən idxal')) return freelancerReply('linkedin', input, ctx)
    const byName = TEMPLATES.find((x) => normalize(x.name) === n)
    if (byName && !(ctx.user && ctx.role === 'freelancer')) return clientReply(normalize(`${byName.keywords[0] ?? byName.name} lazimdir`), `${byName.keywords[0] ?? byName.name} lazımdır`, ctx)
    return respondSync(input, ctx)
  },
}

export { getTemplate }
