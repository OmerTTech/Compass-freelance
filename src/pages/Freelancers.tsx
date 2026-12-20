import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Info, Search, Users } from 'lucide-react'
import { FreelancerCard } from '@/components/marketplace/FreelancerCard'
import { LocationPicker } from '@/components/marketplace/LocationPicker'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Display'
import { Checkbox, Select } from '@/components/ui/Form'
import { Drawer } from '@/components/ui/Overlay'
import { CATEGORIES } from '@/config/categories'
import { LANGUAGES } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { bayesRating, rankFreelancers } from '@/lib/ranking'
import { useDB, useLocationPrefs } from '@/store/hooks'

export default function Freelancers() {
  usePageTitle('Freelancerlər')
  const db = useDB()
  const loc = useLocationPrefs()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const q = params.get('q') ?? ''
  const cat = params.get('cat') ?? ''
  const onlyNew = params.get('new') === '1'
  const verified = params.get('verified') === '1'
  const lang = params.get('lang') ?? ''
  const minRating = Number(params.get('rating')) || 0
  const sort = params.get('sort') ?? 'recommended'
  const set = (k: string, v?: string) => {
    const n = new URLSearchParams(params)
    if (v) n.set(k, v)
    else n.delete(k)
    setParams(n, { replace: true })
  }

  const list = useMemo(() => {
    const freelancers = db.users.filter((u) => u.privacy.publicProfile && (u.rolePreference !== 'client' || db.services.some((s) => s.freelancerId === u.id)))
    let ranked = rankFreelancers(db, freelancers, { query: q, userCoords: loc.coords })
    if (q) ranked = ranked.filter((r) => r.relevance > 0.25)
    if (cat) ranked = ranked.filter((r) => r.services.some((s) => s.categoryId === cat))
    if (onlyNew) ranked = ranked.filter((r) => r.stats.isNew)
    if (verified) ranked = ranked.filter((r) => r.user.verification.identity !== 'none' || (r.user.verification.email === 'demo' && r.user.verification.phone === 'demo'))
    if (lang) ranked = ranked.filter((r) => r.user.languages.includes(lang))
    if (minRating) ranked = ranked.filter((r) => r.stats.reviewCount > 0 && (r.stats.ratingAvg ?? 0) >= minRating)
    if (loc.radiusKm && loc.coords) ranked = ranked.filter((r) => r.distanceKm === undefined || r.distanceKm <= loc.radiusKm! || !r.user.workPreferences.local)
    const sorted = [...ranked]
    if (sort === 'rating') sorted.sort((a, b) => bayesRating(b.stats.ratingAvg, b.stats.reviewCount) - bayesRating(a.stats.ratingAvg, a.stats.reviewCount))
    else if (sort === 'nearest') sorted.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
    else if (sort === 'newest') sorted.sort((a, b) => b.user.createdAt.localeCompare(a.user.createdAt))
    else sorted.sort((a, b) => b.score - a.score)
    return sorted
  }, [db, q, cat, onlyNew, verified, lang, minRating, sort, loc.coords, loc.radiusKm])

  const filters = (
    <div className="space-y-5">
      <div>
        <label htmlFor="fr-cat" className="label">
          Sahə
        </label>
        <Select id="fr-cat" value={cat} onChange={(e) => set('cat', e.target.value || undefined)}>
          <option value="">Bütün sahələr</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="fr-rating" className="label">
          Minimum reytinq
        </label>
        <Select id="fr-rating" value={minRating || ''} onChange={(e) => set('rating', e.target.value || undefined)}>
          <option value="">İstənilən</option>
          <option value="4">4.0+</option>
          <option value="4.5">4.5+</option>
          <option value="4.8">4.8+</option>
        </Select>
      </div>
      <div>
        <label htmlFor="fr-lang" className="label">
          Dil
        </label>
        <Select id="fr-lang" value={lang} onChange={(e) => set('lang', e.target.value || undefined)}>
          <option value="">İstənilən</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </Select>
      </div>
      <LocationPicker compact />
      <Checkbox label="Yalnız yeni freelancerlər" checked={onlyNew} onChange={(e) => set('new', e.target.checked ? '1' : undefined)} />
      <Checkbox label="Doğrulanmış profillər (demo)" checked={verified} onChange={(e) => set('verified', e.target.checked ? '1' : undefined)} />
      <Button variant="secondary" block onClick={() => setParams(new URLSearchParams(), { replace: true })}>
        Filtrləri təmizlə
      </Button>
    </div>
  )

  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold tracking-tight">Freelancerlər</h1>
      <p className="mt-1 max-w-2xl text-muted">Profil kartında “Statistika”ya klikləyin — reytinq, rəylər, vaxtında təhvil, cavab dərəcəsi və doğrulamalar açılacaq.</p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="fr-search" className="sr-only">
            Freelancer axtar
          </label>
          <input id="fr-search" value={q} onChange={(e) => set('q', e.target.value || undefined)} placeholder="Ad, bacarıq və ya xidmət: məs. Canva, Excel, Gəncə" className="field h-12 pl-11" />
        </div>
        <Select aria-label="Sıralama" value={sort} onChange={(e) => set('sort', e.target.value === 'recommended' ? undefined : e.target.value)} className="h-12 md:w-56">
          <option value="recommended">Tövsiyə olunan</option>
          <option value="rating">Ən yüksək reytinq</option>
          <option value="nearest" disabled={!loc.coords}>
            Ən yaxın{!loc.coords ? ' (məkan seçin)' : ''}
          </option>
          <option value="newest">Platformaya yeni qoşulanlar</option>
        </Select>
        <Button variant="secondary" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
          Filtrlər
        </Button>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-20 p-5">{filters}</div>
        </aside>
        <div>
          <p className="mb-4 flex items-start gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs leading-relaxed text-muted ring-1 ring-line">
            <Info className="mt-0.5 size-4 shrink-0 text-brand-600" /> Liderlər cədvəli yoxdur: 1000 sifarişi olan freelancer avtomatik yuxarı qalxmır. Sıralama uyğunluq, keyfiyyət, etibarlılıq və yaxınlığa əsaslanır; yeni profillər kəşf dəstəyi alır.
          </p>
          {list.length === 0 ? (
            <EmptyState icon={<Users className="size-6" />} title="Uyğun freelancer tapılmadı" description="Filtrləri dəyişib yenidən yoxlayın." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((x) => (
                <FreelancerCard key={x.user.id} user={x.user} stats={x.stats} distanceKm={x.distanceKm} servicesCount={x.services.length} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtrlər" width="max-w-sm">
        <div className="p-5">{filters}</div>
      </Drawer>
    </div>
  )
}
