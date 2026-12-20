import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { CoverArt } from '@/components/art/CoverArt'
import { BRAND } from '@/config/brand'
import { RULES } from '@/config/app'

/** Minimalist iki sütunlu giriş/qeydiyyat düzülüşü: solda brend, sağda forma */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <span className="inline-flex rounded-2xl bg-white px-3.5 py-2 shadow-lift">
            <Logo size={26} />
          </span>
          <h2 className="mt-12 max-w-md text-4xl font-extrabold leading-tight tracking-tight">{BRAND.heroTitle}</h2>
          <p className="mt-4 max-w-md text-lg text-white/85">{BRAND.heroSubtitle}</p>
          <ul className="mt-8 space-y-3 text-white/90">
            {[`İlk ${RULES.commission.freeOrderLimit} tamamlanmış sifarişdə 0% komissiya`, 'Qiymət yarışı yoxdur — keyfiyyət önəmlidir', 'Bir hesab: həm müştəri, həm freelancer', 'Yaxınlıqdakı yerli xidmətlər'].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <CheckCircle2 className="size-5 text-accent-200" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mt-auto grid grid-cols-3 gap-3 pt-10" aria-hidden>
          {['gen:slides:3', 'gen:cake:12', 'gen:data:7'].map((s) => (
            <div key={s} className="overflow-hidden rounded-2xl border border-white/30 shadow-pop">
              <CoverArt spec={s} className="aspect-[4/3] w-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  )
}
