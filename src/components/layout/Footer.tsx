import { Link, useNavigate } from 'react-router-dom'
import { LangSwitch } from '@/components/layout/LangSwitch'
import { RotateCcw } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { confirm } from '@/components/ui/Overlay'
import { toast } from '@/components/ui/Toast'
import { BRAND } from '@/config/brand'
import { CATEGORIES } from '@/config/categories'
import { resetDemo } from '@/store/actions'

export function Footer() {
  const nav = useNavigate()
  const reset = async () => {
    const ok = await confirm({
      title: 'Demo məlumatları sıfırlansın?',
      description: 'Yaratdığınız xidmətlər, elanlar, sifarişlər, mesajlar və yüklənmiş fayllar silinəcək; ilkin demo məlumatları bərpa olunacaq.',
      confirmLabel: 'Sıfırla',
      tone: 'danger',
    })
    if (!ok) return
    await resetDemo()
    toast.success('Demo məlumatları sıfırlandı')
    nav('/')
  }
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {BRAND.tagline}. Gənclər, tələbələr, region sakinləri və evdən işləmək istəyənlər üçün ədalətli, sadə və şəffaf frilans platforması.
          </p>
          <p className="mt-4 inline-flex rounded-xl bg-warn-soft px-3 py-2 text-xs leading-relaxed text-[#7a4a00]">{BRAND.demoNotice}</p>
          <div className="mt-4">
            <LangSwitch />
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Kateqoriyalar</p>
          <ul className="space-y-2 text-sm text-muted">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/services?cat=${c.id}`} className="hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Platforma</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link to="/services" className="hover:text-ink">Xidmətləri kəşf et</Link></li>
            <li><Link to="/jobs" className="hover:text-ink">İş elanları</Link></li>
            <li><Link to="/jobs/new" className="hover:text-ink">İş elanı yerləşdir</Link></li>
            <li><Link to="/freelancers" className="hover:text-ink">Freelancerlər</Link></li>
            <li><Link to="/become-freelancer" className="hover:text-ink">Freelancer ol</Link></li>
            <li className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted/80">Yeni</li>
            <li><Link to="/smart" className="hover:text-ink">Smart Match</Link></li>
            <li><Link to="/start" className="hover:text-ink">Bacarığından xidmət yarat</Link></li>
            <li><Link to="/kollektivler" className="hover:text-ink">Kollektivlər</Link></li>
            <li><Link to="/akademiya" className="hover:text-ink">Akademiya</Link></li>
            <li><Link to="/vacancies" className="hover:text-ink">Vakansiyalar</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Etibar və məxfilik</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link to="/how-it-works" className="hover:text-ink">Necə işləyir?</Link></li>
            <li><Link to="/how-it-works#fairness" className="hover:text-ink">Ədalətli sıralama</Link></li>
            <li><Link to="/how-it-works#privacy" className="hover:text-ink">Məlumatların qorunması</Link></li>
            <li>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 hover:text-ink">
                <RotateCcw className="size-3.5" /> Demo məlumatları sıfırla
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="page flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {BRAND.year} {BRAND.name} · Onlayn məşğulluq mexanizmləri üzrə ideaton prototipi</p>
          <p>Real ödəniş, rəsmi e-imza və ya dövlət inteqrasiyası yoxdur — bütün belə ekranlar simulyasiyadır.</p>
        </div>
      </div>
    </footer>
  )
}
