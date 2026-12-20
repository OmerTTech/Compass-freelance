<div align="center">

<img src="docs/banner.svg" alt="Compass — Bacarığını fürsətə çevir" width="100%"/>

<br/>

[![Canlı demo](https://img.shields.io/badge/Canl%C4%B1_demo-compass--freelance.netlify.app-3683FF?style=for-the-badge&logo=netlify&logoColor=white)](https://compass-freelance.netlify.app)
[![English](https://img.shields.io/badge/Live_demo-English-04D492?style=for-the-badge&logo=googletranslate&logoColor=white)](https://compass-freelance.netlify.app/?lang=en)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Dil](https://img.shields.io/badge/dil-AZ%20%7C%20EN-04D492?style=flat-square)
![İdeaton](https://img.shields.io/badge/%C4%B0deaton--Bak%C4%B1-2026-F59E0B?style=flat-square)
![Status](https://img.shields.io/badge/status-prototip-8B5CF6?style=flat-square)

**Gənclərin, tələbələrin, region sakinlərinin və evdən işləmək istəyənlərin bacarığını gəlirə çevirən frilans platforması.**<br/>
İdeaton-Bakı 2026 · Mövzu: *Onlayn məşğulluq mexanizmləri*

[Smart Match](#-smart-match) · [Ekranlar](#-ekranlar) · [Funksiyalar](#-funksiyalar) · [İşə salmaq](#-işə-salmaq) · [Arxitektura](#-arxitektura) · [Komanda](#-komanda) · [English](#-in-english)

</div>

> [!NOTE]
> **Bu, prototipdir.** Profillər, rəqəmlər, ödənişlər və rəqəmsal imza ekranları nümayiş üçündür. Real pul tutulmur, rəsmi SİMA inteqrasiyası yoxdur, bütün məlumatlar yalnız brauzerdə saxlanılır.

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
- 🔄 Freelancer öz profilinə uyğun **işləri faizlə** görür; çatmayan bacarıq üçün Akademiyadan kurs təklif olunur.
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
| 🎓 | **Akademiya** `#/akademiya` | 11 pulsuz mini-kurs: dərs, tapşırıq və test |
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
  data/        seed.ts, seedMatch.ts — uydurma demo məlumatları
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

---

## 🇬🇧 In English

**Compass** is a working prototype of a fair freelance marketplace for Azerbaijan, built in two days at **İdeaton-Bakı 2026** (theme: *online employment mechanisms*).

- ✨ **Smart Match** — a client describes the job in plain words; Compass ranks freelancers by real evidence (CV, LinkedIn PDF, portfolio posts, reviews) with an explainable 7-part score and side-by-side comparison. It runs on transparent rules in the browser — no AI model is called.
- 🧭 **No price war** — the client sets a fixed budget; freelancers compete on quality, not on price.
- 🌱 **Fair start** — 0% commission on the first 20 orders; order count never boosts ranking.
- 👥 **Collectives** and 🎓 **a free Academy** for people in the regions.
- 🌐 Fully bilingual: [compass-freelance.netlify.app/?lang=en](https://compass-freelance.netlify.app/?lang=en)

<div align="center">
<br/>
<img src="public/brand/compass-icon.svg" width="40" alt=""/>
<br/>
<sub>Compass · İdeaton-Bakı 2026 · Bacarığını fürsətə çevir</sub>
</div>
