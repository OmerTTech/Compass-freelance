import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Info, MapPin, Megaphone, Search, SlidersHorizontal, X } from 'lucide-react'
import { LocationPicker } from '@/components/marketplace/LocationPicker'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, Notice } from '@/components/ui/Display'
import { Checkbox, Chip, Input, Select } from '@/components/ui/Form'
import { Drawer } from '@/components/ui/Overlay'
import { Pagination } from '@/components/ui/Tabs'
import { AUDIENCES } from '@/config/audiences'
import { LANGUAGES } from '@/config/locations'
import { CATEGORIES, getCategory, getSubcategory } from '@/config/categories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { rankServices, sortRanked, type RankedService, type ServiceSort } from '@/lib/ranking'
import { activeCampaignMap, pickSponsored } from '@/lib/sponsored'
import { DELIVERY_LABELS, isLocalType } from '@/lib/utils'
import { recordImpressions } from '@/store/actions'
import { useDB, useLocationPrefs } from '@/store/hooks'
import type { DeliveryType } from '@/types'

const SORTS: Array<{ value: ServiceSort; label: string }> = [
  { value: 'recommended', label: 'Tövsiyə olunan' },
  { value: 'relevant', label: 'Ən uyğun' },
  { value: 'rating', label: 'Ən yüksək reytinq' },
  { value: 'price_asc', label: 'Ən aşağı qiymət' },
  { value: 'price_desc', label: 'Ən yüksək qiymət' },
  { value: 'nearest', label: 'Ən yaxın məkan' },
  { value: 'recent', label: 'Ən yeni dərc olunan' },
  { value: 'new', label: 'Yeni freelancerlər' },
]

const PAGE = 12
const DT: DeliveryType[] = ['online', 'pickup', 'inperson', 'localdelivery']

export default function Services() {
  usePageTitle('Xidmətlər')
  const db = useDB()
  const loc = useLocationPrefs()
  const [params, setParams] = useSearchParams()
  const [mobileFilters, setMobileFilters] = useState(false)
  const [qInput, setQInput] = useState(params.get('q') ?? '')

  const q = params.get('q') ?? ''
  const cat = params.get('cat') ?? getSubcategory(params.get('sub') ?? '')?.category.id ?? ''
  const sub = params.get('sub') ?? ''
  const mode = (params.get('mode') ?? 'all') as 'all' | 'online' | 'local'
  const min = Number(params.get('min')) || undefined
  const max = Number(params.get('max')) || undefined
  const rating = Number(params.get('rating')) || 0
  const days = Number(params.get('days')) || 0
  const onlyNew = params.get('new') === '1'
  const verified = params.get('verified') === '1'
  const lang = params.get('lang') ?? ''
  const aud = params.get('aud') ?? ''
  const dts = (params.get('dt') ?? '').split(',').filter(Boolean) as DeliveryType[]
  const sort = (params.get('sort') as ServiceSort) ?? (q ? 'relevant' : 'recommended')
  const page = Math.max(1, Number(params.get('page')) || 1)

  useEffect(() => setQInput(q), [q])

  const update = (patch: Record<string, string | undefined>, keepPage = false) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === '' || v === '0') next.delete(k)
      else next.set(k, v)
    }
    if (!keepPage) next.delete('page')
    setParams(next, { replace: true })
  }

  const clearAll = () => {
    setParams(new URLSearchParams(), { replace: true })
    setQInput('')
  }

  const { results, sponsored, fallbackLocal, excludedByLocation } = useMemo(() => {
    const usersById = new Map(db.users.map((u) => [u.id, u]))
    const base = db.services.filter((s) => s.status === 'active')
    const ranked = rankServices(db, base, { query: q, userCoords: loc.coords, priceMin: min, priceMax: max })
    const matchesNonLocation = (r: RankedService) => {
      const s = r.service
      const f = usersById.get(s.freelancerId)
      if (q && r.relevance < 0.25) return false
      if (cat && s.categoryId !== cat && !s.extraSubcategories?.some((x) => getSubcategory(x)?.category.id === cat)) return false
      if (sub && s.subcategoryId !== sub && !s.extraSubcategories?.includes(sub)) return false
      if (aud && !s.audiences?.some((a) => a.id === aud)) return false
      if (min && r.minPrice < min) return false
      if (max && r.minPrice > max) return false
      if (rating && (!r.stats.reviewCount || (r.stats.ratingAvg ?? 0) < rating)) return false
      if (days && r.minDays > days) return false
      if (onlyNew && !r.stats.isNew) return false
      if (verified && !(f && (f.verification.identity !== 'none' || (f.verification.email === 'demo' && f.verification.phone === 'demo')))) return false
      if (lang && !s.languages.includes(lang)) return false
      const isLocal = s.deliveryTypes.some(isLocalType)
      if (mode === 'online' && !s.deliveryTypes.includes('online')) return false
      if (mode === 'local' && !isLocal) return false
      if (dts.length && !s.deliveryTypes.some((d) => dts.includes(d))) return false
      return true
    }
    const matchesLocation = (r: RankedService) => {
      const s = r.service
      const isLocal = s.deliveryTypes.some(isLocalType)
      const onlineToo = s.deliveryTypes.includes('online')
      if (!isLocal || (onlineToo && mode !== 'local')) return true // onlayn xidmət məkandan asılı deyil
      if (loc.radiusKm && loc.coords) return r.distanceKm !== undefined && r.distanceKm <= loc.radiusKm
      if (loc.city && !loc.coords) return s.city === loc.city && (!loc.district || s.district === loc.district)
      return true
    }
    const stage1 = ranked.filter(matchesNonLocation)
    const stage2 = stage1.filter(matchesLocation)
    const excluded = stage1.length - stage2.length
    const sorted = sortRanked(stage2, sort === 'nearest' && !loc.coords ? 'recommended' : sort)
    const localInResults = stage2.some((r) => r.service.deliveryTypes.some(isLocalType))
    const fallback =
      excluded > 0 && !localInResults
        ? stage1.filter((r) => !matchesLocation(r)).sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999)).slice(0, 4)
        : []
    const sp = pickSponsored(stage2, activeCampaignMap(db), Boolean(q))
    return { results: sorted, sponsored: sp, fallbackLocal: fallback, excludedByLocation: excluded }
  }, [db, q, cat, sub, aud, mode, min, max, rating, days, onlyNew, verified, lang, dts.join(','), sort, loc.coords, loc.radiusKm, loc.city, loc.district]) // eslint-disable-line react-hooks/exhaustive-deps

  const sponsoredIds = sponsored.map((s) => s.campaignId).join(',')
  useEffect(() => {
    if (sponsoredIds) recordImpressions(sponsoredIds.split(','))
  }, [sponsoredIds])

  const pages = Math.max(1, Math.ceil(results.length / PAGE))
  const pageItems = results.slice((page - 1) * PAGE, page * PAGE)
  const category = getCategory(cat)

  const chips: Array<{ label: string; clear: () => void }> = []
  if (q) chips.push({ label: `“${q}”`, clear: () => update({ q: undefined }) })
  if (category) chips.push({ label: category.name, clear: () => update({ cat: undefined, sub: undefined }) })
  if (sub) chips.push({ label: getSubcategory(sub)?.sub.name ?? sub, clear: () => update({ sub: undefined }) })
  if (aud) chips.push({ label: `Kim üçün: ${AUDIENCES.find((a) => a.id === aud)?.short ?? aud}`, clear: () => update({ aud: undefined }) })
  if (mode !== 'all') chips.push({ label: mode === 'online' ? 'Onlayn' : 'Yerli', clear: () => update({ mode: undefined }) })
  if (min || max) chips.push({ label: `${min ?? 0}–${max ?? '∞'} AZN`, clear: () => update({ min: undefined, max: undefined }) })
  if (rating) chips.push({ label: `${rating}+ ulduz`, clear: () => update({ rating: undefined }) })
  if (days) chips.push({ label: `≤ ${days} gün`, clear: () => update({ days: undefined }) })
  if (onlyNew) chips.push({ label: 'Yeni freelancerlər', clear: () => update({ new: undefined }) })
  if (verified) chips.push({ label: 'Doğrulanmış', clear: () => update({ verified: undefined }) })
  if (lang) chips.push({ label: lang, clear: () => update({ lang: undefined }) })
  for (const d of dts) chips.push({ label: DELIVERY_LABELS[d], clear: () => update({ dt: dts.filter((x) => x !== d).join(',') }) })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update({ q: qInput.trim() || undefined, sort: undefined })
  }

  const filters = (
    <div className="space-y-6">
      <div>
        <label htmlFor="f-cat" className="label">
          Kateqoriya
        </label>
        <Select id="f-cat" value={cat} onChange={(e) => update({ cat: e.target.value || undefined, sub: undefined })}>
          <option value="">Bütün kateqoriyalar</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="f-sub" className="label">
          Alt kateqoriya
        </label>
        <Select id="f-sub" value={sub} disabled={!category} onChange={(e) => update({ sub: e.target.value || undefined })}>
          <option value="">{category ? 'Hamısı' : 'Əvvəl kateqoriya seçin'}</option>
          {category?.subcategories.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </div>
      <fieldset>
        <legend className="label">Qiymət (AZN)</legend>
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" min={0} inputMode="numeric" aria-label="Minimum qiymət" placeholder="Min" value={min ?? ''} onChange={(e) => update({ min: e.target.value || undefined })} />
          <Input type="number" min={0} inputMode="numeric" aria-label="Maksimum qiymət" placeholder="Maks" value={max ?? ''} onChange={(e) => update({ max: e.target.value || undefined })} />
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Reytinq</legend>
        <div className="flex flex-wrap gap-2">
          {[0, 4, 4.5, 4.8].map((r) => (
            <Chip key={r} active={rating === r} onClick={() => update({ rating: r ? String(r) : undefined })}>
              {r ? `${r}+` : 'Hamısı'}
            </Chip>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="f-days" className="label">
          Təhvil müddəti
        </label>
        <Select id="f-days" value={days || ''} onChange={(e) => update({ days: e.target.value || undefined })}>
          <option value="">İstənilən</option>
          <option value="1">1 gün ərzində</option>
          <option value="3">3 günə qədər</option>
          <option value="7">7 günə qədər</option>
          <option value="14">14 günə qədər</option>
        </Select>
      </div>
      <fieldset>
        <legend className="label">Xidmət forması</legend>
        <div className="mb-3 flex flex-wrap gap-2">
          {(['all', 'online', 'local'] as const).map((m) => (
            <Chip key={m} active={mode === m} onClick={() => update({ mode: m === 'all' ? undefined : m })}>
              {m === 'all' ? 'Hamısı' : m === 'online' ? 'Onlayn' : 'Yerli'}
            </Chip>
          ))}
        </div>
        <div className="space-y-2.5">
          {DT.map((d) => (
            <Checkbox key={d} label={DELIVERY_LABELS[d]} checked={dts.includes(d)} onChange={(e) => update({ dt: (e.target.checked ? [...dts, d] : dts.filter((x) => x !== d)).join(',') || undefined })} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label inline-flex items-center gap-1.5">
          <MapPin className="size-4 text-brand-600" /> Məkan və məsafə
        </legend>
        <LocationPicker compact />
        <p className="help">Məkan filtri yalnız yerli xidmətlərə tətbiq olunur — onlayn xidmətlər hər yerdən göstərilir.</p>
      </fieldset>
      <div>
        <label htmlFor="f-lang" className="label">
          Dil
        </label>
        <Select id="f-lang" value={lang} onChange={(e) => update({ lang: e.target.value || undefined })}>
          <option value="">İstənilən dil</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="f-aud" className="label">
          Kim üçün
        </label>
        <Select id="f-aud" value={aud} onChange={(e) => update({ aud: e.target.value || undefined })}>
          <option value="">Hamı</option>
          {AUDIENCES.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </Select>
        <p className="help">Freelancerin bu qrup üçün ayrıca qiymət təklif etdiyi xidmətlər.</p>
      </div>
      <div className="space-y-3">
        <Checkbox label="Yalnız yeni freelancerlər" description="5-dən az tamamlanmış sifarişi olanlar" checked={onlyNew} onChange={(e) => update({ new: e.target.checked ? '1' : undefined })} />
        <Checkbox label="Doğrulanmış profillər" description="Demo doğrulaması olan profillər" checked={verified} onChange={(e) => update({ verified: e.target.checked ? '1' : undefined })} />
      </div>
      <Button variant="secondary" block onClick={clearAll} icon={<X className="size-4" />}>
        Filtrləri təmizlə
      </Button>
    </div>
  )

  return (
    <div className="page py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">{category ? category.name : 'Xidmətlər'}</h1>
        <p className="mt-1 text-muted">{category?.description ?? 'Peşəkar və gündəlik rəqəmsal xidmətləri kəşf edin — onlayn və ya yaxınlığınızda.'}</p>
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <form onSubmit={submit} role="search" className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="svc-search" className="sr-only">
            Hansı xidməti axtarırsınız?
          </label>
          <input id="svc-search" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Hansı xidməti axtarırsınız?" className="field h-12 pl-11 pr-24" />
          <button type="submit" className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
            Axtar
          </button>
        </form>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="lg:hidden" icon={<SlidersHorizontal className="size-4" />} onClick={() => setMobileFilters(true)}>
            Filtrlər{chips.length ? ` (${chips.length})` : ''}
          </Button>
          <label htmlFor="svc-sort" className="sr-only">
            Sıralama
          </label>
          <Select id="svc-sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className="h-12 min-w-[210px]">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value} disabled={s.value === 'nearest' && !loc.coords}>
                {s.label}
                {s.value === 'nearest' && !loc.coords ? ' (məkan seçin)' : ''}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtrlər">
          <div className="card sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto p-5 scrollbar-thin">{filters}</div>
        </aside>

        <section aria-label="Nəticələr" aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted">
              <span className="font-semibold text-ink">{results.length}</span> xidmət tapıldı
            </p>
            {chips.map((c) => (
              <button key={c.label} type="button" onClick={c.clear} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100" aria-label={`${c.label} filtrini sil`}>
                {c.label} <X className="size-3" />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={clearAll} className="text-xs font-medium text-muted underline-offset-2 hover:underline">
                Hamısını təmizlə
              </button>
            )}
          </div>

          <div className="mb-5 flex items-start gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs leading-relaxed text-muted ring-1 ring-line">
            <Info className="mt-0.5 size-4 shrink-0 text-brand-600" />
            Sıralama keyfiyyət, uyğunluq, vaxtında təhvil, cavab sürəti, qiymət uyğunluğu və yaxınlığa əsaslanır. Sifariş sayı sıralamaya təsir etmir; yeni freelancerlər nəzarətli kəşf dəstəyi alır. Kartdakı ℹ️ işarəsinə yaxınlaşın — səbəbi görəcəksiniz.
          </div>

          {sponsored.length > 0 && page === 1 && (
            <div className="mb-6 rounded-2xl border border-[#f7d98b] bg-[#fffbf0] p-4">
              <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8a5300]">
                <Megaphone className="size-3.5" /> Sponsored / Sponsorlu — ödənişli yerləşdirmə (demo)
              </p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {sponsored.map((s) => (
                  <ServiceCard key={s.campaignId} item={s.item} sponsoredCampaignId={s.campaignId} />
                ))}
              </div>
            </div>
          )}

          {excludedByLocation > 0 && fallbackLocal.length > 0 && (
            <div className="mb-6">
              <Notice tone="warn" icon={<MapPin className="size-4" />} title="Seçilmiş məkanda yerli xidmət tapılmadı">
                Ən yaxın uyğun variantları göstəririk. Radiusu böyüdə və ya məkanı dəyişə bilərsiniz.
              </Notice>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {fallbackLocal.map((r) => (
                  <ServiceCard key={r.service.id} item={r} compact />
                ))}
              </div>
            </div>
          )}

          {pageItems.length === 0 && fallbackLocal.length === 0 ? (
            <EmptyState
              icon={<Search className="size-6" />}
              title="Uyğun xidmət tapılmadı"
              description="Filtrləri azaltmağı və ya başqa açar söz yoxlamağı təklif edirik. Lazım olan xidmət yoxdursa, iş elanı yerləşdirin — freelancerlər özləri müraciət edəcək."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="secondary" onClick={clearAll}>
                    Filtrləri təmizlə
                  </Button>
                  <LinkButton to="/jobs/new" icon={<Briefcase className="size-4" />}>
                    İş elanı yerləşdir
                  </LinkButton>
                </div>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pageItems.map((r) => (
                <ServiceCard key={r.service.id} item={r} />
              ))}
            </div>
          )}
          <Pagination page={page} pages={pages} onChange={(p) => { update({ page: String(p) }, true); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
        </section>
      </div>

      <Drawer open={mobileFilters} onClose={() => setMobileFilters(false)} title="Filtrlər" width="max-w-md" footer={<Button block onClick={() => setMobileFilters(false)}>{results.length} nəticəni göstər</Button>}>
        <div className="p-5">{filters}</div>
      </Drawer>
    </div>
  )
}
