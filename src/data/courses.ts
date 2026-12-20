/**
 * Compass Kurslar — pulsuz və pullu mini-kurslar (1 video + tapşırıq + quiz). Məqsəd: öyrən → dərhal təklif et.
 * Hər kurs bir bacarığa (lib/skills.ts) bağlıdır; tamamlananda istifadəçi həmin sahədə xidmət yaradır.
 * Mətnlər platformanın öz qısa dərsləridir (rəsmi sertifikat deyil).
 */
export interface CourseLesson {
  id: string
  title: string
  minutes: number
  points: string[]
}

export interface CourseQuiz {
  q: string
  options: string[]
  answer: number
}

export interface Course {
  id: string
  /** lib/skills.ts-dəki bacarıq; "first-order" hamı üçündür */
  skillId?: string
  subcategoryId: string
  title: string
  group: 'Başlanğıc' | 'Ofis' | 'Texnologiya' | 'Dizayn' | 'Marketinq' | 'Dil və təhsil' | 'Region və əl işi' | 'AI məlumat işləri'
  minutes: number
  /** Kursun dili */
  lang: 'az' | 'en'
  /** AZN; 0 — pulsuz */
  price: number
  level: 'Başlanğıc' | 'Orta səviyyə'
  /** Uydurma müəllim (demo) */
  instructor: string
  /** Demo reytinq və tələbə sayı */
  rating: number
  students: number
  outcome: string
  lessons: CourseLesson[]
  task: { title: string; steps: string[] }
  quiz: CourseQuiz[]
}

import { MORE_COURSES } from './coursesMore'

const L = (id: string, title: string, minutes: number, points: string[]): CourseLesson => ({ id, title, minutes, points })

const BASE_COURSES: Array<Omit<Course, 'lang' | 'price' | 'level' | 'instructor' | 'rating' | 'students'>> = [
  {
    id: 'first-order',
    subcategoryId: 'presentation-design',
    title: 'İlk sifariş: profil, qiymət və ünsiyyət',
    group: 'Başlanğıc',
    minutes: 35,
    outcome: 'İlk xidmətinizi dərc edib ilk müraciətinizi göndərəcəksiniz',
    lessons: [
      L('a', 'Nəticəni sat, aləti yox', 10, [
        'Başlıqda müştərinin alacağı nəticəni yazın: "PowerPoint bilirəm" yox, "Universitet üçün 15 slaydlıq təqdimat".',
        'Xidmətə nələrin daxil olduğunu 3–4 bənddə yazın: fayl formatı, say, müddət.',
        'Portfolio üçün təcrübə işi də olar — əsas odur ki, nümunə göstərəsiniz.',
      ]),
      L('b', 'Qiyməti necə seçim?', 12, [
        'Oxşar xidmətlərin qiymətinə baxın və bazarın aşağı-orta hissəsindən başlayın.',
        'Üç paket qurun: Əsas, Standart, Premium. Hər paketdə nəyin fərqli olduğunu yazın.',
        '"Kimlər üçün" bölməsində tələbələrə ayrıca, şirkətlərə ayrıca qiymət qoya bilərsiniz.',
        'İlk 20 tamamlanmış sifarişdə komissiya 0%-dir — qazancın hamısı sizindir.',
      ]),
      L('c', 'Ünsiyyət və şərtlər', 13, [
        'Mesajlara ilk saatlarda cavab verin — sürətli cavab sıralamada nəzərə alınır.',
        'Düzəliş şərtini əvvəlcədən razılaşdırın: neçə dəfə və neçə gün ərzində.',
        'Ödənişi platformadan kənarda qəbul etməyin: eskrou sizi də, müştərini də qoruyur.',
      ]),
    ],
    task: { title: 'Öz xidmətinizi yazın', steps: ['Nəticə yönümlü başlıq yazın', '3 bənd: nələr daxildir', 'Bir paket qiyməti və müddət seçin', 'Compass-da dərc edin'] },
    quiz: [
      { q: 'Hansı başlıq müştəri üçün daha aydındır?', options: ['PowerPoint bilirəm', 'Universitet üçün 15 slaydlıq peşəkar təqdimat', 'Hər cür dizayn edirəm'], answer: 1 },
      { q: 'İlk 20 tamamlanmış sifarişdə platforma komissiyası neçədir?', options: ['0%', '10%', '20%'], answer: 0 },
      { q: 'Müştəri ödənişi platformadan kənar etməyi təklif edir. Nə etmək düzgündür?', options: ['Razılaşmaq — daha sürətlidir', 'Platformada qalmaq — ödəniş eskrouda qorunur', 'Endirim istəmək'], answer: 1 },
    ],
  },
  {
    id: 'excel-basics',
    skillId: 'excel',
    subcategoryId: 'excel',
    title: 'Excel: cədvəldən hesabata',
    group: 'Ofis',
    minutes: 60,
    outcome: 'Kiçik bizneslərə Excel cədvəli və hesabat xidməti təklif edəcəksiniz',
    lessons: [
      L('a', 'Səliqəli cədvəl', 15, [
        'Hər sütunun bir başlığı olsun, birləşdirilmiş xanalardan qaçın.',
        'Filtr və şərti formatlama ilə vacib rəqəmləri rənglə vurğulayın.',
        'Rəqəmlər mətn kimi saxlanmasın — əks halda formullar işləməz.',
      ]),
      L('b', 'Ən çox lazım olan 5 formul', 25, [
        'SUM və AVERAGE — cəm və orta.',
        'IF — şərtə görə nəticə ("Ödənilib / Gözləyir").',
        'COUNTIF və SUMIF — şərtə uyğun saymaq və toplamaq.',
        'XLOOKUP (və ya VLOOKUP) — iki cədvəli birləşdirmək.',
      ]),
      L('c', 'Pivot cədvəl və qrafik', 20, [
        'Pivot cədvəl məlumatı ay, məhsul və ya filial üzrə bir neçə kliklə yekunlaşdırır.',
        'Bir qrafik bir sual cavablandırsın: "Hansı ay ən çox satış oldu?"',
        'Müştəriyə .xlsx faylı və qısa izah (nəyi haradan dəyişmək olar) göndərin.',
      ]),
    ],
    task: { title: 'Mini satış hesabatı', steps: ['20 sətirlik nümunə satış cədvəli qurun', 'Ay üzrə pivot cədvəl əlavə edin', 'Bir qrafik və 2 cümlə nəticə yazın', 'Ekran şəklini portfolioya əlavə edin'] },
    quiz: [
      { q: 'Şərtə uyğun sətirləri saymaq üçün hansı funksiya istifadə olunur?', options: ['COUNTIF', 'CONCAT', 'ROUND'], answer: 0 },
      { q: 'Pivot cədvəl nə üçündür?', options: ['Məlumatı qruplaşdırıb yekunlaşdırmaq', 'Şəkil əlavə etmək', 'Faylı şifrələmək'], answer: 0 },
      { q: 'Müştəriyə ən peşəkar təhvil hansıdır?', options: ['Yalnız ekran şəkli', '.xlsx faylı və qısa izah', 'Səsli mesaj'], answer: 1 },
    ],
  },
  {
    id: 'slides',
    skillId: 'powerpoint',
    subcategoryId: 'presentation-design',
    title: '"Bir slayd — bir fikir": təqdimat dizaynı',
    group: 'Dizayn',
    minutes: 50,
    outcome: 'Tələbələrə və şirkətlərə təqdimat dizaynı təklif edəcəksiniz',
    lessons: [
      L('a', 'Struktur', 15, [
        'Ardıcıllıq: problem → həll → sübut → nəticə.',
        'Hər slaydın bir əsas fikri olsun; başlıq həmin fikri cümlə kimi desin.',
        'Az mətn: 6 sətirdən çox mətn varsa, slaydı ikiyə bölün.',
      ]),
      L('b', 'Vizual dil', 20, [
        'Bir əsas rəng və bir vurğu rəngi seçin, bütün təqdimatda saxlayın.',
        'Rəqəmləri infoqrafikaya çevirin: böyük rəqəm + qısa izah.',
        'Şriftlər oxunaqlı olsun: başlıq 28–36 pt, mətn 18 pt-dən kiçik olmasın.',
      ]),
      L('c', 'Təhvil', 15, [
        'Redaktə oluna bilən .pptx və PDF versiyanı birlikdə göndərin.',
        'Çıxış üçün qısa qeydlər əlavə etmək Premium paket üçün yaxşı fərqdir.',
        'Universitet şablonu varsa, ona uyğunlaşdırın — müştəri bunu dəyərləndirir.',
      ]),
    ],
    task: { title: '5 slaydlıq mini-təqdimat', steps: ['Mövzu seçin (məs. rayonunuzun turizmi)', '5 slayd: problem, 3 fakt, nəticə', 'Bir infoqrafika əlavə edin', 'PDF-i portfolioya yükləyin'] },
    quiz: [
      { q: 'Slaydda çox mətn varsa nə etmək lazımdır?', options: ['Şrifti kiçiltmək', 'Slaydı ikiyə bölmək', 'Mətni qalın etmək'], answer: 1 },
      { q: 'Müştəriyə hansı fayllar verilməlidir?', options: ['Yalnız PDF', 'Redaktə oluna bilən .pptx və PDF', 'Yalnız şəkillər'], answer: 1 },
      { q: 'Təqdimatda neçə əsas rəng tövsiyə olunur?', options: ['Bir əsas və bir vurğu rəngi', 'Hər slaydda yeni rəng', 'Ən azı beş rəng'], answer: 0 },
    ],
  },
  {
    id: 'canva-brand',
    skillId: 'canva',
    subcategoryId: 'canva',
    title: 'Canva ilə kiçik biznes vizualları',
    group: 'Dizayn',
    minutes: 45,
    outcome: 'Kafe, mağaza və salonlar üçün post və stori dizaynı təklif edəcəksiniz',
    lessons: [
      L('a', 'Brend dəsti', 15, ['Müştəridən loqo, 2 rəng və şrift alın — yoxdursa, siz təklif edin.', 'Canva-da "Brand kit" yaradın ki, bütün dizaynlar eyni görünsün.', 'Bir şablon — on post: ardıcıllıq peşəkarlıq kimi görünür.']),
      L('b', 'Post və stori', 15, ['Bir postda bir mesaj: məhsul, qiymət, çağırış.', 'Stori üçün yuxarı və aşağıda boş sahə saxlayın (interfeys örtür).', 'Mətni telefonda yoxlayın — kiçik ekranda oxunmalıdır.']),
      L('c', 'Təhvil və paket', 15, ['Redaktə linki + PNG faylları birlikdə verin.', 'Aylıq paket: 12 post + 8 stori kimi aydın say yazın.', 'Müştərinin öz şəkillərini istifadə etmək üçün razılıq alın.']),
    ],
    task: { title: '3 post + 3 stori', steps: ['Uydurma bir kafe üçün brend dəsti qurun', '3 post və 3 stori dizayn edin', 'Telefonda yoxlayın', 'Portfolioya əlavə edin'] },
    quiz: [
      { q: 'Bir postda neçə əsas mesaj olmalıdır?', options: ['Bir', 'Üç', 'Nə qədər çox, o qədər yaxşı'], answer: 0 },
      { q: 'Stori dizaynında nəyə diqqət etmək lazımdır?', options: ['Yuxarı və aşağıda boş sahə saxlamağa', 'Kiçik şriftə', 'Çox mətnə'], answer: 0 },
      { q: 'Təhvildə nə verilməlidir?', options: ['Yalnız bir şəkil', 'Redaktə linki və PNG faylları', 'Heç nə — müştəri özü yükləsin'], answer: 1 },
    ],
  },
  {
    id: 'smm-plan',
    skillId: 'smm',
    subcategoryId: 'smm',
    title: 'Instagram üçün aylıq kontent planı',
    group: 'Dizayn',
    minutes: 50,
    outcome: 'Kiçik bizneslərə aylıq SMM paketi təklif edəcəksiniz',
    lessons: [
      L('a', 'Auditoriya və məqsəd', 15, ['Müştərinin alıcısı kimdir: yaş, şəhər, nə axtarır?', 'Ayın məqsədi bir olsun: yeni menyu, endirim və ya brend tanınması.', 'Rəqib səhifələrdən 3 yaxşı nümunə toplayın.']),
      L('b', 'Kontent planı', 20, ['Həftədə 3 post: məhsul, arxa plan (necə hazırlanır), müştəri rəyi.', 'Cədvəldə tarix, mövzu, mətn və vizual sütunları olsun.', 'Planı ay başlamazdan əvvəl müştəri ilə təsdiqləyin.']),
      L('c', 'Hesabat', 15, ['Ay sonunda 3 rəqəm: əhatə, qarşılıqlı əlaqə, mesaj sayı.', 'Ən yaxşı işləyən postu göstərin və səbəbini izah edin.', 'Növbəti ay üçün bir təklif verin.']),
    ],
    task: { title: 'Bir aylıq plan', steps: ['Uydurma bir biznes seçin', '12 postluq cədvəl qurun', '3 postun mətnini yazın', 'Planı portfolioya əlavə edin'] },
    quiz: [
      { q: 'Kontent planı nə vaxt təsdiqlənməlidir?', options: ['Ay başlamazdan əvvəl', 'Ayın sonunda', 'Heç vaxt'], answer: 0 },
      { q: 'Aylıq hesabatda nə olmalıdır?', options: ['Əsas rəqəmlər və ən yaxşı post', 'Yalnız izləyici sayı', 'Rəqiblərin tənqidi'], answer: 0 },
      { q: 'Ayın məqsədi neçə olmalıdır?', options: ['Bir əsas məqsəd', 'Beş məqsəd', 'Məqsəd lazım deyil'], answer: 0 },
    ],
  },
  {
    id: 'online-lessons',
    skillId: 'russian-lessons',
    subcategoryId: 'language-learning',
    title: 'Onlayn dil dərsi keçmək: rus və ingilis dili',
    group: 'Dil və təhsil',
    minutes: 40,
    outcome: 'Bildiyiniz dili onlayn dərs kimi təklif edəcəksiniz',
    lessons: [
      L('a', 'İlk dərs', 12, ['Qısa səviyyə testi: 10 sual və 5 dəqiqəlik söhbət.', 'Tələbənin məqsədini yazın: iş, imtahan, səyahət.', 'İlk dərsdən sonra 4 və ya 8 dərslik plan təklif edin.']),
      L('b', '45 dəqiqəlik dərs strukturu', 15, ['10 dəqiqə danışıq, 20 dəqiqə yeni mövzu, 10 dəqiqə məşq, 5 dəqiqə ev tapşırığı.', 'Hər dərsdə tələbə sizdən çox danışsın.', 'Dərs qeydlərini dərsdən sonra göndərin.']),
      L('c', 'Paket və qiymət', 13, ['4 və 8 dərslik paketlər tək dərsdən sərfəlidir.', 'Tələbələrə ayrıca, şirkət qruplarına ayrıca qiymət qoyun.', 'Şirkətlər üçün qrup dərsi — kollektivlə birlikdə təklif edə bilərsiniz.']),
    ],
    task: { title: 'Sınaq dərsi planı', steps: ['Bir səviyyə testi hazırlayın (10 sual)', '45 dəqiqəlik dərs planı yazın', '4 dərslik paket qiyməti seçin', 'Xidmət kimi dərc edin'] },
    quiz: [
      { q: 'Dərsdə kim daha çox danışmalıdır?', options: ['Tələbə', 'Müəllim', 'Heç kim — yalnız video'], answer: 0 },
      { q: 'İlk dərsdə nə etmək lazımdır?', options: ['Səviyyəni və məqsədi müəyyən etmək', 'Dərhal qrammatika testi', 'Qiyməti artırmaq'], answer: 0 },
      { q: 'Şirkətlərə necə təklif etmək olar?', options: ['Qrup dərsi paketi kimi', 'Yalnız fərdi dərs', 'Heç cür'], answer: 0 },
    ],
  },
  {
    id: 'handmade-online',
    skillId: 'handmade',
    subcategoryId: 'handmade',
    title: 'Əl işini onlayn satmaq: toxuculuq və hədiyyə',
    group: 'Region və əl işi',
    minutes: 35,
    outcome: 'Əl işinizi fərdi və korporativ sifarişlə satacaqsınız',
    lessons: [
      L('a', 'Telefonla məhsul fotosu', 10, ['Gün işığında, pəncərə qarşısında çəkin.', 'Sadə fon: ağ parça və ya taxta stol.', 'Hər məhsulun 3 şəkli: ümumi, yaxın plan, istifadədə.']),
      L('b', 'Qiymət hesabı', 12, ['Qiymət = material + vaxt + qablaşdırma + kiçik ehtiyat.', 'Saatınıza dəyər verin: 3 saatlıq iş "pulsuz" deyil.', 'Korporativ sifariş üçün vahid qiyməti və minimum sayı yazın.']),
      L('c', 'Kollektivlə böyük sifariş', 13, ['50–200 ədədlik sifarişi birlikdə götürün: işi bölüşdürün.', 'Bir keyfiyyət standartı: ölçü, rəng, qablaşdırma eyni olsun.', 'Gəlir bölgüsünü əvvəlcədən razılaşdırın.']),
    ],
    task: { title: 'Mağaza vitrini', steps: ['3 məhsulun fotosunu çəkin', 'Hər birinin qiymətini hesablayın', 'Toplu sifariş üçün minimum say yazın', 'Xidmət və ya kollektiv kimi dərc edin'] },
    quiz: [
      { q: 'Məhsul fotosu üçün ən yaxşı işıq hansıdır?', options: ['Gün işığı', 'Telefon flaşı', 'Qaranlıq otaq'], answer: 0 },
      { q: 'Qiymətə nə daxil olmalıdır?', options: ['Material, vaxt və qablaşdırma', 'Yalnız material', 'Rəqiblərin qiyməti'], answer: 0 },
      { q: '200 ədədlik sifarişi necə götürmək olar?', options: ['Kollektivlə, işi bölüşdürərək', 'Tək başına, gecə-gündüz', 'Rədd etmək'], answer: 0 },
    ],
  },
  {
    id: 'home-kitchen',
    skillId: 'home-cooking',
    subcategoryId: 'home-food',
    title: 'Ev mətbəxindən sifarişə',
    group: 'Region və əl işi',
    minutes: 35,
    outcome: 'Ev yeməklərini ailə və ofis sifarişi kimi təklif edəcəksiniz',
    lessons: [
      L('a', 'Gigiyena və etiket', 12, ['Təmiz iş sahəsi, əlcək və baş örtüyü.', 'Qabın üzərində: tərkib, hazırlanma tarixi, allergen qeydi.', 'Soyuq zəncir: hazır yemək uzun müddət otaq temperaturunda qalmasın.']),
      L('b', 'Menyu və porsiya qiyməti', 12, ['Qısa menyu: 5–7 yemək kifayətdir.', 'Porsiya qiyməti = məhsul + enerji + qablaşdırma + vaxt.', 'Ofislər üçün nahar paketi: minimum 10–15 porsiya.']),
      L('c', 'Çatdırılma və böyük sifariş', 11, ['Götürmə və ya öz çatdırılmanız — vaxtı dəqiq yazın.', 'Böyük sifarişdə kollektivlə işləyin: bir nəfər bişirir, biri qablaşdırır.', 'Müştəridən rəy istəyin — ilk rəylər çox vacibdir.']),
    ],
    task: { title: 'Nahar paketi', steps: ['3 yeməklik ofis menyusu qurun', 'Porsiya qiymətini hesablayın', 'Qablaşdırma və etiket nümunəsi hazırlayın', 'Xidmət kimi dərc edin'] },
    quiz: [
      { q: 'Qabın üzərində nə yazılmalıdır?', options: ['Tərkib, tarix və allergen qeydi', 'Yalnız qiymət', 'Heç nə'], answer: 0 },
      { q: 'Ofis naharı üçün minimum sifariş niyə lazımdır?', options: ['Vaxt və çatdırılma xərcini qarşılamaq üçün', 'Müştərini qorxutmaq üçün', 'Lazım deyil'], answer: 0 },
      { q: 'Menyuda neçə yemək kifayətdir?', options: ['5–7', '30-dan çox', '1'], answer: 0 },
    ],
  },
  {
    id: 'transcription',
    skillId: 'transcription',
    subcategoryId: 'transcription',
    title: 'Azərbaycan dilində transkripsiya standartı',
    group: 'AI məlumat işləri',
    minutes: 30,
    outcome: 'Regiondan uzaqdan transkripsiya və AI məlumat işləri görəcəksiniz',
    lessons: [
      L('a', 'Dəqiqlik', 10, ['Eşitdiyinizi yazın — düzəltməyin, əlavə etməyin.', 'Aydın olmayan yer: [anlaşılmır 01:23] kimi qeyd edin.', 'Rəqəmləri və xüsusi adları iki dəfə yoxlayın.']),
      L('b', 'Format', 10, ['Natiqləri işarələyin: "Natiq 1:", "Natiq 2:".', 'Hər 30–60 saniyədən bir zaman nişanı qoyun.', 'Müştərinin istədiyi formatı (Word, SRT) əvvəlcədən soruşun.']),
      L('c', 'Sürət və keyfiyyət', 10, ['Səsi 0,75 sürətdə dinləmək səhvləri azaldır.', '1 saatlıq səs adətən 3–4 saatlıq iş tələb edir — qiyməti buna görə qoyun.', 'Təhvildən əvvəl mətni bir dəfə tam oxuyun.']),
    ],
    task: { title: '5 dəqiqəlik sınaq', steps: ['Bir podkastdan 5 dəqiqə seçin', 'Natiq və zaman nişanları ilə yazın', 'Yoxlayın və səhvləri sayın', 'Nümunə kimi portfolioya əlavə edin'] },
    quiz: [
      { q: 'Anlaşılmayan yer necə qeyd olunur?', options: ['[anlaşılmır 01:23]', 'Təxmin edib yazmaq', 'Buraxmaq'], answer: 0 },
      { q: 'Transkripsiyada nə etmək olmaz?', options: ['Natiqin sözlərini dəyişmək', 'Zaman nişanı qoymaq', 'Natiqləri işarələmək'], answer: 0 },
      { q: '1 saatlıq səs təxminən nə qədər iş tələb edir?', options: ['3–4 saat', '10 dəqiqə', '1 gün'], answer: 0 },
    ],
  },
  {
    id: 'data-labeling',
    skillId: 'data-labeling',
    subcategoryId: 'data-labeling',
    title: 'AI üçün məlumat etiketləmə',
    group: 'AI məlumat işləri',
    minutes: 30,
    outcome: 'Mətn və şəkil etiketləmə tapşırıqlarını götürəcəksiniz',
    lessons: [
      L('a', 'Təlimat hər şeydir', 10, ['Tapşırığın təlimatını iki dəfə oxuyun, nümunələrə baxın.', 'Şübhəli halda təlimatdakı qaydaya əməl edin, öz fikrinizə yox.', 'Sual yaranırsa, işə başlamazdan əvvəl soruşun.']),
      L('b', 'Ardıcıllıq', 10, ['Eyni hallara eyni etiket verin.', 'Hər 50 nümunədən sonra özünüzü yoxlayın.', 'Yorğun olanda fasilə verin — keyfiyyət düşür.']),
      L('c', 'Azərbaycan dili üstünlüyü', 10, ['Azərbaycan dilində məlumat azdır — bu sizin üstünlüyünüzdür.', 'Ləhcə və danışıq formalarını tanımaq dəyərlidir.', 'AI cavablarının qiymətləndirilməsi də bu sahəyə aiddir.']),
    ],
    task: { title: '20 nümunə', steps: ['20 cümləni müsbət/mənfi/neytral kimi etiketləyin', 'Qaydalarınızı 3 cümlə ilə yazın', 'Özünüzü yoxlayın', 'Nəticəni portfolioya əlavə edin'] },
    quiz: [
      { q: 'Şübhəli halda nə etmək lazımdır?', options: ['Təlimata əməl etmək', 'Təsadüfi seçmək', 'Buraxmaq'], answer: 0 },
      { q: 'Keyfiyyət üçün ən vacib nədir?', options: ['Ardıcıllıq', 'Sürət', 'Çox etiket'], answer: 0 },
      { q: 'Azərbaycan dili niyə üstünlükdür?', options: ['Bu dildə məlumat azdır', 'Heç bir üstünlük yoxdur', 'Çünki qısadır'], answer: 0 },
    ],
  },
  {
    id: 'customer-support',
    skillId: 'customer-support',
    subcategoryId: 'data-entry',
    title: 'Onlayn müştəri dəstəyi standartları',
    group: 'Ofis',
    minutes: 40,
    outcome: 'Evdən çat və e-poçt dəstəyi işlərinə müraciət edəcəksiniz',
    lessons: [
      L('a', 'İlk cavab', 12, ['Salamlaşma + adla müraciət + problemi öz sözlərinizlə təkrarlamaq.', 'İlk cavab sürətli olsun, həll sonra gələ bilər.', 'Hazır cavab şablonlarını fərdiləşdirin.']),
      L('b', 'Çətin müştəri', 14, ['Əvvəl dinləyin, sonra izah edin.', 'Üzr istəmək günahı qəbul etmək deyil — narahatlığı qəbul etməkdir.', 'Həll edə bilmədiyinizi düzgün şəxsə ötürün.']),
      L('c', 'Alətlər və hesabat', 14, ['Hər müraciəti qeyd edin: tarix, mövzu, nəticə.', 'Gün sonu qısa hesabat: neçə müraciət, neçə həll.', 'Rus və ingilis dili bu işdə əlavə dəyərdir.']),
    ],
    task: { title: 'Cavab şablonları', steps: ['5 tipik sual seçin', 'Hər birinə nəzakətli cavab yazın', 'Bir çətin müştəri dialoqu yazın', 'Portfolioya əlavə edin'] },
    quiz: [
      { q: 'İlk cavabda nə vacibdir?', options: ['Sürət və problemi təkrarlamaq', 'Uzun izahat', 'Cavab verməmək'], answer: 0 },
      { q: 'Həll edə bilmədiyiniz sual gələndə?', options: ['Düzgün şəxsə ötürmək', 'Uydurmaq', 'Müştərini gözlətmək'], answer: 0 },
      { q: 'Gün sonu hesabatda nə olmalıdır?', options: ['Müraciət və həll sayı', 'Heç nə', 'Şikayətlər haqqında fikirlər'], answer: 0 },
    ],
  },
]

/** Mövcud pulsuz kursların kataloq məlumatı (demo reytinq və tələbə sayı) */
const BASE_META: Record<string, [number, number]> = {
  'first-order': [4.9, 5200], 'excel-basics': [4.8, 3900], slides: [4.8, 3100], 'canva-brand': [4.7, 2800], 'smm-plan': [4.6, 2400],
  'online-lessons': [4.7, 1700], 'handmade-online': [4.8, 1300], 'home-kitchen': [4.7, 1150], transcription: [4.6, 1900], 'data-labeling': [4.5, 1600], 'customer-support': [4.6, 2050],
}

export const COURSES: Course[] = [
  ...BASE_COURSES.map((c) => ({ ...c, lang: 'az' as const, price: 0, level: 'Başlanğıc' as const, instructor: 'Compass Kurslar', rating: BASE_META[c.id]?.[0] ?? 4.7, students: BASE_META[c.id]?.[1] ?? 1000 })),
  ...MORE_COURSES,
]

export const COURSE_GROUPS: Course['group'][] = ['Başlanğıc', 'Ofis', 'Texnologiya', 'Dizayn', 'Marketinq', 'Dil və təhsil', 'Region və əl işi', 'AI məlumat işləri']
export const isPaid = (c: Course) => c.price > 0

export const courseById = (id: string) => COURSES.find((c) => c.id === id)
/** Bacarıq üçün kurs (Boşluq bağlayıcı və köməkçi üçün) */
export const courseForSkill = (skillId: string) => [...COURSES].sort((a, b) => a.price - b.price).find((c) => c.skillId === skillId || (skillId === 'english-lessons' && c.id === 'online-lessons') || (skillId === 'english' && c.id === 'online-lessons') || (skillId === 'russian' && c.id === 'online-lessons'))
