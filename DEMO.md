# Compass — demo ssenarisi (5–7 dəqiqə)

**Hazırlıq**
- `npm run dev` əmrini işə salın və **http://localhost:5173** ünvanını açın.
- Demodan əvvəl footer-dəki **“Demo məlumatları sıfırla”** düyməsini basın.
- Hesablar arasında yuxarı sağdakı profil menyusu → **Demo hesablar** ilə keçin.
- İstəsəniz, iki ayrı pəncərə açın: girişdə “Sessiyanı yadda saxla” söndürülsə, hər tabın öz hesabı olur.

## Ssenari: universitet təqdimatı

| # | Nə göstərilir | Nə deyilir |
|---|---|---|
| 1 | **Ana səhifə** | “Bacarığını fürsətə çevir”: 0% komissiya, qiymət yarışı yoxdur, yaxınlıqdakı xidmətlər. |
| 2 | **Xidmətlər** → “təqdimat” axtar, ℹ️ işarəsinə yaxınlaş | Sıralama sifariş sayına görə deyil — hər nəticənin səbəbi göstərilir. Sponsorlu nəticələr ayrıca bölmədədir. |
| 3 | Filtr: *Yerli*, Bakı → Yasamal → 5 km | Tort və foto kimi xidmətlər məsafəyə görə sıralanır. Dəqiq ünvan göstərilmir. |
| 4 | Girişdə **Demo müştəri** → **Elan ver** | “Universitet üçün 15 slaydlıq təqdimat lazımdır” yaz → sistem kateqoriyanı tapır və sualları doldurur. |
| 5 | Suallar: məqsəd, dil, tarix, dizayn, **büdcə 25 AZN** → **Dərc et** | Büdcəni müştəri təyin edir — freelancerlər qiymət endirmir. |
| 6 | **“Demo: müraciətləri simulyasiya et”** | 3 freelancer eyni 25 AZN ilə müraciət edir və yanaşma, keyfiyyət, müddət və şərtlərlə fərqlənir. |
| 7 | **Müqayisə** cədvəli, freelancer profilinə klik (statistika paneli) | Reytinq, vaxtında təhvil, doğrulamalar. Yeni freelancer üçün rəqəm uydurulmur: “Yetərli məlumat yoxdur”. |
| 8 | Freelancer → **Seç və razılaşmaya keç** | Şərtlər: standart (7 gün / 2 düzəliş), şərtsiz və ya qarşılıqlı fərdi. Burada fərdi şərtdir (5 gün / 2 düzəliş + prova). |
| 9 | **Rəqəmsal müqavilə — demo** → Şərtləri yoxla → İmzanı təsdiqlə | Rəsmi SİMA deyil, yalnız prototip. Hər iki tərəfin təsdiqi görünür. |
| 10 | **Demo ödənişini simulyasiya et** | Real pul tutulmur. Ödəniş iş təsdiqlənənə qədər qorunur (eskrou konsepti). |
| 11 | Menyu → **Demo freelancerə keç** → panel → sifariş → **İşə başla** → **Təhvil ver** | Freelancer yeni sifarişi panelində görür. |
| 12 | **Demo müştəriyə keç** → **Təsdiqlə və tamamla** → 5★ rəy | Rəy yalnız tamamlanmış sifarişdən sonra yazılır. |
| 13 | **Demo freelancerə keç** → komissiya kartı | Sayğac **2/20 → 3/20** oldu. Komissiya 0%, qazanc tam freelancerindir. |

**Əlavə (vaxt qalsa):**
- **Smart Match** (navbarda) — "Kafem üçün onlayn sifariş saytı lazımdır: menyu, səbət, kartla ödəniş" yaz → sübutlara görə sıralama, "Niyə 97%?" izahı, yan-yana müqayisə.
- **AZ / EN** — sol aşağıdakı düymə ilə bütün sayt ingiliscəyə keçir.
- **AI köməkçi** — “kafem üçün loqo lazımdır” yaz.
- **Ayarlar → CV və LinkedIn** → “Nümunə CV mətni” → məlumatı çıxar.
- **Panel → Təşviq kampaniyaları**.
- **Mesajlar** — demo profildən avtomatik cavab gəlir.

## Ekspert suallarına uyğunluq (qiymətləndirmə cədvəli)

| Komponent | Compass-ın cavabı |
|---|---|
| İdeyanın adı | Compass — bacarıqdan gəlirə doğru istiqamət |
| Problem | Yeni freelancer rəy və tarixçə olmadan ilk sifarişini ala bilmir. Orta rəqəmsal bacarıqlar gəlirə çevrilmir. Qlobal platformalarda qiymət yarışı, dil baryeri, etimad və ödəniş təhlükəsizliyi problemi var. |
| Hədəf qrupu | Gənclər, tələbələr, region sakinləri, evdən işləyənlər (o cümlədən həssas qruplar və qadınlar), rəqəmsal xidmət axtaran yerli və xarici bizneslər |
| Həll təklifi | Azərbaycan dilində ədalətli marketplace: qiymət yarışı olmayan müraciət modeli, ilk 20 sifarişdə 0% komissiya, sifariş sayından asılı olmayan sıralama, ağıllı elan sihirbazı, yaxınlıq filtri, iki tərəfli razılaşma, qorunan ödəniş |
| Tətbiq mexanizmi | Veb platforma → elan və ya xidmət → müraciətlər → razılaşma → eskrou ödəniş → təhvil → rəy. Növbəti mərhələ: backend (Supabase), ödəniş tərəfdaşı, rəsmi e-imza |
| İnnovativlik | 1000+ tamamlanmış iş yox: 5/5 ulduz və rəy sistemi ilə yeni hesablar da görünür. Qiymət endirmə yarışı yoxdur. Sifariş sayı liderlik yaratmır. AI bacarıqları analiz edir, ən uyğun işlər ən üstə; 96–98% uyğunluq göstəricisi. Yeni freelancerə saxta rəysiz kəşf dəstəyi verilir. Standart şərt 7 gün / 2 düzəlişdir. Yerli xidmətlər yaxınlığa görə tapılır. |
| Tətbiq imkanları | Lazımdır: ödəniş tərəfdaşı (bank və ya ödəniş xidməti), e-imza provayderi, Məşğulluq Agentliyi, universitetlər, regional mərkəzlər. MVP pulsuz infrastrukturda işləyir. |
| Gözlənilən təsir | Region sakinləri və tələbələr üçün ilk gəlir. Orta bacarıqların (Excel, PowerPoint, tərcümə, Canva) bazara çıxışı. Yerli bizneslər üçün sərfəli xidmət. |
| Dayanıqlılıq | Gəlir modeli: 20 sifarişdən sonra şəffaf komissiya və sponsorlu təşviq. Yeni şəhər və kateqoriya konfiqurasiya ilə əlavə olunur, AI köməkçi və sıralama modulları əvəz edilə bilir. |

## Münsiflər və mentorlar üçün: öz hesabınızla 3 dəqiqə

Hər kəs öz hesabını aça bilər: **Qeydiyyatdan keç** → ad, e-poçt, parol (ən azı 6 simvol). Məlumatlar yalnız brauzerdə saxlanılır, server yoxdur. Parol açıq saxlanmır, real ödəniş tutulmur.

| # | Nə edin | Nə görəcəksiniz |
|---|---|---|
| 1 | Ana səhifə → **Sürətli axtarış** → məs. "Rus dilini bilirəm, Gəncədə yaşayıram" | Qiymət aralığı, hazır xidmət nümunələri və uyğun işlər dərhal görünür. Bacarıqlar profilə CV / LinkedIn idxalı və portfolio postları ilə düşür (Profil → CV / Portfolio). |
| 2 | **Kollektivlər** → Şəki Toxuculuq Kollektivi → **Toplu sifariş sorğusu** | Şirkət toplu sifarişi birbaşa regional qrupa göndərir (demo cavabı simulyasiya etmək olar) |
| 3 | **Kurslar** → "Sənin profilinə görə tövsiyə olunan kurslar" → pullu kurs → fraqmana bax → "Kursu al" (demo ödəniş) → video + quiz | Kurs bitəndə bacarıq profilə düşür, "Xidmət yarat" düyməsi açılır |
| 4 | **Xidmət yarat** → "Kimlər üçün?" (tələbə / şirkət) + "Hər paket üçün ayrıca şərt" → Premium-da **Limitsiz** | Xidmət səhifəsində auditoriyaya görə qiymət, ödənişdə paketə görə şərt |
| 5 | **Ayarlar → CV və LinkedIn** → "Nümunə LinkedIn profili ilə sına" (və ya öz LinkedIn PDF-iniz) | Təcrübə, təhsil, bacarıq və dillər çıxarılır, siz seçib profilə əlavə edirsiniz |
| 6 | Sağ altda **Köməkçi** → freelancer kimi "Excel bilirəm" yazın | Köməkçi freelancerə freelancer cavabı verir, rolunuzu dəyişmir |

## Yeni ssenari (2 dəqiqə): bacarıqdan təklifə

1. Ana səhifə → "Şəkidə toxuculuq edirəm və ev yeməkləri bişirirəm" → **Təklifə çevir**.
2. Nəticədə 2 xidmət seç → **Qeydiyyatdan keç və saxla** (yeni hesab) → xidmətlər panelə düşür.
3. **Kollektivlər** → **Kollektiv yarat**: "Şəki Hədiyyə Qrupu", təklif: "Əl toxuması şərf", 28 AZN, minimum 20; üzvlər: `freelancer@example.com` (demo freelancer).
4. **Demo müştəriyə keç** → **Kollektivlər** → həmin kollektivə 40 ədədlik sorğu → **Demo freelancerə keç** → "Kollektivimə gələn" → **Qəbul et**.
5. **Vakansiyalar** → istənilən vakansiya → "Boşluq bağlayıcı" → kurs təklifi → Kurslar.
