import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Eye, FileSignature, Lock, MapPin, Percent, Scale, ShieldCheck, Star } from 'lucide-react'
import { SectionHeader } from '@/components/ui/Display'
import { LinkButton } from '@/components/ui/Button'
import { RULES } from '@/config/app'
import { usePageTitle } from '@/hooks/usePageTitle'

export default function HowItWorks() {
  usePageTitle('Necə işləyir?')
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])
  const r = RULES.revision
  return (
    <div className="page max-w-4xl py-12">
      <SectionHeader eyebrow="Platforma qaydaları" title="Necə işləyir?" description="Compass-ın əsas mexanizmləri — sadə dillə." />

      <section id="fairness" className="card scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Scale className="size-5 text-brand-600" /> Ədalətli sıralama və qiymət yarışının olmaması
        </h2>
        <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-ink-soft">
          <li>• Sıralama uyğunluq, keyfiyyət (rəylərin Bayes ortalaması), vaxtında təhvil, cavab dərəcəsi, qiymət uyğunluğu və yaxınlıq əsasında aparılır.</li>
          <li>• Tamamlanmış sifariş sayı sıralamada istifadə olunmur — 1000 sifarişi olan freelancer avtomatik birinci olmur.</li>
          <li>• Yeni freelancerlər nəzarətli kəşf dəstəyi alır, amma onlara saxta rəy və ya uydurma sifariş verilmir.</li>
          <li>• İş elanlarında büdcəni müştəri sabit müəyyən edir. Freelancerlər qiymət endirmə yarışı aparmır — keyfiyyət, yanaşma və nümunə ilə müraciət edir.</li>
          <li>• Hər nəticənin yanında “niyə göstərilir” izahı var.</li>
        </ul>
      </section>

      <section id="commission" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Percent className="size-5 text-accent-600" /> İlk {RULES.commission.freeOrderLimit} sifarişdə 0% komissiya
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          Hər freelancerin ilk {RULES.commission.freeOrderLimit} tamamlanmış sifarişində platforma komissiyası 0%-dir. Yalnız tamamlanmış sifarişlər sayılır; ləğv edilmiş sifarişlər sayılmır. Sonra standart dərəcə ({Math.round(RULES.commission.standardRate * 100)}% — demo dəyər) tətbiq olunur və ödənişdən əvvəl açıq göstərilir. Komissiya freelancerin qazancından tutulur — müştəri gizli əlavə ödəmir.
        </p>
      </section>

      <section id="agreement" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <FileSignature className="size-5 text-brand-600" /> İki tərəfli razılaşma və düzəlişlər
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { t: 'Standart şərt', d: `Təhvildən sonra ${r.standardWindowDays} gün ərzində ${r.standardRounds} düzəliş. Tez-tez düzəliş istəklərinin qarşısını alır.` },
            { t: 'Şərtsiz', d: 'Düzəliş öhdəliyi yoxdur — tort, dərs, sadə işlər üçün.' },
            { t: 'Qarşılıqlı fərdi şərt', d: `Bir tərəf təklif edir, digəri təsdiqləyir və ya əks-təklif verir (düzəliş sayı istənilən qədər, hətta limitsiz; müddət ${r.customMaxWindowDays} günə qədər). Hər paketin öz şərti ola bilər.` },
          ].map((x) => (
            <div key={x.t} className="rounded-xl bg-canvas p-4">
              <p className="font-semibold">{x.t}</p>
              <p className="mt-1 text-sm text-muted">{x.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">Hər iki tərəf təsdiqləmədən iş başlamır. Razılaşma alınmasa, sifariş ləğv olunur və demo ödəniş qaytarılır. {r.definition}</p>
        <p className="mt-3 rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#7a4a00]">Rəqəmsal müqavilə ekranı yalnız prototip nümayişidir. Rəsmi SİMA inteqrasiyası deyil; rəsmi inteqrasiya üçün icazəli API və tərəfdaşlıq tələb olunur.</p>
      </section>

      <section id="payments" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck className="size-5 text-accent-600" /> Qorunan ödəniş (eskrou konsepti)
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">Müştərinin ödənişi iş təsdiqlənənə qədər platformada saxlanılır, təsdiqdən sonra freelancerə köçürülür, ləğv olunarsa geri qaytarılır. Prototipdə real pul tutulmur, kart nömrəsi, CVV və ya OTP soruşulmur.</p>
      </section>

      <section id="reviews" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Star className="size-5 text-warn" /> Şəffaf rəylər və göstəricilər
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">Rəy yalnız tamamlanmış sifarişdən sonra yazıla bilər. Real hesablar üçün göstəricilər yalnız mövcud sifariş, mesaj və rəy məlumatından hesablanır; məlumat azdırsa “Yetərli məlumat yoxdur” göstərilir. Nümayiş profilləri və onların rəqəmləri “Demo” nişanı ilə işarələnib.</p>
      </section>

      <section id="privacy" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Lock className="size-5 text-brand-600" /> Məlumatların qorunması
        </h2>
        <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-ink-soft">
          <li className="flex gap-2"><MapPin className="mt-1 size-4 shrink-0 text-muted" /> Məkan yalnız açıq razılıqla alınır, ~1 km dəqiqliyə yuvarlaqlaşdırılır; dəqiq ünvan göstərilmir. İcazəni istənilən vaxt geri götürmək olar.</li>
          <li className="flex gap-2"><Eye className="mt-1 size-4 shrink-0 text-muted" /> E-poçt və telefon heç vaxt açıq göstərilmir. CV standart olaraq gizlidir.</li>
          <li className="flex gap-2"><Lock className="mt-1 size-4 shrink-0 text-muted" /> CV faylları brauzerdə emal olunur, heç bir xarici xidmətə göndərilmir. LinkedIn parolu soruşulmur.</li>
          <li className="flex gap-2"><ShieldCheck className="mt-1 size-4 shrink-0 text-muted" /> Prototip məlumatları yalnız bu brauzerdə saxlanılır və istənilən vaxt sıfırlana bilər.</li>
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <LinkButton to="/services">Xidmətləri kəşf et</LinkButton>
        <LinkButton to="/become-freelancer" variant="secondary">
          Freelancer ol
        </LinkButton>
      </div>
    </div>
  )
}
