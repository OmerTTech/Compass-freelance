import { ArrowRight, BadgeCheck, Briefcase, FileUp, MapPin, Percent, Rocket, Scale, Star, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CoverArt } from '@/components/art/CoverArt'
import { CommissionCard } from '@/components/orders/CommissionCard'
import { Button, LinkButton } from '@/components/ui/Button'
import { SectionHeader } from '@/components/ui/Display'
import { RULES } from '@/config/app'
import { usePageTitle } from '@/hooks/usePageTitle'
import { campaignStatus } from '@/lib/commission'
import { switchRole } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'

const EXAMPLES = [
  { t: 'PowerPoint təqdimatları', s: 'gen:slides:21', d: 'Universitet və şirkət təqdimatları' },
  { t: 'Excel və məlumat daxiletmə', s: 'gen:sheet:24', d: 'Cədvəl, formul, hesabat' },
  { t: 'Canva ilə sosial media', s: 'gen:social:17', d: 'Post və story dizaynı' },
  { t: 'Tərcümə və redaktə', s: 'gen:translate:31', d: 'AZ, EN, RU, TR' },
  { t: 'Ev tortları və şirniyyat', s: 'gen:cake:40', d: 'Yaxınlıqdakı müştərilər' },
  { t: 'Foto çəkiliş', s: 'gen:photo:37', d: 'Məhsul və tədbir' },
]

export default function BecomeFreelancer() {
  usePageTitle('Freelancer ol')
  const { user, role } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const start = () => {
    if (!user) return nav('/register?role=freelancer')
    if (role !== 'freelancer') switchRole('freelancer')
    nav(db.services.some((s) => s.freelancerId === user.id) ? '/dashboard' : '/settings?welcome=1')
  }
  const camp = user ? campaignStatus(db, user.id) : { completed: 0, limit: RULES.commission.freeOrderLimit, usedFree: 0, remainingFree: RULES.commission.freeOrderLimit, active: true, standardRate: RULES.commission.standardRate }

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="page grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow">Freelancer ol</p>
            <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">Bacardığın işdən gəlir qazan — ilk sifarişdən başlayaraq</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Proqramçı olmaq şərt deyil. PowerPoint, Excel, Canva, tərcümə, foto və ya ev tortu — Compass-da hər bacarığın müştərisi var.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={start} iconRight={<ArrowRight className="size-5" />}>
                {user ? 'Freelancer kimi başla' : 'Pulsuz qeydiyyat'}
              </Button>
              <LinkButton to="/jobs" size="lg" variant="secondary">
                Açıq elanlara bax
              </LinkButton>
            </div>
          </div>
          <CommissionCard status={camp} />
        </div>
      </section>

      <section className="page py-16">
        <SectionHeader eyebrow="Kimlər üçün?" title="Sadə rəqəmsal bacarıqlar da gəlir mənbəyidir" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXAMPLES.map((x) => (
            <div key={x.t} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3">
              <CoverArt spec={x.s} className="h-16 w-24 shrink-0 rounded-xl" />
              <div>
                <p className="font-semibold">{x.t}</p>
                <p className="text-sm text-muted">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white py-16">
        <div className="page">
          <SectionHeader eyebrow="5 addım" title="İlk sifarişə qədər yol" />
          <ol className="grid gap-4 md:grid-cols-5">
            {[
              { i: <Users className="size-5" />, t: 'Qeydiyyat', d: 'E-poçt və parol — 1 dəqiqə.' },
              { i: <FileUp className="size-5" />, t: 'Profil və CV', d: 'CV-ni idxal et, LinkedIn linkini əlavə et.' },
              { i: <Briefcase className="size-5" />, t: 'Portfolio', d: 'Təcrübə işləri də ayrıca göstərilir.' },
              { i: <Rocket className="size-5" />, t: 'Xidmət yayımla', d: 'Paket, qiymət və razılaşma şərti seç.' },
              { i: <Star className="size-5" />, t: 'Müraciət et və qazan', d: 'Sabit büdcəli elanlara keyfiyyətlə müraciət.' },
            ].map((s, k) => (
              <li key={s.t} className="rounded-2xl border border-line bg-canvas/60 p-5">
                <span className="text-xs font-bold text-brand-600">0{k + 1}</span>
                <span className="mt-3 flex size-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card">{s.i}</span>
                <p className="mt-3 font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page py-16">
        <SectionHeader eyebrow="Üstünlüklər" title="Yeni başlayanlar üçün qurulmuş platforma" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { i: <Percent className="size-5" />, t: `İlk ${RULES.commission.freeOrderLimit} sifarişdə 0%`, d: 'Tamamlanmış hər sifariş sayğaca əlavə olunur. Sonra standart dərəcə açıq göstərilir.' },
            { i: <Scale className="size-5" />, t: 'Qiymət yarışı yoxdur', d: 'Elan büdcəsi sabitdir — işinizi ucuzlaşdırmağa məcbur deyilsiniz.' },
            { i: <BadgeCheck className="size-5" />, t: 'Kəşf dəstəyi', d: 'Yeni profillər axtarışda görünür; sıralama sifariş sayına bağlı deyil.' },
            { i: <MapPin className="size-5" />, t: 'Yerli müştərilər', d: 'Tort, foto, dekor kimi xidmətlər yaxınlıqdakı müştərilərə göstərilir.' },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-line bg-white p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-50 text-accent-700">{x.i}</span>
              <p className="mt-4 font-semibold">{x.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-gradient-to-r from-brand-600 to-brand-500 p-8 text-white sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Hazırsınız?</h2>
            <p className="mt-1 text-white/85">Profil, ilk xidmət və ilk müraciət — bu gün başlayın.</p>
          </div>
          <Button size="lg" variant="success" className="mt-5 sm:mt-0" onClick={start}>
            Başla
          </Button>
        </div>
      </section>
    </div>
  )
}
