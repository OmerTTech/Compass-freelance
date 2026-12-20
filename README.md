<div align="center">

<img src="docs/banner.svg" alt="Compass — Bacarığını fürsətə çevir · A fair freelance platform for Azerbaijan" width="100%"/>

<br/>

<p align="center">
  <a href="#en"><img src="https://img.shields.io/badge/EN-English-3683FF?style=for-the-badge" alt="English"/></a>
  &nbsp;
  <a href="#az"><img src="https://img.shields.io/badge/AZ-Az%C9%99rbaycanca-04D492?style=for-the-badge" alt="Azərbaycanca"/></a>
</p>

[![Live demo](https://img.shields.io/badge/Live_demo-compass--freelance.netlify.app-3683FF?style=flat-square&logo=netlify&logoColor=white)](https://compass-freelance.netlify.app/?lang=en)
[![Canlı demo](https://img.shields.io/badge/Canl%C4%B1_demo-AZ-04D492?style=flat-square&logo=netlify&logoColor=white)](https://compass-freelance.netlify.app)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![İdeaton](https://img.shields.io/badge/%C4%B0deaton--Bak%C4%B1-2026-F59E0B?style=flat-square)

</div>

<a name="en"></a>

<h1 align="center">🇬🇧 English</h1>

<p align="center"><sub><a href="#az">🇦🇿 Azərbaycanca versiyaya keç ↓</a></sub></p>

> [!NOTE]
> **This is a prototype.** Profiles, numbers, payments and digital signature screens are for demonstration only. No real money is charged, there is no official SİMA integration, and all data is stored only in the browser.

**A freelance platform that helps young people, students, people in the regions and those who want to work from home turn their skills into income.**<br/>
Built in two days at **İdeaton-Bakı 2026** · Theme: *Online employment mechanisms*

---

## 💎 The core idea

> **We don't sell visibility, discounts or paid boosts. We sell skill and quality.**

<table>
<tr>
<td width="33%" valign="top">

### 🧭 No price war
The client sets a **fixed** budget. Freelancers don't undercut each other — they compete on approach, quality and portfolio.

</td>
<td width="33%" valign="top">

### 🎯 Evidence-based matching
**Smart Match** looks at CVs, LinkedIn, portfolio posts and reviews to find the best person — and shows the reason behind every score.

</td>
<td width="33%" valign="top">

### 🌱 A fair start
**0% commission on the first 20 orders**. Order count never boosts ranking — a new account with a strong CV can still rank high.

</td>
</tr>
</table>

---

## ✨ Smart Match

The client describes the need in plain words, for example: *"I need an online ordering website for my café: menu, cart, card payment, admin panel. Budget 900 AZN."* Compass extracts the requirements, checks the evidence and ranks freelancers.

```mermaid
flowchart LR
    A["✍️ Client's text"] --> B["🔎 Requirements<br/>domain · tools · budget · deadline"]
    C["📄 CV"] --> E
    D["💼 LinkedIn PDF"] --> E
    F["🖼️ Portfolio posts"] --> E
    G["⭐ Reviews and orders"] --> E
    B --> E{"⚖️ 7-part score"}
    E --> H["🏆 Ranking + explanation<br/>side-by-side comparison"]
    style E fill:#3683FF,color:#fff,stroke:#1F6BEB
    style H fill:#04D492,color:#06281D,stroke:#03A877
```

| Component | Weight | What it looks at |
|---|:---:|---|
| 🎯 Requirement fit | 40% | How many of the required skills have evidence |
| 🔬 Depth of evidence | 14% | In how many sources the same skill is confirmed |
| 🛒 Domain experience | 14% | How many projects in this field (e.g. e-commerce) |
| 🧰 Tech stack | 8% | Breadth of tools and libraries |
| ⭐ Quality | 10% | Average rating of reviews |
| 📅 Years of experience | 7% | Years in the CV and on LinkedIn |
| 🛡️ Trust sources | 7% | CV, LinkedIn, portfolio, orders — how many different sources |

**The result:**
- ⚖️ The top 3 candidates are **compared side by side**; the strongest in each row is highlighted in green.
- ⚡ A busy client accepts the recommendation in one click with **"Short on time — pick the best one"**.
- 🌱 A **new account** with no portfolio but 12 years of experience in the CV still ranks near the top.
- 🔄 Freelancers see **matching jobs with a percentage**; for a missing skill, a matching course is suggested.
- 🎯 The profile's **main field** counts: a translator whose portfolio happens to mention "website" doesn't become a web developer.
- 🗂️ The demo data has **80+ freelancers** and **60+ open jobs** — a typical search (Excel, website, logo, translation, cake…) returns 5–15 relevant results.

> [!IMPORTANT]
> Scoring runs in the browser on **transparent rules** — no AI model is called, and the site says so openly. Next step: AI that also reviews portfolio images and links.

---

## 📸 Screens

<table>
<tr>
<td width="50%"><img src="docs/screenshots/01-ana-sehife.png" alt="Home page"/><p align="center"><b>Home page</b></p></td>
<td width="50%"><img src="docs/screenshots/02-smart-match.png" alt="Smart Match results"/><p align="center"><b>Smart Match — requirements and an explained score</b></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/03-muqayise.png" alt="Side-by-side comparison"/><p align="center"><b>Side-by-side comparison</b></p></td>
<td width="50%"><img src="docs/screenshots/04-elan-muracietler.png" alt="Job owner panel"/><p align="center"><b>Applications ranked by evidence</b></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/05-profil-uygunluq.png" alt="Profile and match"/><p align="center"><b>Match with your job post on a profile</b></p></td>
<td width="50%"><img src="docs/screenshots/06-english.png" alt="English version"/><p align="center"><b>English version (AZ / EN)</b></p></td>
</tr>
</table>

<details>
<summary>📱 Mobile view</summary>
<br/>
<p align="center"><img src="docs/screenshots/07-mobil.png" alt="Mobile" width="320"/></p>
</details>

---

## 🧩 Features

| | Section | What it does |
|:---:|---|---|
| ✨ | **Smart Match** `#/smart` | Extracts requirements from free text, ranks by CV/LinkedIn/portfolio evidence and compares candidates |
| 🔍 | **Quick search** `#/start` | Type your skill — price ranges, ready-made service samples and matching jobs appear instantly |
| 🛍️ | **Services** `#/services` | Packages (Basic/Standard/Premium), filters, location and radius, fair ranking, "Sponsored" kept separate |
| 📋 | **Job posts** `#/jobs` | A question wizard for 14 categories, fixed budget, applications compared as cards or a table |
| 🤝 | **Agreement** | Standard (7 days / 2 revisions), no terms, or mutual custom terms — work doesn't start until both sides approve |
| 🔒 | **Protected payment (demo)** | Escrow concept: held → released / refunded. No card details are requested |
| 💼 | **Vacancies** `#/vacancies` | Match percentage, "what's missing" explanation, 7-day reply guarantee |
| 📄 | **Live CV** `#/cv` | A CV built from completed work, verifiable by QR code, import from a LinkedIn PDF |
| 🖼️ | **Portfolio posts** | A LinkedIn-style work feed, share to LinkedIn, skills flow into the profile |
| 👥 | **Collectives** `#/kollektivler` | Regional groups and student teams make bulk offers to companies |
| 🎓 | **Courses** `#/kurslar` | 23 free and paid mini-courses (AZ / EN), recommended from your CV, LinkedIn and portfolio: 1 video, task and quiz; paid ones have a free trailer and a demo payment |
| 🤖 | **Assistant** | Answers by role (client / freelancer), rule-based |
| 🌐 | **AZ / EN** | The whole site also works in English; link: `?lang=en` |
| ♿ | **Accessibility** | Keyboard control, screen reader labels, contrast, `prefers-reduced-motion` |

---

## 🚀 Getting started

Requires **Node.js 20.19+** (or 22.12+).

```bash
npm install
npm run dev      # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type check + production build (`dist/`) |
| `npm run preview` | Serves the build locally |

`dist/` can be uploaded to any static host (Netlify, GitHub Pages, Vercel). It uses HashRouter, so no server configuration is needed.

### 🔑 Demo accounts

You can sign in with one click on the login page.

| Role | Email | Password |
|---|---|---|
| 🧑‍💼 Client | `client@example.com` | `demo1234` |
| 🧑‍💻 Freelancer | `freelancer@example.com` | `demo1234` |

> [!TIP]
> **See Smart Match in one minute:** sign in as the demo client → the Smart Match card on the dashboard → open the *"Online ordering website for Narıngül Café"* job → compare the applications side by side.

Demo script (in Azerbaijani): **[DEMO.md](./DEMO.md)**

---

## 🏗️ Architecture

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · React Router 7 (HashRouter) · Lucide · framer-motion · pdf.js and mammoth (CV). No paid APIs.

```
src/
  config/      brand.ts, app.ts (commission, terms), categories.ts, locations.ts
  types/       data models (User, Service, Job, Proposal, Order, Review…)
  data/        seed.ts, seedMatch.ts, seedMore.ts — fictional demo data
  store/       db.ts (localStorage + cross-tab sync), actions.ts (business rules)
  lib/         smartmatch.ts (Smart Match engine), ranking.ts, commission.ts, cv.ts, assistant.ts…
  i18n/        lang.ts, dom.ts, en.ts — AZ / EN language switch
  components/  ui/, smart/, marketplace/, orders/, profile/, layout/…
  pages/       pages (lazy-loaded)
public/brand/  editable SVG logos
```

- 🗄️ **Moving to a backend:** the UI only calls functions in `store/actions.ts` — for a backend such as Supabase, only `db.ts` and `actions.ts` change.
- 🤖 **Moving to AI:** `lib/assistant.ts` and `lib/smartmatch.ts` are separate modules that can be swapped for a real model.
- 🌐 **Language:** the English dictionary (`i18n/en.ts`) is loaded only when EN is selected, so the AZ version stays fast.
- 🎨 **Colours:** `#3683FF` (blue) and `#04D492` (green) — the compass needle points north, towards opportunity.

---

## 🔐 Privacy and security (prototype)

- Passwords are hashed with SHA-256 (with a salt) and never stored as plain text — this is **not** production security.
- Card numbers, CVV, OTP, ID documents and PINs are never requested.
- Location is taken only with consent and rounded to ~1 km. Email and phone are never shown publicly; the CV is hidden by default.
- The LinkedIn password is never requested — only the PDF the user uploads is read, in the browser.
- Reviews can only be written after a completed order; demo data is marked with a "Demo" badge.

---

## 👥 Team

<table>
<tr>
<td align="center" width="25%">💻<br/><b>Ömər Tapdıqov</b><br/><sub>Full Stack Developer</sub><br/><a href="https://www.linkedin.com/in/omerttech/">LinkedIn</a></td>
<td align="center" width="25%">🎤<br/><b>Yusif Zeynəddinov</b><br/><sub>Presentation</sub></td>
<td align="center" width="25%">📊<br/><b>Murad Cəfərov</b><br/><sub>Data analytics · Testing</sub></td>
<td align="center" width="25%">🔎<br/><b>Onur Aşurlu</b><br/><sub>Research · Competition · Needs analysis</sub></td>
</tr>
</table>

<p align="center"><sub>🤝 The four of us ran the idea and research phase together.</sub></p>

<details>
<summary>🏅 Certificate of participation</summary>
<br/>
<p align="center"><img src="docs/sertifikat.jpg" alt="İdeaton-Bakı 2026 certificate" width="600"/></p>
</details>

<p align="right"><sub><a href="#en">⬆ Back to top</a> · <a href="#az">🇦🇿 Azərbaycanca ↓</a></sub></p>

---

<a name="az"></a>

<h1 align="center">🇦🇿 Azərbaycanca</h1>

<p align="center"><sub><a href="#en">🇬🇧 Switch to English ↑</a></sub></p>

> [!NOTE]
> **Bu, prototipdir.** Profillər, rəqəmlər, ödənişlər və rəqəmsal imza ekranları nümayiş üçündür. Real pul tutulmur, rəsmi SİMA inteqrasiyası yoxdur, bütün məlumatlar yalnız brauzerdə saxlanılır.

**Gənclərin, tələbələrin, region sakinlərinin və evdən işləmək istəyənlərin bacarığını gəlirə çevirən frilans platforması.**<br/>
**İdeaton-Bakı 2026**-da iki gündə hazırlanıb · Mövzu: *Onlayn məşğulluq mexanizmləri*

---

## 💎 Əsas fikir

> **Biz görünürlük, endirim və pullu reklam satmırıq. Biz bacarıq və keyfiyyət satırıq.**

<table>
<tr>
<td width="33%" valign="top">

### 🧭 Qiymət yarışı yox
Müştəri büdcəni **sabit** qoyur. Freelancerlər bir-birindən ucuz təklif vermir — yanaşma, keyfiyyət və portfolio ilə seçilir.

</td>
<td width="33%" valign="top">

### 🎯 Sübuta əsaslanan uyğunluq
**Smart Match** CV, LinkedIn, portfolio postları və rəylərə baxıb ən uyğun insanı tapır və hər balın səbəbini göstərir.

</td>
<td width="33%" valign="top">

### 🌱 Ədalətli başlanğıc
İlk **20 sifarişdə 0% komissiya**. Sifariş sayı sıralamaya təsir etmir — güclü CV-si olan yeni hesab da önə çıxa bilər.

</td>
</tr>
</table>

---

## ✨ Smart Match

Müştəri ehtiyacını sərbəst mətnlə yazır, məsələn: *"Kafem üçün onlayn sifariş saytı lazımdır: menyu, səbət, kartla ödəniş, admin panel. Büdcə 900 AZN."* Compass tələbləri çıxarır, sübutları yoxlayır və freelancerləri sıralayır.

```mermaid
flowchart LR
    A["✍️ Müştərinin mətni"] --> B["🔎 Tələblər<br/>sahə · alət · büdcə · müddət"]
    C["📄 CV"] --> E
    D["💼 LinkedIn PDF"] --> E
    F["🖼️ Portfolio postları"] --> E
    G["⭐ Rəylər və sifarişlər"] --> E
    B --> E{"⚖️ 7 komponentli bal"}
    E --> H["🏆 Sıralama + izah<br/>yan-yana müqayisə"]
    style E fill:#3683FF,color:#fff,stroke:#1F6BEB
    style H fill:#04D492,color:#06281D,stroke:#03A877
```

| Komponent | Çəki | Nəyə baxır |
|---|:---:|---|
| 🎯 Tələblərə uyğunluq | 40% | Tələb olunan bacarıqların neçəsinə sübut var |
| 🔬 Sübutun dərinliyi | 14% | Eyni bacarıq neçə mənbədə təsdiqlənir |
| 🛒 Sahə təcrübəsi | 14% | Bu sahədə neçə layihə görüb (məs. e-ticarət) |
| 🧰 Texnologiya yığını | 8% | Alət və kitabxanaların genişliyi |
| ⭐ Keyfiyyət | 10% | Rəylərin ortalaması |
| 📅 Təcrübə ili | 7% | CV və LinkedIn-dəki illər |
| 🛡️ Etibar mənbələri | 7% | CV, LinkedIn, portfolio, sifariş — neçə fərqli mənbə |

**Nəticədə:**
- ⚖️ İlk 3 namizəd **yan-yana müqayisə** olunur. Hər sətirdə ən güclüsü yaşılla işarələnir.
- ⚡ Vaxtı olmayan müştəri **"Vaxtım yoxdur — ən yaxşısını seç"** düyməsi ilə tövsiyəni bir kliklə qəbul edir.
- 🌱 Portfoliosu olmayan, amma CV-də 12 il təcrübəsi olan **yeni hesab** da yuxarıda çıxır.
- 🔄 Freelancer öz profilinə uyğun **işləri faizlə** görür; çatmayan bacarıq üçün uyğun kurs təklif olunur.
- 🎯 Profilin **əsas sahəsi** nəzərə alınır: tərcüməçinin portfoliosunda təsadüfən "sayt" sözü keçməsi onu veb developer etmir.
- 🗂️ Demo bazada **80+ freelancer** və **60+ açıq elan** var — tipik axtarışda (Excel, veb sayt, loqo, tərcümə, tort…) 5–15 uyğun nəticə çıxır.

> [!IMPORTANT]
> Hesablama brauzerdə **açıq qaydalarla** aparılır — AI modeli çağırılmır və bu saytda açıq yazılıb. Növbəti addım: portfolio şəkillərini və linkləri də analiz edən AI.

---

## 📸 Ekranlar

<table>
<tr>
<td width="50%"><img src="docs/screenshots/01-ana-sehife.png" alt="Ana səhifə"/><p align="center"><b>Ana səhifə</b></p></td>
<td width="50%"><img src="docs/screenshots/02-smart-match.png" alt="Smart Match nəticələri"/><p align="center"><b>Smart Match — tələblər və izahlı bal</b></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/03-muqayise.png" alt="Yan-yana müqayisə"/><p align="center"><b>Yan-yana müqayisə</b></p></td>
<td width="50%"><img src="docs/screenshots/04-elan-muracietler.png" alt="Elan sahibinin paneli"/><p align="center"><b>Müraciətlər sübuta görə sıralanır</b></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/05-profil-uygunluq.png" alt="Profil və uyğunluq"/><p align="center"><b>Profildə elanınıza uyğunluq</b></p></td>
<td width="50%"><img src="docs/screenshots/06-english.png" alt="English version"/><p align="center"><b>İngilis versiyası (AZ / EN)</b></p></td>
</tr>
</table>

<details>
<summary>📱 Mobil görünüş</summary>
<br/>
<p align="center"><img src="docs/screenshots/07-mobil.png" alt="Mobil" width="320"/></p>
</details>

---

## 🧩 Funksiyalar

| | Bölmə | Nə edir |
|:---:|---|---|
| ✨ | **Smart Match** `#/smart` | Sərbəst mətndən tələbləri çıxarır, CV/LinkedIn/portfolio sübutları ilə sıralayır, müqayisə edir |
| 🔍 | **Sürətli axtarış** `#/start` | Bacarığını yaz — qiymət aralığı, hazır xidmət nümunələri və uyğun işlər dərhal görünür |
| 🛍️ | **Xidmətlər** `#/services` | Paketlər (Əsas/Standart/Premium), filtrlər, məkan və radius, ədalətli sıralama, "Sponsorlu" ayrıca |
| 📋 | **İş elanları** `#/jobs` | 14 kateqoriyalı sual sihirbazı, sabit büdcə, müraciətlərin kart və cədvəl müqayisəsi |
| 🤝 | **Razılaşma** | Standart (7 gün / 2 düzəliş), şərtsiz və ya qarşılıqlı fərdi şərt — hər iki tərəf təsdiqləməsə iş başlamır |
| 🔒 | **Qorunan ödəniş (demo)** | Eskrou konsepti: qorunur → köçürülür / qaytarılır. Kart məlumatı soruşulmur |
| 💼 | **Vakansiyalar** `#/vacancies` | Uyğunluq faizi, "nə çatmır" izahı, 7 gün cavab zəmanəti |
| 📄 | **Canlı CV** `#/cv` | Tamamlanan işlərdən CV, QR kodla yoxlama, LinkedIn PDF-indən idxal |
| 🖼️ | **Portfolio postları** | LinkedIn tipli iş lenti, LinkedIn-də paylaşma, bacarıqlar profilə düşür |
| 👥 | **Kollektivlər** `#/kollektivler` | Regional qruplar və tələbə komandaları şirkətlərə toplu təklif verir |
| 🎓 | **Kurslar** `#/kurslar` | 23 pulsuz və pullu mini-kurs (AZ / EN), CV, LinkedIn və portfolioya görə tövsiyə: 1 video, tapşırıq və quiz; pullularda fraqman pulsuz, ödəniş demo |
| 🤖 | **Köməkçi** | Rola uyğun cavab verir (müştəri / freelancer), qaydalara əsaslanır |
| 🌐 | **AZ / EN** | Bütün sayt ingiliscə də işləyir; link: `?lang=en` |
| ♿ | **Əlçatanlıq** | Klaviatura ilə idarə, ekran oxuyucu etiketləri, kontrast, `prefers-reduced-motion` |

---

## 🚀 İşə salmaq

Tələb: **Node.js 20.19+** (və ya 22.12+).

```bash
npm install
npm run dev      # http://localhost:5173
```

| Əmr | Nə edir |
|---|---|
| `npm run dev` | İnkişaf serveri |
| `npm run build` | Tip yoxlaması + production build (`dist/`) |
| `npm run preview` | Build-i lokal göstərir |

`dist/` istənilən statik hostinqə yüklənə bilər (Netlify, GitHub Pages, Vercel). HashRouter olduğu üçün əlavə server ayarı lazım deyil.

### 🔑 Demo hesablar

Giriş səhifəsində bir kliklə daxil olmaq olar.

| Rol | E-poçt | Parol |
|---|---|---|
| 🧑‍💼 Müştəri | `client@example.com` | `demo1234` |
| 🧑‍💻 Freelancer | `freelancer@example.com` | `demo1234` |

> [!TIP]
> **Smart Match-i 1 dəqiqədə görmək üçün:** demo müştəri ilə daxil ol → idarə panelində Smart Match kartı → *"Narıngül Kafe üçün onlayn sifariş saytı"* elanını aç → müraciətlərin yan-yana müqayisəsi.

Demo ssenarisi: **[DEMO.md](./DEMO.md)**

---

## 🏗️ Arxitektura

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · React Router 7 (HashRouter) · Lucide · framer-motion · pdf.js və mammoth (CV). Ödənişli API yoxdur.

```
src/
  config/      brand.ts, app.ts (komissiya, şərtlər), categories.ts, locations.ts
  types/       məlumat modelləri (User, Service, Job, Proposal, Order, Review…)
  data/        seed.ts, seedMatch.ts, seedMore.ts — uydurma demo məlumatları
  store/       db.ts (localStorage + tablar arası sinxronizasiya), actions.ts (biznes qaydaları)
  lib/         smartmatch.ts (Smart Match mühərriki), ranking.ts, commission.ts, cv.ts, assistant.ts…
  i18n/        lang.ts, dom.ts, en.ts — AZ / EN dil seçimi
  components/  ui/, smart/, marketplace/, orders/, profile/, layout/…
  pages/       səhifələr (lazy-load)
public/brand/  redaktə oluna bilən SVG loqolar
```

- 🗄️ **Backend-ə keçid:** UI yalnız `store/actions.ts` funksiyalarını çağırır — Supabase kimi backend üçün yalnız `db.ts` və `actions.ts` dəyişir.
- 🤖 **AI-yə keçid:** `lib/assistant.ts` və `lib/smartmatch.ts` ayrıca modullardır, real modellə əvəz oluna bilər.
- 🌐 **Dil:** ingilis lüğəti (`i18n/en.ts`) yalnız EN seçiləndə yüklənir — AZ versiyası yavaşlamır.
- 🎨 **Rənglər:** `#3683FF` (mavi) və `#04D492` (yaşıl) — kompasın şimalı fürsətə tərəf göstərir.

---

## 🔐 Məxfilik və təhlükəsizlik (prototip)

- Parollar SHA-256 (salt ilə) heşlənir, açıq mətn saxlanılmır — bu, production təhlükəsizliyi **deyil**.
- Kart nömrəsi, CVV, OTP, şəxsiyyət vəsiqəsi, PIN heç vaxt soruşulmur.
- Məkan yalnız razılıqla alınır və ~1 km-ə yuvarlaqlaşdırılır. E-poçt və telefon açıq göstərilmir, CV standart olaraq gizlidir.
- LinkedIn parolu soruşulmur — yalnız istifadəçinin yüklədiyi PDF brauzerdə oxunur.
- Rəy yalnız tamamlanmış sifarişdən sonra yazılır; demo məlumatları "Demo" nişanı ilə işarələnib.

---

## 👥 Komanda

<table>
<tr>
<td align="center" width="25%">💻<br/><b>Ömər Tapdıqov</b><br/><sub>Full Stack Developer</sub><br/><a href="https://www.linkedin.com/in/omerttech/">LinkedIn</a></td>
<td align="center" width="25%">🎤<br/><b>Yusif Zeynəddinov</b><br/><sub>Təqdimatın hazırlanması</sub></td>
<td align="center" width="25%">📊<br/><b>Murad Cəfərov</b><br/><sub>Data analitika · Test</sub></td>
<td align="center" width="25%">🔎<br/><b>Onur Aşurlu</b><br/><sub>Araşdırma · Rəqabət · Ehtiyac analizi</sub></td>
</tr>
</table>

<p align="center"><sub>🤝 İdeya və araşdırma mərhələsini dörd nəfər birgə apardıq.</sub></p>

<details>
<summary>🏅 İştirak sertifikatı</summary>
<br/>
<p align="center"><img src="docs/sertifikat.jpg" alt="İdeaton-Bakı 2026 sertifikatı" width="600"/></p>
</details>

<p align="right"><sub><a href="#az">⬆ Yuxarı</a> · <a href="#en">🇬🇧 English ↑</a></sub></p>

<div align="center">
<br/>
<img src="public/brand/compass-icon.svg" width="40" alt=""/>
<br/>
<sub>Compass · İdeaton-Bakı 2026 · Bacarığını fürsətə çevir · Turn your skill into opportunity</sub>
</div>
