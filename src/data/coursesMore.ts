/**
 * Əlavə mini-kurslar (pullu və pulsuz, AZ və EN). Format: 1 video (fəsillərə bölünmüş), praktiki tapşırıq və quiz.
 * Müəllimlər və reytinqlər uydurmadır (demo). AZ kursların ingilis tərcüməsi T() ilə qeyd olunur.
 */
import { T } from '@/i18n/extra'
import type { Course } from './courses'

const ch = (id: string, title: string, minutes: number, points: string[]) => ({ id, title, minutes, points })

export const MORE_COURSES: Course[] = [
  /* ───────────── Azərbaycan dilində, pullu ───────────── */
  {
    id: 'wordpress-site', skillId: 'web', subcategoryId: 'wordpress', group: 'Texnologiya', lang: 'az', price: 19, level: 'Başlanğıc',
    instructor: 'Elçin Q. (demo)', rating: 4.8, students: 1240,
    title: T('WordPress ilə ilk biznes saytı', 'Your first business website with WordPress'),
    minutes: 70,
    outcome: T('Kiçik bizneslərə 5 səhifəlik sayt təklif edəcəksiniz', 'You will offer 5-page websites to small businesses'),
    lessons: [
      ch('a', T('Domen, hostinq və quraşdırma', 'Domain, hosting and setup'), 20, [
        T('Domen — saytın ünvanı, hostinq — faylların saxlandığı yerdir.', 'The domain is the site\'s address; hosting is where its files live.'),
        T('WordPress-i bir kliklə quraşdırın və admin panelə daxil olun.', 'Install WordPress in one click and log in to the admin panel.'),
        T('Mövzu (tema) seçəndə sürət və mobil görünüşə baxın.', 'When choosing a theme, check speed and the mobile view.'),
      ]),
      ch('b', T('Səhifələr və menyu', 'Pages and menus'), 25, [
        T('Ana səhifə, Xidmətlər, Haqqımızda, Qalereya, Əlaqə — 5 əsas səhifə.', 'Home, Services, About, Gallery, Contact — the 5 core pages.'),
        T('Blok redaktoru ilə başlıq, şəkil və düymə əlavə edin.', 'Add headings, images and buttons with the block editor.'),
        T('Əlaqə forması və xəritə müştəri üçün ən vacib hissədir.', 'The contact form and map matter most to the client.'),
      ]),
      ch('c', T('Sürət, SEO və təhvil', 'Speed, SEO and handover'), 25, [
        T('Şəkilləri sıxın və keş plaginini yandırın.', 'Compress images and turn on a caching plugin.'),
        T('Hər səhifəyə başlıq və təsvir (meta) yazın.', 'Write a title and description (meta) for every page.'),
        T('Müştəriyə admin paneli qısa videoda izah edin.', 'Explain the admin panel to the client in a short video.'),
      ]),
    ],
    task: { title: T('5 səhifəlik demo sayt', '5-page demo website'), steps: [T('Uydurma kafe üçün sayt qurun', 'Build a site for a fictional café'), T('Əlaqə forması əlavə edin', 'Add a contact form'), T('Mobil görünüşü yoxlayın', 'Check the mobile view'), T('Linki portfolioya əlavə edin', 'Add the link to your portfolio')] },
    quiz: [
      { q: T('Hostinq nədir?', 'What is hosting?'), options: [T('Sayt fayllarının saxlandığı server', 'The server where the site files are stored'), T('Saytın adı', 'The site\'s name'), T('Dizayn şablonu', 'A design template')], answer: 0 },
      { q: T('Sayt niyə yavaş aça bilər?', 'Why might a site load slowly?'), options: [T('Sıxılmamış böyük şəkillər', 'Large uncompressed images'), T('Az səhifə', 'Too few pages'), T('Qısa başlıqlar', 'Short headings')], answer: 0 },
      { q: T('Müştəri üçün ən vacib bölmə hansıdır?', 'Which section matters most to the client?'), options: [T('Əlaqə forması', 'The contact form'), T('Footer rəngi', 'The footer colour'), T('Animasiyalar', 'Animations')], answer: 0 },
    ],
  },
  {
    id: 'powerbi-dashboard', skillId: 'data-analysis', subcategoryId: 'powerbi', group: 'Ofis', lang: 'az', price: 24, level: 'Orta səviyyə',
    instructor: 'Aysel M. (demo)', rating: 4.9, students: 860,
    title: T('Power BI: ilk interaktiv dashboard', 'Power BI: your first interactive dashboard'),
    minutes: 75,
    outcome: T('Excel məlumatlarından müştəriyə dashboard təklif edəcəksiniz', 'You will offer clients dashboards built from Excel data'),
    lessons: [
      ch('a', T('Məlumatın yüklənməsi və təmizlənməsi', 'Loading and cleaning data'), 25, [
        T('Excel faylını Power BI-a yükləyin və sütun tiplərini yoxlayın.', 'Load the Excel file into Power BI and check the column types.'),
        T('Power Query ilə boş sətirləri və dublikatları silin.', 'Remove empty rows and duplicates with Power Query.'),
        T('Tarix sütunu hesabatın onurğasıdır.', 'The date column is the backbone of the report.'),
      ]),
      ch('b', T('Vizuallar və filtrlər', 'Visuals and filters'), 25, [
        T('Bir səhifədə 4–6 vizual kifayətdir: KPI kartları, xətt və sütun qrafiki.', '4–6 visuals per page is enough: KPI cards, line and column charts.'),
        T('Slicer ilə ay və filial filtri əlavə edin.', 'Add month and branch filters with slicers.'),
        T('Rəngləri məna üçün işlədin: yaşıl artım, qırmızı azalma.', 'Use colour for meaning: green for growth, red for decline.'),
      ]),
      ch('c', T('Paylaşma və təhvil', 'Sharing and handover'), 25, [
        T('Hesabatı PDF və .pbix kimi təhvil verin.', 'Hand over the report as PDF and .pbix.'),
        T('Hər vizualın nəyi göstərdiyini qısa yazın.', 'Write briefly what each visual shows.'),
        T('Aylıq yeniləmə xidməti əlavə gəlir gətirir.', 'A monthly refresh service brings extra income.'),
      ]),
    ],
    task: { title: T('Satış dashboardu', 'Sales dashboard'), steps: [T('100 sətirlik nümunə satış cədvəli qurun', 'Build a 100-row sample sales table'), T('3 KPI kartı və 2 qrafik əlavə edin', 'Add 3 KPI cards and 2 charts'), T('Ekran şəklini portfolioya əlavə edin', 'Add a screenshot to your portfolio')] },
    quiz: [
      { q: T('Boş sətirləri harada silmək rahatdır?', 'Where is it easiest to remove empty rows?'), options: ['Power Query', T('Vizualda', 'In a visual'), T('PDF-də', 'In the PDF')], answer: 0 },
      { q: T('Bir səhifədə neçə vizual tövsiyə olunur?', 'How many visuals are recommended per page?'), options: ['4–6', '15–20', '1'], answer: 0 },
      { q: T('Slicer nə üçündür?', 'What is a slicer for?'), options: [T('Filtr', 'Filtering'), T('Şrift seçimi', 'Choosing fonts'), T('Faylı saxlamaq', 'Saving the file')], answer: 0 },
    ],
  },
  {
    id: 'figma-mobile', skillId: 'figma', subcategoryId: 'uiux', group: 'Dizayn', lang: 'az', price: 22, level: 'Başlanğıc',
    instructor: 'Səadət R. (demo)', rating: 4.7, students: 930,
    title: T('Figma ilə mobil ekran dizaynı', 'Mobile screen design with Figma'),
    minutes: 65,
    outcome: T('Startaplara mobil tətbiq ekranları təklif edəcəksiniz', 'You will offer mobile app screens to startups'),
    lessons: [
      ch('a', T('Çərçivə, grid və auto layout', 'Frames, grids and auto layout'), 20, [
        T('iPhone çərçivəsi seçin, 4 sütunlu grid qurun.', 'Pick an iPhone frame and set up a 4-column grid.'),
        T('Auto layout düymə və kartları səliqəli saxlayır.', 'Auto layout keeps buttons and cards tidy.'),
        T('Boşluqları 8-in qatları ilə verin: 8, 16, 24.', 'Use spacing in multiples of 8: 8, 16, 24.'),
      ]),
      ch('b', T('Komponentlər və rənglər', 'Components and colours'), 20, [
        T('Düymə, input və kartı komponent edin.', 'Turn buttons, inputs and cards into components.'),
        T('1 əsas, 1 ikinci rəng və neytral tonlar kifayətdir.', 'One primary, one secondary colour and neutrals are enough.'),
        T('Mətn kontrastını yoxlayın — oxunaqlılıq vacibdir.', 'Check text contrast — readability matters.'),
      ]),
      ch('c', T('Prototip və təhvil', 'Prototype and handover'), 25, [
        T('Ekranları bir-birinə bağlayıb klikli prototip qurun.', 'Link screens together into a clickable prototype.'),
        T('Developer üçün ölçüləri Dev Mode-da göstərin.', 'Show measurements for developers in Dev Mode.'),
        T('Müştəriyə prototip linki göndərin.', 'Send the client the prototype link.'),
      ]),
    ],
    task: { title: T('3 ekranlı tətbiq', 'A 3-screen app'), steps: [T('Qeydiyyat, ana səhifə, profil ekranı', 'Sign-up, home and profile screens'), T('Komponentlərlə qurun', 'Build them with components'), T('Prototip linkini portfolioya əlavə edin', 'Add the prototype link to your portfolio')] },
    quiz: [
      { q: T('Boşluqlar üçün hansı say sistemi tövsiyə olunur?', 'Which spacing system is recommended?'), options: [T('8-in qatları', 'Multiples of 8'), T('Təsadüfi', 'Random'), T('Hər yerdə 5', '5 everywhere')], answer: 0 },
      { q: T('Komponent nə üçündür?', 'What is a component for?'), options: [T('Təkrarlanan elementi bir yerdən idarə etmək', 'Controlling a repeated element from one place'), T('Faylı kiçiltmək', 'Shrinking the file'), T('Rəng seçmək', 'Picking colours')], answer: 0 },
      { q: T('Müştəriyə nə göndərilir?', 'What do you send the client?'), options: [T('Prototip linki', 'The prototype link'), T('Yalnız bir şəkil', 'Just one image'), T('Heç nə', 'Nothing')], answer: 0 },
    ],
  },
  {
    id: 'logo-basics', skillId: 'logo', subcategoryId: 'logo', group: 'Dizayn', lang: 'az', price: 15, level: 'Başlanğıc',
    instructor: 'Rəna N. (demo)', rating: 4.8, students: 1510,
    title: T('Loqo dizaynının əsasları', 'Logo design fundamentals'),
    minutes: 55,
    outcome: T('Kiçik bizneslərə loqo və mini brend kitabçası təklif edəcəksiniz', 'You will offer logos and mini brand books to small businesses'),
    lessons: [
      ch('a', T('Brif və araşdırma', 'Brief and research'), 15, [
        T('Müştəridən 5 sual: kim, kimə, nə hiss, rəqiblər, rənglər.', 'Ask the client 5 questions: who, for whom, what feeling, competitors, colours.'),
        T('Rəqiblərin loqolarını bir lövhədə toplayın.', 'Collect competitors\' logos on one board.'),
        T('Kağızda 20 sürətli eskiz çəkin.', 'Draw 20 quick sketches on paper.'),
      ]),
      ch('b', T('Forma, şrift və rəng', 'Shape, type and colour'), 20, [
        T('Sadə forma kiçik ölçüdə də oxunur.', 'A simple shape stays readable at small sizes.'),
        T('Maksimum 2 şrift və 2–3 rəng.', 'At most 2 fonts and 2–3 colours.'),
        T('Ağ-qara versiyada da işləməlidir.', 'It must also work in black and white.'),
      ]),
      ch('c', T('Təqdimat və fayllar', 'Presentation and files'), 20, [
        T('2–3 konsepti real nümunələrdə göstərin: vitrin, vizit kart.', 'Show 2–3 concepts on real mockups: shop window, business card.'),
        T('SVG, PDF və PNG faylları təhvil verin.', 'Deliver SVG, PDF and PNG files.'),
        T('1 səhifəlik istifadə qaydası əlavə edin.', 'Add a one-page usage guide.'),
      ]),
    ],
    task: { title: T('Uydurma brend üçün loqo', 'A logo for a fictional brand'), steps: [T('Brif yazın', 'Write a brief'), T('3 konsept hazırlayın', 'Prepare 3 concepts'), T('Ən yaxşısını mockup-da portfolioya əlavə edin', 'Add the best one on a mockup to your portfolio')] },
    quiz: [
      { q: T('Loqoda maksimum neçə şrift tövsiyə olunur?', 'How many fonts are recommended at most in a logo?'), options: ['2', '5', '8'], answer: 0 },
      { q: T('Loqo hansı versiyada da işləməlidir?', 'In which version must a logo also work?'), options: [T('Ağ-qara', 'Black and white'), T('Yalnız rəngli', 'Colour only'), T('Animasiyalı', 'Animated')], answer: 0 },
      { q: T('Hansı fayl vektordur?', 'Which file is a vector?'), options: ['SVG', 'JPG', 'PNG'], answer: 0 },
    ],
  },
  {
    id: 'capcut-reels', skillId: 'video-editing', subcategoryId: 'reels', group: 'Dizayn', lang: 'az', price: 12, level: 'Başlanğıc',
    instructor: 'Arzu C. (demo)', rating: 4.6, students: 2100,
    title: T('CapCut ilə Reels montajı', 'Reels editing with CapCut'),
    minutes: 45,
    outcome: T('Bizneslərə aylıq Reels montajı təklif edəcəksiniz', 'You will offer monthly Reels editing to businesses'),
    lessons: [
      ch('a', T('Hook: ilk 3 saniyə', 'The hook: the first 3 seconds'), 15, [
        T('Ən maraqlı kadrı əvvələ qoyun.', 'Put the most interesting shot first.'),
        T('Ekranda böyük, qısa yazı: "3 səhv…".', 'Big, short on-screen text: "3 mistakes…".'),
        T('9:16 formatında çəkin və montaj edin.', 'Shoot and edit in 9:16.'),
      ]),
      ch('b', T('Ritm, səs və subtitr', 'Rhythm, sound and subtitles'), 15, [
        T('Kəsimləri musiqinin ritminə uyğunlaşdırın.', 'Match the cuts to the music\'s beat.'),
        T('Avtomatik subtitri yoxlayıb düzəldin.', 'Check and fix the automatic subtitles.'),
        T('Trend səslər görünürlüyü artırır.', 'Trending sounds increase reach.'),
      ]),
      ch('c', T('Export və paket', 'Export and packages'), 15, [
        T('1080×1920, 30 fps export edin.', 'Export at 1080×1920, 30 fps.'),
        T('Paket təklif edin: ayda 8 Reels.', 'Offer a package: 8 Reels a month.'),
        T('Hər videoya örtük (cover) hazırlayın.', 'Make a cover for every video.'),
      ]),
    ],
    task: { title: T('30 saniyəlik Reels', 'A 30-second Reel'), steps: [T('Telefonla 10 kadr çəkin', 'Shoot 10 clips on your phone'), T('Hook, subtitr və musiqi ilə montaj edin', 'Edit with a hook, subtitles and music'), T('Videonu portfolioya əlavə edin', 'Add the video to your portfolio')] },
    quiz: [
      { q: T('Reels üçün format?', 'Which format for Reels?'), options: ['9:16', '4:3', '16:9'], answer: 0 },
      { q: T('Ən maraqlı kadr harada olmalıdır?', 'Where should the best shot go?'), options: [T('Əvvəldə', 'At the start'), T('Sonda', 'At the end'), T('Ortada', 'In the middle')], answer: 0 },
      { q: T('Avtomatik subtitrlə nə etməli?', 'What should you do with automatic subtitles?'), options: [T('Yoxlayıb düzəltmək', 'Check and fix them'), T('Olduğu kimi saxlamaq', 'Keep them as they are'), T('Silmək', 'Delete them')], answer: 0 },
    ],
  },
  {
    id: 'bookkeeping', skillId: 'accounting', subcategoryId: 'excel', group: 'Ofis', lang: 'az', price: 18, level: 'Orta səviyyə',
    instructor: 'Elçin Q. (demo)', rating: 4.7, students: 640,
    title: T('Kiçik biznes üçün mühasibat uçotu', 'Bookkeeping for small businesses'),
    minutes: 60,
    outcome: T('Kafe və mağazalara aylıq uçot xidməti təklif edəcəksiniz', 'You will offer monthly bookkeeping to cafés and shops'),
    lessons: [
      ch('a', T('Gəlir və xərc uçotu', 'Tracking income and expenses'), 20, [
        T('Hər əməliyyatı tarix, kateqoriya və məbləğlə yazın.', 'Record every transaction with a date, category and amount.'),
        T('Kateqoriyalar: icarə, maaş, xammal, kommunal.', 'Categories: rent, wages, supplies, utilities.'),
        T('Çekləri şəkil kimi saxlayın.', 'Keep receipts as photos.'),
      ]),
      ch('b', T('Aylıq hesabat', 'Monthly report'), 20, [
        T('Mənfəət = gəlir − xərc; hər ay müqayisə edin.', 'Profit = income − expenses; compare month by month.'),
        T('Pul axını cədvəli kassada nə qaldığını göstərir.', 'A cash flow table shows what is left in the till.'),
        T('Pivot cədvəllə kateqoriyalar üzrə xülasə.', 'A pivot table summarises by category.'),
      ]),
      ch('c', T('Müştəri ilə iş', 'Working with clients'), 20, [
        T('Hansı sənədlərin, nə vaxt lazım olduğunu yazılı razılaşdırın.', 'Agree in writing which documents are needed and when.'),
        T('Aylıq sabit qiymət — hər iki tərəf üçün rahatdır.', 'A fixed monthly price is easy for both sides.'),
        T('Vergi tarixlərini təqvimdə qeyd edin.', 'Mark tax deadlines in a calendar.'),
      ]),
    ],
    task: { title: T('Kafe üçün aylıq uçot', 'Monthly bookkeeping for a café'), steps: [T('30 əməliyyatlıq nümunə cədvəl qurun', 'Build a sample table of 30 transactions'), T('Mənfəət və pul axını hesablayın', 'Calculate profit and cash flow'), T('Şablonu portfolioya əlavə edin', 'Add the template to your portfolio')] },
    quiz: [
      { q: T('Mənfəət necə hesablanır?', 'How is profit calculated?'), options: [T('Gəlir − xərc', 'Income − expenses'), T('Gəlir + xərc', 'Income + expenses'), T('Yalnız gəlir', 'Income only')], answer: 0 },
      { q: T('Kateqoriyalar üzrə xülasə üçün nə rahatdır?', 'What is handy for a summary by category?'), options: [T('Pivot cədvəl', 'A pivot table'), T('Şəkil', 'An image'), T('E-poçt', 'Email')], answer: 0 },
      { q: T('Müştəri ilə qiymət üçün nə rahatdır?', 'What pricing works well with clients?'), options: [T('Aylıq sabit qiymət', 'A fixed monthly price'), T('Hər çekə ayrıca', 'A price per receipt'), T('Qiymətsiz', 'No price')], answer: 0 },
    ],
  },

  /* ───────────── English ───────────── */
  {
    id: 'react-first', skillId: 'javascript', subcategoryId: 'frontend', group: 'Texnologiya', lang: 'en', price: 29, level: 'Orta səviyyə',
    instructor: 'Nurlan Ə. (demo)', rating: 4.9, students: 3200,
    title: 'React in one hour: components, state and props',
    minutes: 60,
    outcome: 'You will build small React interfaces for clients',
    lessons: [
      ch('a', 'Components and JSX', 20, ['A component is a function that returns UI.', 'JSX looks like HTML but lives in JavaScript.', 'Split the page into small, reusable components.']),
      ch('b', 'State and events', 20, ['useState stores values that change over time.', 'Update state in event handlers, never directly.', 'Re-render happens automatically when state changes.']),
      ch('c', 'Props and lists', 20, ['Props pass data from parent to child.', 'Render lists with map() and give each item a key.', 'Keep data in one place and pass it down.']),
    ],
    task: { title: 'A product card list', steps: ['Create a ProductCard component', 'Render 6 products from an array', 'Add a "like" button with state', 'Push it to GitHub and add the link to your portfolio'] },
    quiz: [
      { q: 'What does useState do?', options: ['Stores values that change', 'Styles a component', 'Fetches data'], answer: 0 },
      { q: 'How do you pass data to a child component?', options: ['Props', 'CSS', 'localStorage'], answer: 0 },
      { q: 'What does each list item need?', options: ['A unique key', 'An id attribute in CSS', 'A class name'], answer: 0 },
    ],
  },
  {
    id: 'python-automation', skillId: 'python', subcategoryId: 'python', group: 'Texnologiya', lang: 'en', price: 0, level: 'Başlanğıc',
    instructor: 'Zaur H. (demo)', rating: 4.7, students: 4100,
    title: 'Automate boring office tasks with Python',
    minutes: 50,
    outcome: 'You will offer small automation scripts to offices',
    lessons: [
      ch('a', 'Files and folders', 15, ['Use pathlib to list and rename files.', 'Always test on a copy of the folder first.', 'Print what the script will do before doing it.']),
      ch('b', 'Excel with openpyxl', 20, ['Read rows, clean values and write a new sheet.', 'Format numbers and add totals automatically.', 'Save the result with a date in the file name.']),
      ch('c', 'Delivering a script', 15, ['Add a short README with how to run it.', 'Handle errors with clear messages.', 'Offer a fixed price per script.']),
    ],
    task: { title: 'Rename 100 files', steps: ['Create 100 sample files', 'Rename them by date with pathlib', 'Share the script on GitHub'] },
    quiz: [
      { q: 'Where should you test a file script first?', options: ['On a copy of the folder', 'On the client\'s only copy', 'Nowhere'], answer: 0 },
      { q: 'Which library works with Excel files?', options: ['openpyxl', 'pathlib', 'random'], answer: 0 },
      { q: 'What helps the client run your script?', options: ['A short README', 'A long video', 'Nothing'], answer: 0 },
    ],
  },
  {
    id: 'seo-copy', skillId: 'copywriting', subcategoryId: 'copywriting', group: 'Marketinq', lang: 'en', price: 14, level: 'Başlanğıc',
    instructor: 'Pərvanə S. (demo)', rating: 4.6, students: 1280,
    title: 'SEO copywriting: articles that rank and sell',
    minutes: 45,
    outcome: 'You will write blog posts and product pages for online shops',
    lessons: [
      ch('a', 'Keywords and intent', 15, ['Find one main keyword per page.', 'Match what the reader wants: learn, compare or buy.', 'Use the keyword in the title and first paragraph.']),
      ch('b', 'Structure', 15, ['Short paragraphs, clear subheadings.', 'Answer the question in the first 100 words.', 'End with one clear call to action.']),
      ch('c', 'Product pages', 15, ['Lead with the benefit, then the features.', 'Use the customer\'s words, not jargon.', 'Add size, material and delivery details.']),
    ],
    task: { title: 'One SEO article', steps: ['Pick a keyword for a local business', 'Write 600 words with subheadings', 'Add it to your portfolio'] },
    quiz: [
      { q: 'How many main keywords per page?', options: ['One', 'Ten', 'None'], answer: 0 },
      { q: 'Where should the answer appear?', options: ['In the first 100 words', 'At the very end', 'Only in images'], answer: 0 },
      { q: 'What should a product page lead with?', options: ['The benefit', 'The price table', 'The company history'], answer: 0 },
    ],
  },
  {
    id: 'phone-product-photo', skillId: 'photography', subcategoryId: 'product-photo', group: 'Region və əl işi', lang: 'en', price: 0, level: 'Başlanğıc',
    instructor: 'Tural H. (demo)', rating: 4.8, students: 2650,
    title: 'Product photos with your phone',
    minutes: 35,
    outcome: 'You will shoot product photos for online shops',
    lessons: [
      ch('a', 'Light', 12, ['Shoot next to a window in daylight.', 'Use white paper as a reflector.', 'Avoid the built-in flash.']),
      ch('b', 'Background and angles', 12, ['A plain white or wooden background works best.', 'Take 3 shots: front, close-up and in use.', 'Keep the phone steady — lean on something.']),
      ch('c', 'Editing and delivery', 11, ['Crop to square for marketplaces.', 'Fix white balance so colours look real.', 'Name files by product and angle.']),
    ],
    task: { title: '3 products, 9 photos', steps: ['Pick 3 products at home', 'Shoot 3 angles each', 'Add the best ones to your portfolio'] },
    quiz: [
      { q: 'Best light for product photos?', options: ['Daylight by a window', 'Phone flash', 'A dark room'], answer: 0 },
      { q: 'Which crop suits marketplaces?', options: ['Square', 'Panorama', 'Circle'], answer: 0 },
      { q: 'What should you fix so colours look real?', options: ['White balance', 'File name', 'Resolution only'], answer: 0 },
    ],
  },
  {
    id: 'pro-translation', skillId: 'translation', subcategoryId: 'translation', group: 'Dil və təhsil', lang: 'en', price: 16, level: 'Orta səviyyə',
    instructor: 'Könül B. (demo)', rating: 4.8, students: 990,
    title: 'Professional translation: terminology and editing',
    minutes: 50,
    outcome: 'You will take on official and website translations',
    lessons: [
      ch('a', 'Glossaries', 15, ['Build a glossary before you start.', 'Keep brand and product names unchanged.', 'Ask the client about preferred terms.']),
      ch('b', 'Accuracy and tone', 20, ['Translate meaning, not words.', 'Keep the original formatting.', 'Read the text aloud to check the flow.']),
      ch('c', 'Quality check', 15, ['Check numbers, dates and names twice.', 'Use a second read the next day.', 'Price per 1,000 words.']),
    ],
    task: { title: 'Translate a menu page', steps: ['Pick a 300-word menu or website page', 'Create a 10-term glossary', 'Add the translation to your portfolio'] },
    quiz: [
      { q: 'What do you build before translating?', options: ['A glossary', 'A logo', 'A website'], answer: 0 },
      { q: 'What should stay unchanged?', options: ['Brand names', 'All verbs', 'Punctuation'], answer: 0 },
      { q: 'How is translation usually priced?', options: ['Per 1,000 words', 'Per hour of sleep', 'Per page colour'], answer: 0 },
    ],
  },
  {
    id: 'teach-english-online', skillId: 'english-lessons', subcategoryId: 'english', group: 'Dil və təhsil', lang: 'en', price: 9, level: 'Başlanğıc',
    instructor: 'Murad Y. (demo)', rating: 4.7, students: 1420,
    title: 'Teaching English online: a 45-minute lesson',
    minutes: 40,
    outcome: 'You will run paid online English conversation lessons',
    lessons: [
      ch('a', 'Level and goal', 12, ['Start with a 10-question level check.', 'Write down the student\'s goal: work, exams or travel.', 'Plan 4 or 8 lessons, not one.']),
      ch('b', 'Lesson structure', 15, ['10 min speaking, 20 min new topic, 10 min practice, 5 min homework.', 'The student should talk more than you.', 'Send short notes after each lesson.']),
      ch('c', 'Packages and groups', 13, ['Packages are better value than single lessons.', 'Offer group lessons to companies.', 'Set separate prices for students.']),
    ],
    task: { title: 'A trial lesson plan', steps: ['Write a level check', 'Plan one 45-minute lesson', 'Publish it as a service'] },
    quiz: [
      { q: 'Who should talk more in a lesson?', options: ['The student', 'The teacher', 'Nobody'], answer: 0 },
      { q: 'What do you do first?', options: ['Check level and goal', 'Give a grammar exam', 'Raise the price'], answer: 0 },
      { q: 'What is better value for students?', options: ['A lesson package', 'Random single lessons', 'Free forever'], answer: 0 },
    ],
  },
]
