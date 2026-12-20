import { Compass } from 'lucide-react'
import { LinkButton } from '@/components/ui/Button'
import { usePageTitle } from '@/hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Səhifə tapılmadı')
  return (
    <div className="page flex flex-col items-center py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
        <Compass className="size-8" />
      </span>
      <p className="mt-6 text-sm font-semibold text-brand-700">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Bu səhifə tapılmadı</h1>
      <p className="mt-2 max-w-md text-muted">Link köhnəlmiş və ya səhv yazılmış ola bilər. Kompası düzgün istiqamətə çevirək.</p>
      <div className="mt-8 flex gap-3">
        <LinkButton to="/">Ana səhifə</LinkButton>
        <LinkButton to="/services" variant="secondary">
          Xidmətlər
        </LinkButton>
      </div>
    </div>
  )
}
