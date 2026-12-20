/**
 * Smart Match üçün geniş demo məlumatı: 16 sahə üzrə 64 freelancer və 48 açıq elan.
 * Məqsəd: hər tipik axtarışda (Excel, veb sayt, loqo, tərcümə, tort …) 5–15 uyğun nəticə görünsün.
 * Bütün şəxslər, şirkətlər, rəylər və rəqəmlər uydurmadır və "Demo" kimi işarələnib.
 * Hər mətn T(az, en) ilə yazılır — ingilis versiyası DOM tərcüməçisində avtomatik istifadə olunur.
 */
import { approxCoords } from '@/config/locations'
import { getSubcategory } from '@/config/categories'
import { STANDARD_TERMS } from '@/lib/terms'
import { daysAgo, daysFromNow } from '@/lib/utils'
import type { DB, Job, PortfolioItem, Review, Service, User } from '@/types'

/** Demo mətnlərinin ingilis tərcümələri (AZ → EN) */
export const SEED_EN = new Map<string, string>()
const T = (az: string, en: string): string => {
  SEED_EN.set(az, en)
  return az
}

/** Bacarıq çiplərinin tərcüməsi */
const SKILL_EN: Record<string, string> = {
  'Veb sayt': 'Website',
  'Responsive dizayn': 'Responsive design',
  'Pivot cədvəllər': 'Pivot tables',
  'Formullar': 'Formulas',
  'Hesabat': 'Reporting',
  'Təqdimat dizaynı': 'Presentation design',
  'İnfoqrafika': 'Infographics',
  'Loqo dizaynı': 'Logo design',
  'Brendinq': 'Branding',
  'Qrafik dizayn': 'Graphic design',
  'Tipoqrafiya': 'Typography',
  'Kontent plan': 'Content plan',
  'Tərcümə': 'Translation',
  'İngilis dili': 'English',
  'Rus dili': 'Russian',
  'Redaktə': 'Editing',
  'Lokalizasiya': 'Localisation',
  'Video montaj': 'Video editing',
  'Subtitr': 'Subtitles',
  'Fotoqrafiya': 'Photography',
  'Məhsul fotoqrafiyası': 'Product photography',
  'Retuş': 'Retouching',
  'Studiya işığı': 'Studio lighting',
  'Riyaziyyat': 'Maths',
  'İngilis dili dərsi': 'English lessons',
  'Fərdi dərs': 'Private lessons',
  'Abituriyent hazırlığı': 'University entrance prep',
  'Onlayn dərs': 'Online lessons',
  'Tort': 'Cakes',
  'Şirniyyat': 'Sweets',
  'Kapkeyk': 'Cupcakes',
  'Milli şirniyyat': 'National sweets',
  'Krem dekorasiya': 'Cream decoration',
  'Məlumat analizi': 'Data analysis',
  'Transkripsiya': 'Transcription',
  'Məlumat etiketləmə': 'Data labelling',
  'Azərbaycan dili': 'Azerbaijani',
  'Diqqətlilik': 'Attention to detail',
  'Müştəri dəstəyi': 'Customer support',
  'Çat dəstəyi': 'Chat support',
  'E-poçt yazışması': 'Email correspondence',
  'Kopiraytinq': 'Copywriting',
  'Məqalə yazma': 'Article writing',
  'SEO mətnlər': 'SEO copy',
  'Məhsul təsviri': 'Product descriptions',
  'Əl işi': 'Handicrafts',
  'Toxuculuq': 'Knitting',
  'Hədiyyə qutusu': 'Gift boxes',
  'Şam hazırlama': 'Candle making',
  'Tikmə': 'Embroidery',
  'UI dizayn': 'UI design',
  'UX araşdırma': 'UX research',
  'Mobil interfeys': 'Mobile interfaces',
  'Prototip': 'Prototyping',
  'Mühasibat': 'Accounting',
  'Vergi bəyannaməsi': 'Tax returns',
  'Maliyyə hesabatı': 'Financial reporting',
}
for (const [az, en] of Object.entries(SKILL_EN)) T(az, en)

type Pair = [string, string]
interface Area {
  key: string
  sub: string
  serviceSub?: string
  theme: string
  template: string
  skills: string[]
  bio: Pair
  headlines: [Pair, Pair, Pair, Pair]
  experience: Array<[Pair, string]>
  portfolio: Array<[Pair, Pair]>
  services: Array<[Pair, Pair]>
  price: [number, number, number]
  days: [number, number, number]
  jobs: Array<[Pair, Pair, number, number]>
}

const AREAS: Area[] = [
  {
    key: 'web', sub: 'website', theme: 'web', template: 'website',
    skills: ['Veb sayt', 'WordPress', 'React', 'HTML/CSS', 'Responsive dizayn', 'SEO'],
    bio: ['Kiçik bizneslər üçün sürətli, mobil uyğun saytlar və onlayn mağazalar qururam.', 'I build fast, mobile-friendly websites and online shops for small businesses.'],
    headlines: [
      ['Veb developer · WordPress və WooCommerce', 'Web developer · WordPress and WooCommerce'],
      ['Frontend developer · React və Tailwind CSS', 'Frontend developer · React and Tailwind CSS'],
      ['Full-stack veb developer · Laravel və Vue', 'Full-stack web developer · Laravel and Vue'],
      ['Veb sayt hazırlanması · landing və korporativ saytlar', 'Website development · landing pages and corporate sites'],
    ],
    experience: [[['Veb developer', 'Web developer'], 'Uydurma Rəqəmsal Agentlik (demo)'], [['Frontend developer', 'Frontend developer'], 'Uydurma Startap (demo)']],
    portfolio: [
      [['Diş klinikası üçün korporativ sayt', 'Corporate website for a dental clinic'], ['Onlayn qeydiyyat forması, xidmətlər və həkimlər səhifəsi. Mobil uyğun, sürətli.', 'Online booking form, services and doctors pages. Mobile-friendly and fast.']],
      [['Kafe üçün menyu və onlayn sifariş saytı', 'Menu and online ordering website for a café'], ['Menyu, səbət və götürmə vaxtı seçimi olan WordPress saytı.', 'A WordPress site with a menu, cart and pickup time selection.']],
      [['Turizm şirkəti üçün landing səhifə', 'Landing page for a travel company'], ['Tur paketləri, əlaqə forması və SEO ayarları. Yüklənmə 1.5 saniyə.', 'Tour packages, a contact form and SEO setup. Loads in 1.5 seconds.']],
      [['Geyim mağazası — onlayn mağaza', 'Clothing store — online shop'], ['WooCommerce, kartla ödəniş (demo), admin paneldən məhsul idarəsi.', 'WooCommerce, card payment (demo) and product management from an admin panel.']],
      [['Hüquq bürosu üçün çoxdilli sayt', 'Multilingual website for a law firm'], ['AZ/EN/RU versiyalar, bloq bölməsi və əlaqə forması.', 'AZ/EN/RU versions, a blog section and a contact form.']],
    ],
    services: [
      [['Kiçik biznes üçün mobil uyğun veb sayt', 'Mobile-friendly website for a small business'], ['5 səhifəyə qədər korporativ sayt: xidmətlər, qalereya, əlaqə və xəritə.', 'A corporate site of up to 5 pages: services, gallery, contact and map.']],
      [['Landing səhifə və onlayn mağaza hazırlanması', 'Landing page and online shop development'], ['Sürətli landing səhifə və ya WooCommerce mağazası, SEO ayarları ilə.', 'A fast landing page or a WooCommerce shop, with SEO setup.']],
    ],
    price: [180, 400, 750], days: [5, 10, 18],
    jobs: [
      [['Gözəllik salonu üçün veb sayt', 'Website for a beauty salon'], ['Xidmətlər, qiymətlər, onlayn qeydiyyat forması və qalereya olan mobil uyğun sayt lazımdır.', 'We need a mobile-friendly site with services, prices, an online booking form and a gallery.'], 350, 14],
      [['Mebel mağazası üçün onlayn mağaza', 'Online shop for a furniture store'], ['200 məhsul, səbət, kartla ödəniş (demo) və admin panel. WordPress və ya Shopify ola bilər.', '200 products, a cart, card payment (demo) and an admin panel. WordPress or Shopify is fine.'], 800, 25],
      [['Konfrans üçün landing səhifə', 'Landing page for a conference'], ['Proqram, spikerlər və qeydiyyat forması olan bir səhifəlik sayt. Sürətli və mobil uyğun olsun.', 'A one-page site with the agenda, speakers and a registration form. It should be fast and mobile-friendly.'], 250, 7],
    ],
  },
  {
    key: 'excel', sub: 'excel', theme: 'sheet', template: 'excel',
    skills: ['Excel', 'Pivot cədvəllər', 'Formullar', 'Power Query', 'Hesabat'],
    bio: ['Excel cədvəllərini səliqəyə salır, formullar, pivot cədvəllər və avtomatik hesabatlar qururam.', 'I tidy up Excel spreadsheets and build formulas, pivot tables and automatic reports.'],
    headlines: [
      ['Excel mütəxəssisi · formullar və pivot cədvəllər', 'Excel specialist · formulas and pivot tables'],
      ['Excel və hesabatlar · Power Query', 'Excel and reporting · Power Query'],
      ['Excel cədvəlləri və məlumat təmizlənməsi', 'Excel spreadsheets and data cleaning'],
      ['Excel ilə büdcə və anbar uçotu', 'Budget and inventory tracking in Excel'],
    ],
    experience: [[['Hesabat analitiki', 'Reporting analyst'], 'Uydurma Logistika (demo)'], [['Ofis meneceri', 'Office manager'], 'Uydurma Tikinti (demo)']],
    portfolio: [
      [['Aylıq satış hesabatı (Excel, pivot)', 'Monthly sales report (Excel, pivot)'], ['12 filialın satışı bir pivot cədvəldə, avtomatik qrafiklərlə.', 'Sales of 12 branches in one pivot table, with automatic charts.']],
      [['Anbar uçotu üçün Excel şablonu', 'Excel template for inventory tracking'], ['Giriş, çıxış və qalıq avtomatik hesablanır, şərti formatlaşdırma ilə.', 'Incoming, outgoing and balance are calculated automatically, with conditional formatting.']],
      [['Kafe xərcləri üçün büdcə cədvəli', 'Budget spreadsheet for café expenses'], ['Aylar üzrə xərc kateqoriyaları, qrafik və filtrlər.', 'Expense categories by month, with a chart and filters.']],
      [['İşçi davamiyyəti cədvəli', 'Employee attendance spreadsheet'], ['Formullarla iş saatı və əlavə saat hesablanması.', 'Working hours and overtime calculated with formulas.']],
      [['Sorğu nəticələrinin Excel-də analizi', 'Survey results analysed in Excel'], ['500 cavabın təmizlənməsi, pivot cədvəl və qısa nəticələr.', 'Cleaning 500 responses, a pivot table and short findings.']],
    ],
    services: [
      [['Excel cədvəlləri, formullar və pivot hesabatlar', 'Excel spreadsheets, formulas and pivot reports'], ['Qarışıq cədvəli səliqəyə salıram, formullar və avtomatik hesabat qururam.', 'I tidy up messy spreadsheets and build formulas and automatic reports.']],
      [['Excel ilə avtomatik büdcə və uçot şablonu', 'Automatic budget and tracking template in Excel'], ['Biznesiniz üçün hazır, formullu və qrafikli Excel şablonu.', 'A ready Excel template with formulas and charts for your business.']],
    ],
    price: [25, 60, 120], days: [2, 4, 7],
    jobs: [
      [['Excel-də satış hesabatı və pivot cədvəl', 'Sales report and pivot table in Excel'], ['Aylıq satış məlumatlarından pivot cədvəl və qrafiklər lazımdır. Fayl hazırdır.', 'We need a pivot table and charts from monthly sales data. The file is ready.'], 60, 5],
      [['Anbar uçotu üçün Excel cədvəli', 'Excel spreadsheet for inventory tracking'], ['Məhsul girişi, çıxışı və qalığı avtomatik hesablansın, formullarla.', 'Product in, out and balance should be calculated automatically with formulas.'], 80, 7],
      [['Excel-də qarışıq müştəri siyahısının təmizlənməsi', 'Cleaning a messy customer list in Excel'], ['2000 sətirlik siyahıda dublikatları silmək və formatı vahid etmək.', 'Remove duplicates and unify the format in a 2,000-row list.'], 45, 3],
    ],
  },
  {
    key: 'ppt', sub: 'presentation-design', theme: 'slides', template: 'presentation',
    skills: ['PowerPoint', 'Təqdimat dizaynı', 'Canva', 'İnfoqrafika', 'Pitch deck'],
    bio: ['Universitet, konfrans və biznes üçün aydın və vizual PowerPoint təqdimatları hazırlayıram.', 'I make clear, visual PowerPoint presentations for universities, conferences and business.'],
    headlines: [
      ['Təqdimat dizayneri · PowerPoint və Canva', 'Presentation designer · PowerPoint and Canva'],
      ['Pitch deck və biznes təqdimatları', 'Pitch decks and business presentations'],
      ['Akademik təqdimatlar · PowerPoint', 'Academic presentations · PowerPoint'],
      ['İnfoqrafika və təqdimat dizaynı', 'Infographics and presentation design'],
    ],
    experience: [[['Təqdimat dizayneri', 'Presentation designer'], 'Uydurma Konsaltinq (demo)'], [['Marketinq köməkçisi', 'Marketing assistant'], 'Uydurma Brend (demo)']],
    portfolio: [
      [['Magistr müdafiəsi üçün 20 slaydlıq təqdimat', '20-slide presentation for a master\'s defence'], ['Tədqiqat nəticələri infoqrafika ilə, vahid dizaynda.', 'Research results with infographics, in a consistent design.']],
      [['Startap üçün investor pitch deck', 'Investor pitch deck for a startup'], ['Problem, həll, bazar və maliyyə — 12 slayd.', 'Problem, solution, market and finance — 12 slides.']],
      [['Şirkətin illik hesabat təqdimatı', 'Company annual report presentation'], ['Rəqəmlər qrafiklərə çevrildi, çıxış üçün qeydlərlə.', 'Numbers turned into charts, with speaker notes.']],
      [['Konfrans çıxışı üçün təqdimat', 'Presentation for a conference talk'], ['15 slayd, animasiyalar və vahid rəng sistemi.', '15 slides, animations and a consistent colour system.']],
      [['Məhsul kataloqu təqdimatı (PowerPoint)', 'Product catalogue presentation (PowerPoint)'], ['30 məhsul, vahid şablon və redaktə oluna bilən fayl.', '30 products, a consistent template and an editable file.']],
    ],
    services: [
      [['Peşəkar PowerPoint təqdimatı', 'Professional PowerPoint presentation'], ['Mövzunuzu aydın struktura salır, hər slaydı vizual edirəm. .pptx və PDF.', 'I give your topic a clear structure and make every slide visual. .pptx and PDF.']],
      [['Pitch deck və biznes təqdimatı dizaynı', 'Pitch deck and business presentation design'], ['İnvestor və tərəfdaş görüşləri üçün güclü hekayəli təqdimat.', 'A presentation with a strong story for investor and partner meetings.']],
    ],
    price: [30, 70, 140], days: [2, 4, 6],
    jobs: [
      [['Universitet layihəsi üçün 15 slaydlıq təqdimat', '15-slide presentation for a university project'], ['Mətn hazırdır, PowerPoint-də müasir dizayn və infoqrafika lazımdır.', 'The text is ready; we need a modern PowerPoint design and infographics.'], 40, 4],
      [['Şirkət üçün illik hesabat təqdimatı', 'Annual report presentation for a company'], ['25 slayd, qrafiklər və korporativ rənglər. Redaktə oluna bilən fayl.', '25 slides, charts and corporate colours. An editable file.'], 150, 8],
      [['Startap üçün investor təqdimatı (pitch deck)', 'Investor presentation (pitch deck) for a startup'], ['Məzmun var, 12 slaydlıq aydın pitch deck dizaynı lazımdır.', 'The content exists; we need a clear 12-slide pitch deck design.'], 120, 6],
    ],
  },
  {
    key: 'logo', sub: 'logo', theme: 'logo', template: 'logo',
    skills: ['Loqo dizaynı', 'Brendinq', 'Adobe Illustrator', 'Qrafik dizayn', 'Tipoqrafiya'],
    bio: ['Kiçik bizneslər və startaplar üçün yadda qalan loqo və brend identikası hazırlayıram.', 'I design memorable logos and brand identities for small businesses and startups.'],
    headlines: [
      ['Loqo və brend identikası dizayneri', 'Logo and brand identity designer'],
      ['Qrafik dizayner · loqo, poster, qablaşdırma', 'Graphic designer · logos, posters, packaging'],
      ['Brendinq · Adobe Illustrator', 'Branding · Adobe Illustrator'],
      ['Minimalist loqo dizaynı', 'Minimalist logo design'],
    ],
    experience: [[['Qrafik dizayner', 'Graphic designer'], 'Uydurma Reklam Studiyası (demo)'], [['Brend dizayneri', 'Brand designer'], 'Uydurma Agentlik (demo)']],
    portfolio: [
      [['Çay evi üçün loqo və brend kitabçası', 'Logo and brand book for a tea house'], ['Loqo, rənglər, şrift və qablaşdırma nümunələri.', 'Logo, colours, fonts and packaging samples.']],
      [['IT startapı üçün minimalist loqo', 'Minimalist logo for an IT startup'], ['3 konsept, vektor fayllar və istifadə qaydaları.', '3 concepts, vector files and usage guidelines.']],
      [['Çörək sexi üçün brend identikası', 'Brand identity for a bakery'], ['Loqo, vitrin stikeri və qablaşdırma dizaynı.', 'Logo, shop window sticker and packaging design.']],
      [['Fitnes klub üçün loqo', 'Logo for a fitness club'], ['Enerjili, sadə forma — kiçik ölçüdə də oxunur.', 'An energetic, simple shape that reads at small sizes too.']],
      [['Festival üçün poster və loqo', 'Poster and logo for a festival'], ['Çap üçün hazır fayllar (CMYK) və sosial media versiyası.', 'Print-ready files (CMYK) and a social media version.']],
    ],
    services: [
      [['Loqo dizaynı və brend identikası', 'Logo design and brand identity'], ['Araşdırma, eskizlər, vektor fayllar və istifadə qaydaları.', 'Research, sketches, vector files and usage guidelines.']],
      [['Minimalist loqo və vizit kart dizaynı', 'Minimalist logo and business card design'], ['Sadə, yadda qalan loqo və çapa hazır vizit kart.', 'A simple, memorable logo and a print-ready business card.']],
    ],
    price: [60, 150, 300], days: [3, 6, 10],
    jobs: [
      [['Yeni çörək sexi üçün loqo dizaynı', 'Logo design for a new bakery'], ['İsti, sadə və müasir loqo lazımdır. Qablaşdırmada da istifadə edəcəyik.', 'We need a warm, simple and modern logo. We will also use it on packaging.'], 120, 7],
      [['IT şirkəti üçün brend identikası', 'Brand identity for an IT company'], ['Loqo, rəng palitrası, şrift və qısa brend kitabçası.', 'Logo, colour palette, fonts and a short brand book.'], 300, 14],
      [['Festival üçün loqo və poster', 'Logo and poster for a festival'], ['Musiqi festivalı üçün loqo və A2 poster, çapa hazır.', 'A logo and an A2 poster for a music festival, print-ready.'], 150, 8],
    ],
  },
  {
    key: 'smm', sub: 'smm', theme: 'social', template: 'social',
    skills: ['SMM', 'Instagram', 'Kontent plan', 'Canva', 'Reels'],
    bio: ['Bizneslərin sosial media səhifələrini idarə edir, kontent plan və post dizaynı hazırlayıram.', 'I manage businesses\' social media pages and prepare content plans and post designs.'],
    headlines: [
      ['SMM mütəxəssisi · Instagram və TikTok', 'SMM specialist · Instagram and TikTok'],
      ['Sosial media meneceri · kontent plan', 'Social media manager · content plans'],
      ['SMM və Canva dizayn', 'SMM and Canva design'],
      ['Sosial media marketinqi · kiçik bizneslər', 'Social media marketing · small businesses'],
    ],
    experience: [[['SMM meneceri', 'SMM manager'], 'Uydurma Media (demo)'], [['Kontent meneceri', 'Content manager'], 'Uydurma Butik (demo)']],
    portfolio: [
      [['Kafe üçün aylıq Instagram kontenti', 'Monthly Instagram content for a café'], ['12 post, 12 story və 4 Reels — izləyici artımı ilə.', '12 posts, 12 stories and 4 Reels — with follower growth.']],
      [['Butik üçün kontent plan', 'Content plan for a boutique'], ['Bir aylıq plan, post mətnləri və Canva şablonları.', 'A one-month plan, post texts and Canva templates.']],
      [['Turizm səhifəsi üçün SMM kampaniyası', 'SMM campaign for a travel page'], ['Mövsümi kampaniya, story dizaynları və hesabat.', 'A seasonal campaign, story designs and a report.']],
      [['Gözəllik salonu üçün Instagram idarəetməsi', 'Instagram management for a beauty salon'], ['Həftədə 3 post, rəylərə cavab və aylıq hesabat.', '3 posts a week, replies to reviews and a monthly report.']],
      [['Kitab mağazası üçün TikTok videoları', 'TikTok videos for a bookshop'], ['8 qısa video və trend səslərlə montaj.', '8 short videos edited with trending sounds.']],
    ],
    services: [
      [['Aylıq Instagram idarəetməsi (SMM)', 'Monthly Instagram management (SMM)'], ['Kontent plan, post və story dizaynı, mətnlər və aylıq hesabat.', 'A content plan, post and story design, captions and a monthly report.']],
      [['Sosial media üçün kontent plan və Canva postlar', 'Content plan and Canva posts for social media'], ['Bir aylıq plan və brendinizə uyğun redaktə oluna bilən postlar.', 'A one-month plan and editable posts that fit your brand.']],
    ],
    price: [80, 180, 320], days: [5, 15, 30],
    jobs: [
      [['Restoran üçün aylıq SMM xidməti', 'Monthly SMM service for a restaurant'], ['Instagram üçün kontent plan, 12 post, story və aylıq hesabat lazımdır.', 'We need a content plan, 12 posts, stories and a monthly report for Instagram.'], 250, 30],
      [['Yeni geyim brendi üçün Instagram kontent planı', 'Instagram content plan for a new clothing brand'], ['Bir aylıq kontent plan və 10 post dizaynı (Canva).', 'A one-month content plan and 10 post designs (Canva).'], 120, 10],
      [['Kurs mərkəzi üçün sosial media kampaniyası', 'Social media campaign for a training centre'], ['Qeydiyyat kampaniyası üçün post, story və Reels ideyaları.', 'Posts, stories and Reels ideas for an enrolment campaign.'], 150, 14],
    ],
  },
  {
    key: 'tr', sub: 'translation', theme: 'translate', template: 'translation',
    skills: ['Tərcümə', 'İngilis dili', 'Rus dili', 'Redaktə', 'Lokalizasiya'],
    bio: ['Rəsmi sənədləri, sayt və marketinq mətnlərini dəqiq və təbii dildə tərcümə edirəm.', 'I translate official documents, website and marketing texts accurately and naturally.'],
    headlines: [
      ['Tərcüməçi · AZ / EN', 'Translator · AZ / EN'],
      ['Tərcüməçi · AZ / RU / EN', 'Translator · AZ / RU / EN'],
      ['Texniki tərcümə və redaktə', 'Technical translation and editing'],
      ['Sayt və tətbiq lokalizasiyası · tərcümə', 'Website and app localisation · translation'],
    ],
    experience: [[['Tərcüməçi', 'Translator'], 'Uydurma Tərcümə Bürosu (demo)'], [['Redaktor', 'Editor'], 'Uydurma Nəşriyyat (demo)']],
    portfolio: [
      [['Mobil tətbiqin ingilis dilinə lokalizasiyası', 'Localising a mobile app into English'], ['1200 interfeys sətri, terminologiya lüğəti ilə.', '1,200 interface strings, with a terminology glossary.']],
      [['Hüquqi sənədlərin rus dilindən tərcüməsi', 'Translating legal documents from Russian'], ['40 səhifə, orijinal format saxlanıldı.', '40 pages, original formatting preserved.']],
      [['Turizm saytının tərcüməsi (AZ → EN)', 'Translating a tourism website (AZ → EN)'], ['30 səhifəlik sayt mətni, SEO açar sözləri ilə.', '30 pages of website text, with SEO keywords.']],
      [['Elmi məqalənin ingilis dilinə tərcüməsi', 'Translating a research paper into English'], ['Akademik üslub və terminologiya yoxlaması.', 'Academic style and terminology check.']],
      [['Restoran menyusunun tərcüməsi', 'Translating a restaurant menu'], ['Yemək adları üçün izahlar, 3 dil.', 'Explanations for dish names, 3 languages.']],
    ],
    services: [
      [['Peşəkar AZ ↔ EN tərcümə', 'Professional AZ ↔ EN translation'], ['Rəsmi sənəd, sayt və akademik mətnlərin dəqiq tərcüməsi. 1000 söz üçün qiymət.', 'Accurate translation of official, website and academic texts. Price per 1,000 words.']],
      [['Rus dilindən tərcümə və redaktə', 'Translation from Russian and editing'], ['Rus dilindən Azərbaycan dilinə tərcümə və mövcud mətnlərin redaktəsi.', 'Translation from Russian into Azerbaijani and editing of existing texts.']],
    ],
    price: [20, 45, 90], days: [2, 4, 7],
    jobs: [
      [['Saytın ingilis dilinə tərcüməsi', 'Translating a website into English'], ['Korporativ saytın 15 səhifəlik mətni AZ → EN tərcümə olunmalıdır.', 'A corporate website\'s 15 pages of text must be translated AZ → EN.'], 180, 10],
      [['Müqavilənin rus dilindən tərcüməsi', 'Translating a contract from Russian'], ['8 səhifəlik müqavilə, hüquqi terminologiya vacibdir.', 'An 8-page contract; legal terminology matters.'], 70, 4],
      [['Mobil tətbiqin lokalizasiyası (EN, RU)', 'Localising a mobile app (EN, RU)'], ['600 interfeys sətri iki dilə tərcümə olunmalıdır.', '600 interface strings must be translated into two languages.'], 160, 8],
    ],
  },
  {
    key: 'video', sub: 'video-editing', theme: 'video', template: 'video',
    skills: ['Video montaj', 'Premiere Pro', 'CapCut', 'Reels', 'Subtitr'],
    bio: ['Reels, reklam və tədbir videolarını dinamik və brendə uyğun montaj edirəm.', 'I edit Reels, ads and event videos so they are dynamic and on brand.'],
    headlines: [
      ['Video montaj · Reels və reklam', 'Video editing · Reels and ads'],
      ['Video montajçı · Premiere Pro', 'Video editor · Premiere Pro'],
      ['Reels və TikTok montajı', 'Reels and TikTok editing'],
      ['Tədbir və korporativ video montajı', 'Event and corporate video editing'],
    ],
    experience: [[['Video montajçı', 'Video editor'], 'Uydurma Prodakşn (demo)'], [['Kontent prodüseri', 'Content producer'], 'Uydurma Media (demo)']],
    portfolio: [
      [['Restoran üçün Reels seriyası', 'Reels series for a restaurant'], ['8 qısa video, subtitr və trend səslər.', '8 short videos, subtitles and trending sounds.']],
      [['Məhsul üçün 30 saniyəlik reklam videosu', '30-second product ad video'], ['Ssenari strukturu, motion başlıqlar və 3 format.', 'Script structure, motion titles and 3 formats.']],
      [['Konfransın xülasə videosu', 'Conference recap video'], ['3 dəqiqəlik xülasə və tam versiya.', 'A 3-minute recap and a full version.']],
      [['YouTube kanalı üçün montaj', 'Editing for a YouTube channel'], ['Həftəlik 10 dəqiqəlik videolar, rəng korreksiyası.', 'Weekly 10-minute videos, colour correction.']],
      [['Toy videosunun montajı', 'Wedding video edit'], ['Qısa klip və tam versiya, musiqi seçimi ilə.', 'A short clip and a full version, with music selection.']],
    ],
    services: [
      [['Instagram Reels montajı (subtitr ilə)', 'Instagram Reels editing (with subtitles)'], ['Çəkilişlərinizdən dinamik Reels: subtitr, keçidlər və musiqi.', 'Dynamic Reels from your footage: subtitles, transitions and music.']],
      [['Reklam və tədbir videosu montajı', 'Ad and event video editing'], ['Qısa və aydın reklam, konfrans və tədbir videoları.', 'Short, clear ads, conference and event videos.']],
    ],
    price: [30, 80, 160], days: [2, 4, 7],
    jobs: [
      [['Kafe üçün 6 Reels montajı', 'Editing 6 Reels for a café'], ['Çəkilişlər hazırdır, subtitr və musiqi ilə dinamik montaj lazımdır.', 'The footage is ready; we need dynamic editing with subtitles and music.'], 90, 6],
      [['Konfrans videosunun montajı', 'Editing a conference video'], ['4 saatlıq çəkilişdən 3 dəqiqəlik xülasə video.', 'A 3-minute recap from 4 hours of footage.'], 150, 7],
      [['Məhsul üçün reklam videosu', 'Ad video for a product'], ['30 saniyəlik reklam, 3 formatda (9:16, 16:9, 1:1).', 'A 30-second ad in 3 formats (9:16, 16:9, 1:1).'], 120, 5],
    ],
  },
  {
    key: 'photo', sub: 'product-photo', serviceSub: 'photography', theme: 'photo', template: 'photography',
    skills: ['Fotoqrafiya', 'Məhsul fotoqrafiyası', 'Lightroom', 'Retuş', 'Studiya işığı'],
    bio: ['Onlayn mağazalar üçün məhsul fotoları, portret və tədbir çəkilişləri edirəm.', 'I shoot product photos for online shops, portraits and events.'],
    headlines: [
      ['Fotoqraf · məhsul və kataloq çəkilişi', 'Photographer · product and catalogue shoots'],
      ['Portret və tədbir fotoqrafı', 'Portrait and event photographer'],
      ['Məhsul fotoqrafiyası · ağ fon', 'Product photography · white background'],
      ['Fotoqraf və retuş mütəxəssisi', 'Photographer and retouching specialist'],
    ],
    experience: [[['Fotoqraf', 'Photographer'], 'Uydurma Foto Studiya (demo)'], [['Kataloq fotoqrafı', 'Catalogue photographer'], 'Uydurma Market (demo)']],
    portfolio: [
      [['Kosmetika brendi üçün məhsul fotoları', 'Product photos for a cosmetics brand'], ['40 foto: ağ fon və lifestyle səhnələr.', '40 photos: white background and lifestyle scenes.']],
      [['Restoran menyusu üçün yemək fotoları', 'Food photos for a restaurant menu'], ['25 yemək, təbii işıq və retuş.', '25 dishes, natural light and retouching.']],
      [['Biznes portretləri seriyası', 'Business portrait series'], ['Komanda üçün 15 portret, studiya işığı ilə.', '15 portraits for a team, with studio lighting.']],
      [['Zərgərlik mağazası üçün kataloq çəkilişi', 'Catalogue shoot for a jewellery shop'], ['60 məhsul, makro çəkiliş və rəng korreksiyası.', '60 products, macro shots and colour correction.']],
      [['Korporativ tədbir çəkilişi', 'Corporate event shoot'], ['200 foto, 3 gündə onlayn qalereya.', '200 photos, online gallery within 3 days.']],
    ],
    services: [
      [['Onlayn mağaza üçün məhsul fotoqrafiyası', 'Product photography for online shops'], ['Ağ fon və lifestyle məhsul fotoları, veb üçün optimallaşdırılmış.', 'White-background and lifestyle product photos, optimised for web.']],
      [['Portret və tədbir fotoqrafiyası', 'Portrait and event photography'], ['Biznes portretləri və tədbir çəkilişləri, onlayn qalereya ilə.', 'Business portraits and event shoots, with an online gallery.']],
    ],
    price: [60, 140, 280], days: [2, 4, 6],
    jobs: [
      [['Onlayn mağaza üçün 40 məhsul fotosu', '40 product photos for an online shop'], ['Ağ fonda məhsul fotoları lazımdır, məhsulları studiyaya gətirə bilərik.', 'We need product photos on a white background; we can bring the products to the studio.'], 180, 7],
      [['Komanda üçün biznes portretləri', 'Business portraits for a team'], ['12 nəfər üçün ofisdə portret çəkilişi və retuş.', 'Portrait shoot in the office for 12 people, with retouching.'], 200, 5],
      [['Restoran menyusu üçün yemək fotoları', 'Food photos for a restaurant menu'], ['20 yeməyin peşəkar çəkilişi, menyu və sosial media üçün.', 'Professional shots of 20 dishes, for the menu and social media.'], 160, 6],
    ],
  },
  {
    key: 'tutor', sub: 'math', serviceSub: 'tutoring', theme: 'tutor', template: 'tutoring',
    skills: ['Riyaziyyat', 'İngilis dili dərsi', 'Fərdi dərs', 'Abituriyent hazırlığı', 'Onlayn dərs'],
    bio: ['Şagird və abituriyentlərə onlayn və əyani fərdi dərslər keçirəm, mövzuları sadə dildə izah edirəm.', 'I teach online and in-person private lessons to pupils and university applicants and explain topics in plain language.'],
    headlines: [
      ['Riyaziyyat müəllimi · abituriyent hazırlığı', 'Maths teacher · university entrance prep'],
      ['İngilis dili müəllimi · danışıq və IELTS', 'English teacher · speaking and IELTS'],
      ['Fizika və riyaziyyat üzrə fərdi dərslər', 'Private lessons in physics and maths'],
      ['Onlayn repetitor · riyaziyyat və məntiq', 'Online tutor · maths and logic'],
    ],
    experience: [[['Müəllim', 'Teacher'], 'Uydurma Kurs Mərkəzi (demo)'], [['Repetitor', 'Tutor'], 'Müstəqil']],
    portfolio: [
      [['Abituriyentlər üçün riyaziyyat video dərsləri', 'Maths video lessons for applicants'], ['10 qısa dərs: tənliklər, funksiyalar, həndəsə.', '10 short lessons: equations, functions, geometry.']],
      [['IELTS danışıq hazırlığı proqramı', 'IELTS speaking preparation programme'], ['8 dərslik plan, nümunə suallar və rəy.', 'An 8-lesson plan, sample questions and feedback.']],
      [['Fizika məsələ toplusu (həllərlə)', 'Physics problem set (with solutions)'], ['50 məsələ, addım-addım izahla.', '50 problems, with step-by-step explanations.']],
      [['Məktəblilər üçün məntiq dərsləri', 'Logic lessons for schoolchildren'], ['Oyunlarla məntiq və problem həlli kursu.', 'A course in logic and problem solving through games.']],
      [['Biznes ingilis dili kursu (qrup)', 'Business English course (group)'], ['Şirkət əməkdaşları üçün 10 dərslik kurs.', 'A 10-lesson course for company staff.']],
    ],
    services: [
      [['Riyaziyyat üzrə fərdi dərslər', 'Private maths lessons'], ['Məktəblilər və abituriyentlər üçün onlayn dərslər, fərdi plan ilə.', 'Online lessons for pupils and applicants, with a personal plan.']],
      [['İngilis dili dərsləri (onlayn)', 'English lessons (online)'], ['Danışıq, qrammatika və IELTS hazırlığı, səviyyə testi ilə.', 'Speaking, grammar and IELTS prep, with a level test.']],
    ],
    price: [15, 50, 90], days: [1, 7, 14],
    jobs: [
      [['Abituriyent üçün riyaziyyat repetitoru', 'Maths tutor for a university applicant'], ['Həftədə 2 dərs, onlayn. Tənliklər və həndəsə üzrə zəif tərəflər var.', '2 lessons a week, online. Weak spots in equations and geometry.'], 120, 30],
      [['IELTS danışıq hazırlığı üçün müəllim', 'Teacher for IELTS speaking prep'], ['1 ay ərzində 8 onlayn dərs lazımdır.', 'We need 8 online lessons within 1 month.'], 160, 30],
      [['Məktəbli üçün fizika dərsləri', 'Physics lessons for a schoolchild'], ['9-cu sinif, həftədə 1 dərs, Bakıda əyani və ya onlayn.', 'Year 9, 1 lesson a week, in person in Baku or online.'], 80, 30],
    ],
  },
  {
    key: 'cake', sub: 'cakes', theme: 'cake', template: 'cake',
    skills: ['Tort', 'Şirniyyat', 'Kapkeyk', 'Milli şirniyyat', 'Krem dekorasiya'],
    bio: ['Evdə təbii ərzaqla sifarişlə tort, kapkeyk və milli şirniyyat bişirirəm.', 'I bake cakes, cupcakes and national sweets to order at home, with natural ingredients.'],
    headlines: [
      ['Ev tortları · ad günü və toy', 'Home cakes · birthdays and weddings'],
      ['Kapkeyk və desert setləri', 'Cupcake and dessert sets'],
      ['Milli şirniyyatlar · şəkərbura, paxlava', 'National sweets · shakarbura, pakhlava'],
      ['Sifarişlə tort və şirniyyat', 'Cakes and sweets to order'],
    ],
    experience: [[['Qənnadı ustası', 'Pastry cook'], 'Ev mətbəxi']],
    portfolio: [
      [['Uşaq ad günü üçün iki mərtəbəli tort', 'Two-tier cake for a child\'s birthday'], ['Kosmos mövzusu, şəkər pastası fiqurları.', 'A space theme with sugar paste figures.']],
      [['Toy üçün üç mərtəbəli tort', 'Three-tier wedding cake'], ['Təbii güllər və krem dekorasiya, 60 nəfərlik.', 'Natural flowers and cream decoration, for 60 people.']],
      [['Ofis tədbiri üçün kapkeyk seti', 'Cupcake set for an office event'], ['48 kapkeyk, şirkət rənglərində.', '48 cupcakes in the company\'s colours.']],
      [['Novruz üçün milli şirniyyat qutuları', 'National sweet boxes for Novruz'], ['Şəkərbura, paxlava və qoğal — 30 qutu.', 'Shakarbura, pakhlava and gogal — 30 boxes.']],
      [['Meyvəli çizkeyk', 'Fruit cheesecake'], ['Mövsümi meyvələrlə, 12 nəfərlik.', 'With seasonal fruit, for 12 people.']],
    ],
    services: [
      [['Sifarişlə ad günü tortu', 'Custom birthday cake'], ['Təbii kərə yağı və təzə meyvə ilə, dizayn birlikdə seçilir.', 'With natural butter and fresh fruit; we choose the design together.']],
      [['Kapkeyk və milli şirniyyat setləri', 'Cupcake and national sweet sets'], ['Tədbir və bayramlar üçün qutularda şirniyyat.', 'Sweets in boxes for events and holidays.']],
    ],
    price: [35, 70, 130], days: [1, 2, 3],
    jobs: [
      [['Ad günü üçün 15 nəfərlik tort', 'A cake for 15 people for a birthday'], ['Şokoladlı tort, üzərində yazı. Bakı, Nəsimi rayonundan götürə bilərəm.', 'A chocolate cake with lettering. I can pick it up in Nasimi, Baku.'], 60, 4],
      [['Ofis tədbiri üçün 40 kapkeyk', '40 cupcakes for an office event'], ['Korporativ rənglərdə kapkeyk, çatdırılma ilə.', 'Cupcakes in corporate colours, with delivery.'], 90, 5],
      [['Novruz üçün 20 qutu milli şirniyyat', '20 boxes of national sweets for Novruz'], ['Şəkərbura və paxlava, əməkdaşlara hədiyyə üçün.', 'Shakarbura and pakhlava, as gifts for employees.'], 200, 10],
    ],
  },
  {
    key: 'data', sub: 'data-analysis', theme: 'data', template: 'data',
    skills: ['Power BI', 'SQL', 'Python', 'Məlumat analizi', 'Excel'],
    bio: ['Məlumatları qərar qəbul etməyə kömək edən aydın hesabat və dashboardlara çevirirəm.', 'I turn data into clear reports and dashboards that help decision-making.'],
    headlines: [
      ['Məlumat analitiki · Power BI və SQL', 'Data analyst · Power BI and SQL'],
      ['Python ilə məlumat analizi', 'Data analysis with Python'],
      ['BI developer · dashboardlar', 'BI developer · dashboards'],
      ['Sorğu və statistik analiz', 'Survey and statistical analysis'],
    ],
    experience: [[['Məlumat analitiki', 'Data analyst'], 'Uydurma Bank (demo)'], [['BI analitik', 'BI analyst'], 'Uydurma Pərakəndə (demo)']],
    portfolio: [
      [['Pərakəndə satış dashboardu (Power BI)', 'Retail sales dashboard (Power BI)'], ['12 mağazanın göstəriciləri bir interaktiv hesabatda.', 'Metrics for 12 shops in one interactive report.']],
      [['Python ilə müştəri seqmentasiyası', 'Customer segmentation with Python'], ['5000 müştəri, klasterləşmə və vizuallaşdırma.', '5,000 customers, clustering and visualisation.']],
      [['SQL ilə anbar hesabatları', 'Inventory reports with SQL'], ['Avtomatik həftəlik hesabat sorğuları.', 'Automatic weekly report queries.']],
      [['Sorğu nəticələrinin statistik analizi', 'Statistical analysis of survey results'], ['1200 cavab, kəsişmə analizi və tövsiyələr.', '1,200 responses, cross-tab analysis and recommendations.']],
      [['Marketinq kampaniyalarının effektivlik hesabatı', 'Marketing campaign performance report'], ['Kanallar üzrə xərc və gəlir müqayisəsi.', 'Spend and revenue compared by channel.']],
    ],
    services: [
      [['Power BI ilə interaktiv dashboard', 'Interactive dashboard with Power BI'], ['Satış, anbar və ya maliyyə məlumatlarınızdan interaktiv hesabat.', 'An interactive report from your sales, inventory or financial data.']],
      [['Python və SQL ilə məlumat analizi', 'Data analysis with Python and SQL'], ['Məlumatın təmizlənməsi, analiz və qrafiklərlə hesabat.', 'Data cleaning, analysis and a report with charts.']],
    ],
    price: [80, 180, 350], days: [3, 6, 10],
    jobs: [
      [['Satış məlumatları üçün Power BI dashboard', 'Power BI dashboard for sales data'], ['Excel-dəki aylıq satışlardan interaktiv dashboard lazımdır.', 'We need an interactive dashboard from monthly sales in Excel.'], 250, 10],
      [['Sorğu nəticələrinin analizi və hesabat', 'Survey results analysis and report'], ['800 cavab, qrafiklər və qısa nəticələr.', '800 responses, charts and short conclusions.'], 120, 7],
      [['SQL ilə hesabat sorğuları', 'Reporting queries in SQL'], ['Mövcud baza üçün 6 hesabat sorğusu yazılmalıdır.', 'Six reporting queries must be written for an existing database.'], 100, 5],
    ],
  },
  {
    key: 'ai', sub: 'transcription', theme: 'document', template: 'generic',
    skills: ['Transkripsiya', 'Məlumat etiketləmə', 'Azərbaycan dili', 'Subtitr', 'Diqqətlilik'],
    bio: ['Audio yazıları mətnə çevirir, AI layihələri üçün mətn və şəkil etiketləyirəm.', 'I transcribe audio recordings and label text and images for AI projects.'],
    headlines: [
      ['Transkripsiya · Azərbaycan dili', 'Transcription · Azerbaijani'],
      ['Məlumat etiketləmə · AI layihələri', 'Data labelling · AI projects'],
      ['Transkripsiya və subtitr', 'Transcription and subtitles'],
      ['AI cavablarının qiymətləndirilməsi', 'AI answer evaluation'],
    ],
    experience: [[['Transkripsiya operatoru', 'Transcription operator'], 'Uydurma Dil Laboratoriyası (demo)'], [['Məlumat etiketləmə mütəxəssisi', 'Data labelling specialist'], 'Uydurma AI Layihəsi (demo)']],
    portfolio: [
      [['Podkastın transkripsiyası (3 saat)', 'Podcast transcription (3 hours)'], ['Danışan etiketləri və zaman nişanları ilə.', 'With speaker labels and timestamps.']],
      [['1000 cümlənin emosiya etiketləməsi', 'Emotion labelling of 1,000 sentences'], ['Müsbət, mənfi, neytral — 98% dəqiqlik.', 'Positive, negative, neutral — 98% accuracy.']],
      [['Müsahibələrin mətnə çevrilməsi', 'Turning interviews into text'], ['12 müsahibə, şivə qeydləri ilə.', '12 interviews, with dialect notes.']],
      [['Məhsul şəkillərinin kateqoriyalaşdırılması', 'Categorising product images'], ['2000 şəkil, 15 kateqoriya.', '2,000 images, 15 categories.']],
      [['Video üçün subtitr faylları (SRT)', 'Subtitle files for videos (SRT)'], ['20 video, AZ və EN subtitr.', '20 videos, AZ and EN subtitles.']],
    ],
    services: [
      [['Azərbaycan dilində audio transkripsiyası', 'Azerbaijani audio transcription'], ['Danışan etiketləri və zaman nişanları ilə dəqiq mətn.', 'Accurate text with speaker labels and timestamps.']],
      [['AI üçün mətn və şəkil etiketləmə', 'Text and image labelling for AI'], ['Təlimata uyğun, ardıcıl və yoxlanılmış etiketləmə.', 'Consistent, checked labelling that follows the guidelines.']],
    ],
    price: [15, 35, 70], days: [1, 3, 5],
    jobs: [
      [['2 saatlıq müsahibənin transkripsiyası', 'Transcribing a 2-hour interview'], ['Azərbaycan dilində, danışan etiketləri ilə.', 'In Azerbaijani, with speaker labels.'], 50, 3],
      [['500 cümlənin etiketləməsi (AI)', 'Labelling 500 sentences (AI)'], ['Mövzu və emosiya üzrə etiketləmə, təlimat əlavə olunub.', 'Labelling by topic and emotion; guidelines are attached.'], 40, 4],
      [['Videolar üçün subtitr hazırlanması', 'Making subtitles for videos'], ['10 qısa video üçün AZ subtitr (SRT).', 'AZ subtitles (SRT) for 10 short videos.'], 60, 5],
    ],
  },
  {
    key: 'support', sub: 'tech-support', theme: 'code', template: 'generic',
    skills: ['Müştəri dəstəyi', 'Çat dəstəyi', 'E-poçt yazışması', 'CRM', 'Rus dili'],
    bio: ['Onlayn mağaza və xidmətlər üçün çat və e-poçt vasitəsilə nəzakətli müştəri dəstəyi verirəm.', 'I provide polite customer support by chat and email for online shops and services.'],
    headlines: [
      ['Müştəri dəstəyi operatoru · çat və e-poçt', 'Customer support agent · chat and email'],
      ['Çoxdilli müştəri dəstəyi · AZ / RU / EN', 'Multilingual customer support · AZ / RU / EN'],
      ['Müştəri xidməti · sifariş və qaytarma sualları', 'Customer service · orders and returns'],
      ['Müştəri dəstəyi və CRM', 'Customer support and CRM'],
    ],
    experience: [[['Müştəri dəstəyi operatoru', 'Customer support agent'], 'Uydurma Telekom (demo)'], [['Çağrı mərkəzi operatoru', 'Call centre agent'], 'Uydurma Bank (demo)']],
    portfolio: [
      [['Onlayn mağaza üçün çat dəstəyi', 'Chat support for an online shop'], ['Gündə 80+ müraciət, 95% məmnunluq.', '80+ enquiries a day, 95% satisfaction.']],
      [['Hazır cavab şablonları kitabçası', 'Handbook of ready reply templates'], ['40 tipik sual üçün nəzakətli cavablar.', 'Polite replies for 40 typical questions.']],
      [['CRM-də müraciətlərin qeydiyyatı', 'Logging enquiries in a CRM'], ['Həftəlik hesabat və kateqoriyalar.', 'Weekly report and categories.']],
      [['Turistlər üçün çoxdilli dəstək', 'Multilingual support for tourists'], ['Rus və ingilis dilində bron sorğuları.', 'Booking enquiries in Russian and English.']],
      [['Geri qaytarma prosesinin sənədləşdirilməsi', 'Documenting the returns process'], ['Addım-addım təlimat və FAQ.', 'Step-by-step guide and FAQ.']],
    ],
    services: [
      [['Onlayn mağaza üçün çat və e-poçt dəstəyi', 'Chat and email support for online shops'], ['Müştəri suallarına sürətli və nəzakətli cavab, gündəlik hesabat.', 'Fast, polite answers to customer questions, with a daily report.']],
      [['Çoxdilli müştəri dəstəyi (AZ/RU/EN)', 'Multilingual customer support (AZ/RU/EN)'], ['Üç dildə çat və e-poçt dəstəyi.', 'Chat and email support in three languages.']],
    ],
    price: [40, 120, 250], days: [1, 7, 30],
    jobs: [
      [['Onlayn mağaza üçün çat dəstəyi operatoru', 'Chat support agent for an online shop'], ['Axşam növbəsi, sifariş statusu və geri qaytarma sualları.', 'Evening shift, order status and returns questions.'], 200, 30],
      [['Rus dilində e-poçt dəstəyi', 'Email support in Russian'], ['Gündə 30 e-poçta cavab, hazır şablonlarla.', 'Reply to 30 emails a day, with ready templates.'], 150, 30],
      [['Müştəri suallarına cavab şablonları', 'Reply templates for customer questions'], ['30 tipik sual üçün nəzakətli cavab şablonları yazılmalıdır.', 'Polite reply templates must be written for 30 typical questions.'], 50, 4],
    ],
  },
  {
    key: 'copy', sub: 'copywriting', theme: 'document', template: 'generic',
    skills: ['Kopiraytinq', 'Məqalə yazma', 'SEO mətnlər', 'Redaktə', 'Məhsul təsviri'],
    bio: ['Satış, sayt və sosial media üçün aydın və təsirli mətnlər yazıram.', 'I write clear, persuasive texts for sales, websites and social media.'],
    headlines: [
      ['Kopirayter · reklam və satış mətnləri', 'Copywriter · advertising and sales copy'],
      ['SEO məqalələri və bloq yazıları', 'SEO articles and blog posts'],
      ['Məhsul təsvirləri və kataloq mətnləri', 'Product descriptions and catalogue copy'],
      ['Kopiraytinq və redaktə', 'Copywriting and editing'],
    ],
    experience: [[['Kopirayter', 'Copywriter'], 'Uydurma Reklam Agentliyi (demo)'], [['Jurnalist', 'Journalist'], 'Uydurma Xəbər Portalı (demo)']],
    portfolio: [
      [['Onlayn mağaza üçün 100 məhsul təsviri', '100 product descriptions for an online shop'], ['SEO açar sözləri ilə qısa və satışyönümlü mətnlər.', 'Short, sales-focused texts with SEO keywords.']],
      [['Turizm bloqu üçün 10 məqalə', '10 articles for a travel blog'], ['Hər biri 1000 söz, SEO optimallaşdırılmış.', '1,000 words each, SEO-optimised.']],
      [['Korporativ sayt mətnləri', 'Corporate website copy'], ['Haqqımızda, xidmətlər və FAQ bölmələri.', 'About us, services and FAQ sections.']],
      [['Sosial media kampaniyası üçün mətnlər', 'Copy for a social media campaign'], ['20 post mətni və çağırışlar.', '20 post texts and calls to action.']],
      [['E-poçt bülleteni seriyası', 'Email newsletter series'], ['6 məktub, açılma faizi 38%.', '6 emails, 38% open rate.']],
    ],
    services: [
      [['Sayt və satış mətnləri (kopiraytinq)', 'Website and sales copy (copywriting)'], ['Brendinizin səsinə uyğun aydın və təsirli mətnlər.', 'Clear, persuasive copy in your brand\'s voice.']],
      [['SEO məqalələri və bloq yazıları', 'SEO articles and blog posts'], ['Açar söz araşdırması ilə oxunaqlı məqalələr.', 'Readable articles based on keyword research.']],
    ],
    price: [20, 50, 100], days: [2, 4, 7],
    jobs: [
      [['Onlayn mağaza üçün 50 məhsul təsviri', '50 product descriptions for an online shop'], ['Qısa, satışyönümlü və SEO-ya uyğun mətnlər lazımdır.', 'We need short, sales-focused, SEO-friendly texts.'], 80, 6],
      [['Korporativ sayt üçün mətnlər', 'Copy for a corporate website'], ['5 səhifə: haqqımızda, xidmətlər, FAQ.', '5 pages: about us, services, FAQ.'], 100, 7],
      [['Bloq üçün 5 SEO məqaləsi', '5 SEO articles for a blog'], ['Hər biri 800 söz, mövzular hazırdır.', '800 words each; the topics are ready.'], 90, 10],
    ],
  },
  {
    key: 'hand', sub: 'handmade', theme: 'gift', template: 'handmade',
    skills: ['Əl işi', 'Toxuculuq', 'Hədiyyə qutusu', 'Şam hazırlama', 'Tikmə'],
    bio: ['Evdə əl işi hədiyyələr, toxunma əşyalar və korporativ hədiyyə qutuları hazırlayıram.', 'I make handmade gifts, knitted items and corporate gift boxes at home.'],
    headlines: [
      ['Əl işləri · hədiyyə qutuları', 'Handicrafts · gift boxes'],
      ['Toxuculuq · şərf, papaq, uşaq geyimi', 'Knitting · scarves, hats, children\'s clothes'],
      ['Ətirli şamlar və dekor', 'Scented candles and decor'],
      ['Tikmə və milli naxışlı hədiyyələr', 'Embroidery and gifts with national patterns'],
    ],
    experience: [[['Əl işi ustası', 'Handicraft maker'], 'Ev emalatxanası']],
    portfolio: [
      [['Novruz üçün korporativ hədiyyə qutuları', 'Corporate gift boxes for Novruz'], ['50 qutu, milli motivlər və şirkət loqosu.', '50 boxes, national motifs and the company logo.']],
      [['Əl ilə toxunmuş şərf kolleksiyası', 'Hand-knitted scarf collection'], ['Yun şərflər, 6 rəng.', 'Wool scarves, 6 colours.']],
      [['Soya mumundan ətirli şamlar', 'Scented candles from soy wax'], ['Hədiyyə setləri, şüşə qablarda.', 'Gift sets in glass jars.']],
      [['Kəlağayı naxışlı tikmə yastıqlar', 'Embroidered cushions with kalaghayi patterns'], ['Dekor üçün 10 yastıq üzü.', '10 cushion covers for decor.']],
      [['Uşaq üçün toxunma oyuncaqlar', 'Knitted toys for children'], ['Təbii pambıq ipdən, təhlükəsiz.', 'Made from natural cotton yarn, safe.']],
    ],
    services: [
      [['Əl işi hədiyyə qutuları', 'Handmade gift boxes'], ['Bayram və korporativ tədbirlər üçün fərdi qutular.', 'Custom boxes for holidays and corporate events.']],
      [['Toxunma şərf və papaq (sifarişlə)', 'Knitted scarves and hats (to order)'], ['İstədiyiniz rəng və ölçüdə, toplu sifariş mümkündür.', 'In the colour and size you want; bulk orders possible.']],
    ],
    price: [20, 45, 90], days: [3, 6, 10],
    jobs: [
      [['Əməkdaşlar üçün 30 hədiyyə qutusu', '30 gift boxes for employees'], ['Yeni il üçün milli motivli qutular, şirkət loqosu ilə.', 'Boxes with national motifs for New Year, with the company logo.'], 450, 14],
      [['Əl ilə toxunmuş 20 şərf', '20 hand-knitted scarves'], ['Korporativ hədiyyə üçün, iki rəngdə.', 'As a corporate gift, in two colours.'], 400, 21],
      [['Toy üçün ətirli şam hədiyyələri', 'Scented candle favours for a wedding'], ['80 kiçik şam, etiketlə.', '80 small candles, with labels.'], 240, 14],
    ],
  },
  {
    key: 'ui', sub: 'uiux', theme: 'web', template: 'website',
    skills: ['Figma', 'UI dizayn', 'UX araşdırma', 'Mobil interfeys', 'Prototip'],
    bio: ['Mobil tətbiq və saytlar üçün Figma-da istifadəsi rahat interfeyslər dizayn edirəm.', 'I design easy-to-use interfaces for mobile apps and websites in Figma.'],
    headlines: [
      ['UI/UX dizayner · Figma', 'UI/UX designer · Figma'],
      ['Mobil tətbiq interfeysi dizayneri', 'Mobile app interface designer'],
      ['Veb interfeys və dizayn sistemləri', 'Web interfaces and design systems'],
      ['UX araşdırma və prototip', 'UX research and prototyping'],
    ],
    experience: [[['UI/UX dizayner', 'UI/UX designer'], 'Uydurma Studiya (demo)'], [['Məhsul dizayneri', 'Product designer'], 'Uydurma Fintex (demo)']],
    portfolio: [
      [['Çatdırılma tətbiqi üçün mobil interfeys', 'Mobile interface for a delivery app'], ['24 ekran, Figma prototipi və istifadəçi testi.', '24 screens, a Figma prototype and user testing.']],
      [['Bank tətbiqi üçün dizayn sistemi', 'Design system for a banking app'], ['60+ komponent, açıq və tünd rejim.', '60+ components, light and dark mode.']],
      [['Onlayn mağaza saytının UX yenilənməsi', 'UX redesign of an online shop'], ['Səbətdən imtina 18% azaldı.', 'Cart abandonment fell by 18%.']],
      [['Klinika üçün qeydiyyat tətbiqi', 'Booking app for a clinic'], ['Wireframe-dən hazır dizayna qədər.', 'From wireframes to final design.']],
      [['Təhsil platforması üçün dashboard', 'Dashboard for an education platform'], ['Müəllim və şagird panelləri.', 'Teacher and student panels.']],
    ],
    services: [
      [['Mobil tətbiq UI/UX dizaynı (Figma)', 'Mobile app UI/UX design (Figma)'], ['Ekranlar, prototip və developer üçün hazır fayllar.', 'Screens, a prototype and developer-ready files.']],
      [['Sayt interfeysi və dizayn sistemi', 'Website interface and design system'], ['Figma-da komponentlər və responsive ekranlar.', 'Components and responsive screens in Figma.']],
    ],
    price: [120, 300, 600], days: [4, 8, 15],
    jobs: [
      [['Mobil tətbiq üçün 10 ekran dizaynı (Figma)', '10 screen designs for a mobile app (Figma)'], ['Fitnes tətbiqi: qeydiyyat, məşq planı, profil. Prototip ilə.', 'A fitness app: sign-up, workout plan, profile. With a prototype.'], 300, 12],
      [['Onlayn mağaza üçün UX audit', 'UX audit for an online shop'], ['Səbət və ödəniş axınının yoxlanması və təkliflər.', 'Review of the cart and checkout flow, with suggestions.'], 150, 6],
      [['Sayt üçün interfeys dizaynı', 'Interface design for a website'], ['Korporativ saytın 6 səhifəsi Figma-da, responsive.', '6 pages of a corporate site in Figma, responsive.'], 250, 10],
    ],
  },
  {
    key: 'acc', sub: 'excel', theme: 'sheet', template: 'excel',
    skills: ['Mühasibat', 'Excel', '1C', 'Vergi bəyannaməsi', 'Maliyyə hesabatı'],
    bio: ['Kiçik bizneslər üçün mühasibat uçotu, Excel cədvəlləri və maliyyə hesabatları hazırlayıram.', 'I do bookkeeping, Excel spreadsheets and financial reports for small businesses.'],
    headlines: [
      ['Mühasib · kiçik bizneslər üçün uçot', 'Accountant · bookkeeping for small businesses'],
      ['Mühasibat və Excel hesabatları', 'Accounting and Excel reports'],
      ['1C və maliyyə hesabatları', '1C and financial reports'],
      ['Mühasibat uçotu · fərdi sahibkarlar', 'Bookkeeping · sole traders'],
    ],
    experience: [[['Mühasib', 'Accountant'], 'Uydurma Audit (demo)'], [['Baş mühasib köməkçisi', 'Assistant chief accountant'], 'Uydurma Ticarət (demo)']],
    portfolio: [
      [['Kafe üçün aylıq gəlir-xərc uçotu', 'Monthly income and expense tracking for a café'], ['Excel şablonu və aylıq hesabat.', 'An Excel template and a monthly report.']],
      [['Fərdi sahibkar üçün vergi hazırlığı', 'Tax preparation for a sole trader'], ['Rüblük hesablamalar və sənədlər.', 'Quarterly calculations and documents.']],
      [['Kiçik şirkət üçün maliyyə hesabatı', 'Financial report for a small company'], ['Balans, mənfəət-zərər və pul axını.', 'Balance sheet, profit and loss and cash flow.']],
      [['Anbar və maya dəyəri hesablaması', 'Inventory and cost calculation'], ['Excel-də məhsul maya dəyəri modeli.', 'A product cost model in Excel.']],
      [['Əmək haqqı cədvəli', 'Payroll spreadsheet'], ['20 işçi üçün avtomatik hesablama.', 'Automatic calculation for 20 employees.']],
    ],
    services: [
      [['Kiçik biznes üçün mühasibat uçotu', 'Bookkeeping for small businesses'], ['Gəlir-xərc uçotu, Excel hesabatları və aylıq xülasə.', 'Income and expense tracking, Excel reports and a monthly summary.']],
      [['Excel-də maliyyə hesabatı və büdcə', 'Financial report and budget in Excel'], ['Mənfəət-zərər, pul axını və büdcə şablonu.', 'Profit and loss, cash flow and a budget template.']],
    ],
    price: [40, 90, 180], days: [2, 5, 10],
    jobs: [
      [['Kafe üçün aylıq mühasibat uçotu', 'Monthly bookkeeping for a café'], ['Gəlir və xərclərin Excel-də uçotu, aylıq hesabat.', 'Tracking income and expenses in Excel, with a monthly report.'], 120, 30],
      [['Excel-də maya dəyəri hesablaması', 'Cost calculation in Excel'], ['30 məhsul üçün maya dəyəri və qiymət modeli.', 'A cost and pricing model for 30 products.'], 70, 5],
      [['Əmək haqqı cədvəlinin hazırlanması', 'Preparing a payroll spreadsheet'], ['15 işçi, avtomatik hesablama və aylıq çap forması.', '15 employees, automatic calculation and a monthly print form.'], 60, 4],
    ],
  },
]

/** Uydurma adlar (sahə başına 4 nəfər) */
const NAMES: Array<[string, string]> = [
  ['Elçin', 'Qasımov'], ['Lalə', 'Rüstəmova'], ['Toğrul', 'Həsənli'], ['Nərgiz', 'Abbasova'],
  ['Zərif', 'Hüseynova'], ['Kənan', 'Məlikov'], ['Aynur', 'Səlimova'], ['Ramil', 'Bağırov'],
  ['Sevinc', 'Quliyeva'], ['Emil', 'Rəhimov'], ['Fidan', 'Əhmədova'], ['Cavid', 'İsmayılzadə'],
  ['Rəna', 'Novruzova'], ['Teymur', 'Kazımov'], ['Gülnar', 'Vəliyeva'], ['Ülvi', 'Sadıqov'],
  ['Nigar', 'Məmmədova'], ['Elnur', 'Paşayev'], ['Aytən', 'Hacıyeva'], ['Səməd', 'Orucov'],
  ['Könül', 'Babayeva'], ['Ruslan', 'Əliyev'], ['Xədicə', 'Nəsirova'], ['Pərviz', 'Hümbətov'],
  ['Arzu', 'Cəfərli'], ['Vüsal', 'Qurbanov'], ['Mehriban', 'Əsgərli'], ['Anar', 'Şirinov'],
  ['Səbinə', 'Mirzəyeva'], ['Rauf', 'Əzizov'], ['Turan', 'Abdullayeva'], ['İlkin', 'Nağıyev'],
  ['Günel', 'Muradova'], ['Orxan', 'Əlizadə'], ['Ləman', 'İbrahimova'], ['Fuad', 'Rzayev'],
  ['Nərmin', 'Yusifova'], ['Tural', 'Həmidov'], ['Şəbnəm', 'Kərimova'], ['Elvin', 'Səfərli'],
  ['Aysel', 'Mehdiyeva'], ['Zaur', 'Hüseynli'], ['Ülkər', 'Tağıyeva'], ['Rəşad', 'Məmmədli'],
  ['Mələk', 'Allahverdiyeva'], ['Samir', 'Rəsulov'], ['Dilarə', 'Nəbiyeva'], ['Kamal', 'Əkbərov'],
  ['Səidə', 'Zeynalova'], ['Murad', 'Həsənov'], ['Lamiyə', 'Qəhrəmanova'], ['Nicat', 'Əfəndiyev'],
  ['Pərvanə', 'Sultanova'], ['Rüfət', 'Bəşirov'], ['Ayan', 'Mustafayeva'], ['Eldar', 'Musayev'],
  ['Gülşən', 'Əhmədli'], ['Vəli', 'İsgəndərov'], ['Nailə', 'Cabbarova'], ['Ceyhun', 'Hacıyev'],
  ['Səadət', 'Rəhimli'], ['Azər', 'Sərdarov'], ['Leyli', 'Fərzəliyeva'], ['Bəhruz', 'Nuriyev'],
]

const PLACES: Array<[string, string]> = [
  ['Bakı', 'Yasamal'], ['Gəncə', 'Kəpəz'], ['Bakı', 'Nəsimi'], ['Sumqayıt', 'Mərkəz'],
  ['Bakı', 'Nərimanov'], ['Şəki', 'Mərkəz'], ['Bakı', 'Xətai'], ['Lənkəran', 'Mərkəz'],
  ['Bakı', 'Səbail'], ['Quba', 'Mərkəz'], ['Mingəçevir', 'Mərkəz'], ['Qəbələ', 'Mərkəz'],
]

/** Ad başına profil fərqləri: təcrübə ili, yeni hesab, LinkedIn PDF */
const PROFILES = [
  { years: 7, isNew: false, linkedin: true, posts: 4, reviews: 3 },
  { years: 3, isNew: false, linkedin: false, posts: 3, reviews: 2 },
  { years: 10, isNew: true, linkedin: true, posts: 0, reviews: 0 },
  { years: 1, isNew: false, linkedin: false, posts: 2, reviews: 1 },
]

/** Artıq tərcüməsi olan ümumi rəy mətnləri */
const REVIEW_TEXTS = [
  'Hər şey vaxtında və razılaşdığımız kimi oldu. Ünsiyyət çox rahat idi.',
  'Peşəkar yanaşma, suallarıma tez cavab verdi. Yenə müraciət edəcəyəm.',
  'Nəticə gözləntimdən də yaxşı alındı. Təşəkkürlər!',
  'Kiçik düzəlişləri dərhal etdi, çox razı qaldım.',
  'Tapşırığı düzgün başa düşdü və əlavə faydalı təkliflər verdi.',
  'Qiymət-keyfiyyət nisbəti əladır, hər kəsə tövsiyə edirəm.',
  'Yaxşı iş idi, sadəcə ilk variantda bir neçə düzəliş lazım oldu.',
]
const REVIEWERS = ['Aydan M.', 'Kamal H.', 'Səbinə Q.', 'Nicat Ə.', 'Ülviyyə R.', 'Fərid S.', 'Lalə T.', 'Elşən B.']
const CLIENTS = ['u_narmin', 'u_rashad', 'u_bilal', 'u_zaur']

const LANGS: Record<string, string[]> = {
  tr: ['Azərbaycan', 'İngilis', 'Rus'],
  support: ['Azərbaycan', 'Rus', 'İngilis'],
  tutor: ['Azərbaycan', 'İngilis'],
}

export function extendMoreMatch(db: DB, now: Date): DB {
  const pk = (az: string, en: string) => T(az, en)
  const basicName = pk('Əsas', 'Basic')
  const stdName = pk('Standart', 'Standard')
  const premName = 'Premium'

  AREAS.forEach((area, ai) => {
    area.headlines.forEach((hl, k) => {
      const n = ai * 4 + k
      const [first, last] = NAMES[n % NAMES.length]
      const [city, district] = PLACES[n % PLACES.length]
      const prof = PROFILES[k]
      const id = `u_x${String(n + 1).padStart(2, '0')}`
      const years = prof.years + (ai % 3)
      const exp = area.experience[k % area.experience.length]
      const start = 2026 - years

      const yearsAz = `${years} ildir bu sahədə işləyirəm.`
      const yearsEn = years === 1 ? 'I have worked in this field for 1 year.' : `I have worked in this field for ${years} years.`
      const newAz = prof.isNew ? ' Compass-da yeniyəm — işlərim CV və LinkedIn-də.' : ''
      const newEn = prof.isNew ? ' I\'m new on Compass — my work is in my CV and LinkedIn.' : ''
      const bio = T(`${area.bio[0]} ${yearsAz}${newAz}`, `${area.bio[1]} ${yearsEn}${newEn}`)
      const headline = T(hl[0], hl[1])
      const skills = area.skills.map((s) => s)

      const period = T(`${start} — indi`, `${start} — present`)
      const expTitle = T(exp[0][0], exp[0][1])
      const company = exp[1]
      const expDesc = T(`${area.portfolio[k % 5][0][0]} və oxşar layihələr.`, `${area.portfolio[k % 5][0][1]} and similar projects.`)

      const user: User = {
        id,
        firstName: first,
        lastName: last,
        email: `${id.slice(2)}@demo.compass`,
        rolePreference: 'freelancer',
        headline,
        bio,
        city,
        district,
        coords: approxCoords(city, district),
        locationConsent: true,
        languages: LANGS[area.key] ?? ['Azərbaycan', 'Rus'],
        skills,
        links: prof.linkedin ? { linkedin: `https://www.linkedin.com/in/${id.slice(2)}-demo` } : {},
        privacy: { publicProfile: true, cvPublic: true, portfolioPublic: true, linksPublic: true, showDistrict: true },
        verification: { email: 'demo', phone: 'demo', identity: 'none', payment: 'none', links: prof.linkedin ? 'added' : 'none' },
        experience: [{ id: `${id}_e1`, title: expTitle, company, period, description: expDesc }],
        education: [],
        certificates: [],
        workPreferences: { remote: true, local: ['cake', 'photo', 'hand', 'tutor'].includes(area.key), availability: k % 2 ? 'part' : 'full' },
        demoCredits: 0,
        profileViews: 10 + ((n * 7) % 90),
        createdAt: daysAgo(prof.isNew ? 3 : 60 + years * 40, now),
        isDemoProfile: true,
      }
      user.cv = {
        fileName: prof.linkedin ? 'Profile.pdf' : `${first}_${last}_CV.pdf`,
        uploadedAt: daysAgo(prof.isNew ? 2 : 90, now),
        source: prof.linkedin ? 'linkedin-pdf' : 'pdf',
        rawText: `${first} ${last} — ${hl[0]}\nTəcrübə: ${exp[0][0]}, ${company}, ${start} — indi. ${area.bio[0]}\nLayihələr: ${area.portfolio.map((p) => p[0][0]).join('; ')}.\nBacarıqlar: ${skills.join(', ')}.`,
      }
      if (!prof.isNew)
        user.demo = {
          completedBaseline: prof.reviews * 4 + years,
          metrics: { onTime: 0.9 + (n % 9) / 100, budget: 0.95, response: 0.85 + (n % 10) / 100, repeat: 0.2 + (n % 5) / 20, recommendations: 0, proposalAcceptance: 0.25 + (n % 4) / 20 },
          online: n % 3 !== 0,
          responseTime: n % 2 ? pk('1 saat', '1 hour') : pk('30 dəqiqə', '30 min'),
        }
      db.users.push(user)

      // Portfolio postları (yeni hesabda yoxdur — sübutlar CV/LinkedIn-dən gəlir)
      const mine: PortfolioItem[] = []
      for (let i = 0; i < prof.posts; i++) {
        const [title, desc] = area.portfolio[(k + i) % area.portfolio.length]
        mine.push({
          id: `p_x${n + 1}_${i + 1}`,
          userId: id,
          title: T(title[0], title[1]),
          description: T(desc[0], desc[1]),
          images: [0, 1, 2].map((j) => `gen:${area.theme}:${(n + 1) * 31 + i * 7 + j * 5}`),
          projectType: i === prof.posts - 1 && k === 3 ? 'practice' : 'client',
          skills: skills.slice(0, 3),
          links: {},
          visibility: 'public',
          views: 12 + ((n + i) * 11) % 70,
          createdAt: daysAgo(20 + i * 45 + (n % 30), now),
          completedAt: `202${i < 2 ? 6 : 5}-0${1 + ((n + i) % 9)}`,
          isDemo: true,
        })
      }
      db.portfolio.push(...mine)

      // Xidmət
      const [sTitle, sDesc] = area.services[k % area.services.length]
      const subId = area.serviceSub ?? area.sub
      const cat = getSubcategory(subId)?.category.id ?? 'other'
      const bump = 1 + (k % 3) * 0.15
      const price = area.price.map((p) => Math.round((p * bump) / 5) * 5) as [number, number, number]
      const service: Service = {
        id: `s_x${n + 1}`,
        freelancerId: id,
        title: T(sTitle[0], sTitle[1]),
        slug: `s-x${n + 1}`,
        categoryId: cat,
        subcategoryId: subId,
        description: T(sDesc[0], sDesc[1]),
        included: [T('Təhvildən əvvəl yoxlama', 'A check before delivery'), T('Redaktə oluna bilən fayllar', 'Editable files')],
        tags: skills.slice(0, 4),
        gallery: [0, 1, 2].map((j) => `gen:${area.theme}:${(n + 1) * 17 + j * 5}`),
        packages: [
          { id: 'basic', name: basicName, price: price[0], deliveryDays: area.days[0], features: [T('Əsas tələblər', 'Core requirements')] },
          { id: 'standard', name: stdName, price: price[1], deliveryDays: area.days[1], features: [T('Genişləndirilmiş həcm', 'Extended scope'), T('2 düzəliş', '2 revisions')] },
          { id: 'premium', name: premName, price: price[2], deliveryDays: area.days[2], features: [T('Tam həcm', 'Full scope'), T('Prioritet dəstək', 'Priority support')] },
        ],
        deliveryTypes: area.key === 'cake' ? ['pickup', 'localdelivery'] : area.key === 'hand' ? ['online', 'localdelivery'] : area.key === 'photo' || area.key === 'tutor' ? ['online', 'inperson'] : ['online'],
        terms: { ...STANDARD_TERMS },
        languages: user.languages,
        city,
        district,
        coords: approxCoords(city, district),
        status: 'active',
        views: 40 + ((n * 13) % 160),
        createdAt: daysAgo(prof.isNew ? 2 : 30 + (n % 60), now),
        isDemo: true,
      }
      db.services.push(service)

      // Rəylər (yalnız demo profillər üçün, "Demo" kimi işarələnib)
      for (let i = 0; i < prof.reviews; i++) {
        const post = mine[i % Math.max(1, mine.length)]
        const r: Review = {
          id: `r_x${n + 1}_${i + 1}`,
          reviewerId: `anon_x${n + 1}_${i + 1}`,
          reviewerName: REVIEWERS[(n + i) % REVIEWERS.length],
          freelancerId: id,
          serviceTitle: post ? post.title : service.title,
          rating: (n + i) % 5 === 0 ? 4 : 5,
          comment: REVIEW_TEXTS[(n + i * 3) % REVIEW_TEXTS.length],
          recommend: true,
          createdAt: daysAgo(15 + i * 50 + (n % 20), now),
          isDemo: true,
        }
        db.reviews.push(r)
      }
    })

    // Açıq elanlar
    area.jobs.forEach(([title, desc, budget, days], j) => {
      const n = ai * 3 + j
      const job: Job = {
        id: `j_x${n + 1}`,
        clientId: CLIENTS[n % CLIENTS.length],
        title: T(title[0], title[1]),
        categoryId: getSubcategory(area.sub)?.category.id ?? 'other',
        subcategoryId: area.sub,
        templateId: area.template,
        description: T(desc[0], desc[1]),
        requirements: [],
        answers: {},
        budget,
        deadline: daysFromNow(days + 3, now),
        deliveryType: area.key === 'cake' ? 'pickup' : area.key === 'photo' ? 'inperson' : area.key === 'hand' ? 'localdelivery' : 'online',
        status: 'open',
        createdAt: daysAgo(1 + (n % 9), now),
        views: 8 + ((n * 9) % 60),
        isDemo: true,
      }
      if (job.deliveryType !== 'online') {
        job.city = 'Bakı'
        job.district = 'Nəsimi'
        job.coords = approxCoords('Bakı', 'Nəsimi')
      }
      db.jobs.push(job)
    })
  })
  return db
}

// Tərcümə lüğəti demo bazası brauzerdə artıq saxlanılanda da dolu olsun: mətnləri bir dəfə boş bazada yaradırıq
extendMoreMatch({ users: [], portfolio: [], services: [], reviews: [], jobs: [] } as unknown as DB, new Date())
