import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Eye, Info, Rocket, Users, X } from 'lucide-react'
import { CoverArt } from '@/components/art/CoverArt'
import { ImageUploader } from '@/components/forms/Uploaders'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { TermsEditor } from '@/components/orders/Terms'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, Notice } from '@/components/ui/Display'
import { Checkbox, Chip, Field, Input, Select, TagInput, Textarea, Toggle } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { AUDIENCES, packagePriceFor } from '@/config/audiences'
import { artThemeFor, CATEGORIES, getSubcategory } from '@/config/categories'
import { CITIES, findCity, LANGUAGES } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { computeFreelancerStats } from '@/lib/metrics'
import { freelancerConsentText, roundsLabel, STANDARD_TERMS } from '@/lib/terms'
import { DELIVERY_LABELS, hashStr } from '@/lib/utils'
import { createService, switchRole, updateService, type ServiceInput } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { AudienceId, DeliveryType, ServicePackage } from '@/types'

const PKG_NAMES: Record<ServicePackage['id'], string> = { basic: 'Əsas', standard: 'Standart', premium: 'Premium' }

function emptyInput(city?: string, district?: string, sub?: string | null): ServiceInput {
  const preset = sub ? getSubcategory(sub) : undefined
  return {
    title: '',
    categoryId: preset?.category.id ?? 'design',
    subcategoryId: preset?.sub.id ?? 'presentation-design',
    description: '',
    included: [],
    requirements: '',
    tags: [],
    gallery: [],
    packages: [{ id: 'basic', name: 'Əsas', price: 15, deliveryDays: 3, features: [] }],
    deliveryTypes: ['online'],
    terms: { ...STANDARD_TERMS },
    languages: ['Azərbaycan'],
    city,
    district,
  }
}

export default function ServiceForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { user, role } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const existing = db.services.find((s) => s.id === id)
  usePageTitle(existing ? 'Xidməti redaktə et' : 'Xidmət yarat')
  const [f, setF] = useState<ServiceInput>(() =>
    existing
      ? { title: existing.title, categoryId: existing.categoryId, subcategoryId: existing.subcategoryId, extraSubcategories: existing.extraSubcategories, audiences: existing.audiences, translations: existing.translations, description: existing.description, included: existing.included, requirements: existing.requirements ?? '', tags: existing.tags, gallery: existing.gallery, packages: existing.packages, deliveryTypes: existing.deliveryTypes, terms: existing.terms, languages: existing.languages, city: existing.city, district: existing.district, status: existing.status }
      : emptyInput(user?.city, user?.district, params.get('sub')),
  )
  const [threePkgs, setThreePkgs] = useState((existing?.packages.length ?? 1) > 1)
  const [perPkgTerms, setPerPkgTerms] = useState(Boolean(existing?.packages.some((p) => p.terms)))
  const [termsTab, setTermsTab] = useState(0)
  const [consent, setConsent] = useState(Boolean(existing))
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof ServiceInput>(k: K, v: ServiceInput[K]) => setF((p) => ({ ...p, [k]: v }))

  // Bir hesab hər iki rolda işləyə bilər: xidmət yaratmağa gələn istifadəçi avtomatik freelancer rejiminə keçir
  useEffect(() => {
    if (user && role !== 'freelancer') {
      switchRole('freelancer')
      toast.info('Freelancer rejiminə keçdiniz', 'Rejimi istənilən vaxt profil menyusundan dəyişə bilərsiniz.')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const category = CATEGORIES.find((c) => c.id === f.categoryId)
  const local = f.deliveryTypes.some((d) => d !== 'online')
  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (f.title.trim().length < 10) e.title = 'Başlıq ən azı 10 simvol olmalıdır.'
    if (f.description.trim().length < 40) e.description = `Təsvir ən azı 40 simvol olmalıdır (${f.description.trim().length}/40).`
    if (!f.included.length) e.included = 'Ən azı bir bənd əlavə edin.'
    if (!f.deliveryTypes.length) e.deliveryTypes = 'Ən azı bir forma seçin.'
    if (local && !f.city) e.city = 'Yerli xidmət üçün şəhər seçin.'
    f.packages.forEach((p, i) => {
      if (!(p.price > 0)) e[`price${i}`] = 'Qiymət daxil edin.'
      if (!(p.deliveryDays > 0)) e[`days${i}`] = 'Müddət daxil edin.'
    })
    f.audiences?.forEach((a) => {
      if (!(a.price > 0)) e[`aud_${a.id}`] = 'Bu auditoriya üçün qiymət daxil edin.'
    })
    if (!consent) e.consent = 'Şərtləri təsdiqləyin.'
    return e
  }, [f, local, consent])

  const previewGallery = f.gallery.length ? f.gallery : [`gen:${artThemeFor(f.subcategoryId)}:${(hashStr(f.title || 'yeni') % 500) + 1}`]
  const preview = useMemo(() => {
    if (!user) return null
    const now = new Date().toISOString()
    return {
      service: { ...f, id: 'preview', slug: '', freelancerId: user.id, status: 'active' as const, views: 0, createdAt: now, gallery: previewGallery, title: f.title || 'Xidmətinizin başlığı burada görünəcək', description: f.description || 'Qısa təsvir…' },
      freelancer: user,
      stats: computeFreelancerStats(db, user.id),
      score: 0,
      relevance: 0,
      minPrice: Math.min(...f.packages.map((p) => p.price || 0)),
      minDays: Math.min(...f.packages.map((p) => p.deliveryDays || 0)),
      reasons: [],
    }
  }, [f, user, db]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null
  if (existing && existing.freelancerId !== user.id) {
    return (
      <div className="page py-16">
        <EmptyState title="Bu xidməti redaktə etmək icazəniz yoxdur" action={<LinkButton to="/services">Xidmətlərə qayıt</LinkButton>} />
      </div>
    )
  }
  if (role !== 'freelancer') {
    return (
      <div className="page max-w-2xl py-16">
        <EmptyState
          icon={<Rocket className="size-6" />}
          title="Xidmət yaratmaq üçün freelancer rejiminə keçin"
          description="Bir hesabla həm müştəri, həm freelancer ola bilərsiniz. Rejimi istənilən vaxt dəyişmək mümkündür."
          action={
            <Button onClick={() => switchRole('freelancer')} icon={<Rocket className="size-4" />}>
              Freelancer rejiminə keç
            </Button>
          }
        />
      </div>
    )
  }

  const setPkg = (i: number, patch: Partial<ServicePackage>) => set('packages', f.packages.map((p, k) => (k === i ? { ...p, ...patch } : p)))
  const togglePkgs = (on: boolean) => {
    setThreePkgs(on)
    if (on) {
      const b = f.packages[0]
      set('packages', [
        b,
        f.packages[1] ?? { id: 'standard', name: 'Standart', price: Math.round(b.price * 1.7) || 25, deliveryDays: b.deliveryDays, features: [] },
        f.packages[2] ?? { id: 'premium', name: 'Premium', price: Math.round(b.price * 3) || 45, deliveryDays: b.deliveryDays + 1, features: [] },
      ])
    } else {
      set('packages', [{ ...f.packages[0], terms: undefined }])
      setPerPkgTerms(false)
      setTermsTab(0)
    }
  }

  const audIds = new Set((f.audiences ?? []).map((a) => a.id))
  const toggleAudience = (aid: AudienceId) => {
    const list = f.audiences ?? []
    const next = audIds.has(aid) ? list.filter((a) => a.id !== aid) : [...list, { id: aid, price: f.packages[0].price || 10 }]
    set('audiences', next.length ? AUDIENCES.filter((a) => next.some((x) => x.id === a.id)).map((a) => next.find((x) => x.id === a.id)!) : undefined)
  }
  const setAudiencePrice = (aid: AudienceId, price: number) => set('audiences', (f.audiences ?? []).map((a) => (a.id === aid ? { ...a, price } : a)))
  const extraSubs = f.extraSubcategories ?? []
  const setPkgTerms = (on: boolean) => {
    setPerPkgTerms(on)
    setConsent(false)
    set('packages', f.packages.map((p) => ({ ...p, terms: on ? p.terms ?? { ...f.terms } : undefined })))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) {
      toast.error('Formada düzəldilməli sahələr var', Object.values(errors)[0])
      return
    }
    setSaving(true)
    try {
      const pk = perPkgTerms && threePkgs ? f.packages : f.packages.map((p) => ({ ...p, terms: undefined }))
      const input: ServiceInput = { ...f, packages: pk, terms: perPkgTerms && threePkgs ? pk[0].terms ?? f.terms : f.terms, gallery: previewGallery, requirements: f.requirements?.trim() || undefined, city: f.city, district: f.district }
      if (existing) {
        updateService(existing.id, user.id, input)
        toast.success('Xidmət yeniləndi')
        nav(`/services/${existing.id}`)
      } else {
        const s = createService(user.id, input)
        toast.success('Xidmət dərc edildi!', 'Artıq axtarış nəticələrində görünür.')
        nav(`/services/${s.id}`)
      }
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }
  const err = (k: string) => (submitted ? errors[k] : undefined)

  return (
    <div className="page py-8">
      <button type="button" onClick={() => nav(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Geri
      </button>
      <h1 className="text-3xl font-bold tracking-tight">{existing ? 'Xidməti redaktə et' : 'Yeni xidmət yarat'}</h1>
      <p className="mt-1 text-muted">Sadə addımlar: nə edirsiniz, nəyə başa gəlir, necə təhvil verirsiniz. Başlanğıc üçün bir paket kifayətdir.</p>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card space-y-5 p-6">
            <h2 className="text-lg font-semibold">1. Əsas məlumat</h2>
            <Field label="Xidmətin başlığı" required error={err('title')} help="Müştərinin əldə edəcəyi nəticəni yazın: “Universitet üçün peşəkar PowerPoint təqdimatı”">
              {(id, d) => <Input id={id} aria-describedby={d} invalid={Boolean(err('title'))} value={f.title} maxLength={90} onChange={(e) => set('title', e.target.value)} placeholder="Mən … edirəm" />}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kateqoriya" required>
                {(id) => (
                  <Select id={id} value={f.categoryId} onChange={(e) => { const c = CATEGORIES.find((x) => x.id === e.target.value)!; setF((p) => ({ ...p, categoryId: c.id, subcategoryId: c.subcategories[0].id })) }}>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Alt kateqoriya" required>
                {(id) => (
                  <Select id={id} value={f.subcategoryId} onChange={(e) => set('subcategoryId', e.target.value)}>
                    {category?.subcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <Field label="Əlavə alt kateqoriyalar (istəyə bağlı)" help="Xidmətiniz bir neçə sahəyə uyğundursa, maks. 2 əlavə alt kateqoriya seçin — həmin bölmələrdə də görünəcək.">
              {(id) => (
                <div className="space-y-2">
                  {extraSubs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {extraSubs.map((sid) => (
                        <span key={sid} className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 py-1 pl-3 pr-1 text-sm font-medium text-brand-800">
                          {getSubcategory(sid)?.sub.name ?? sid}
                          <button type="button" aria-label="Sil" onClick={() => set('extraSubcategories', extraSubs.filter((x) => x !== sid).length ? extraSubs.filter((x) => x !== sid) : undefined)} className="rounded-full p-1 hover:bg-brand-100">
                            <X className="size-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {extraSubs.length < 2 && (
                    <Select id={id} value="" onChange={(e) => e.target.value && set('extraSubcategories', [...extraSubs, e.target.value])}>
                      <option value="">+ Alt kateqoriya əlavə et</option>
                      {CATEGORIES.map((c) => (
                        <optgroup key={c.id} label={c.name}>
                          {c.subcategories
                            .filter((sc) => sc.id !== f.subcategoryId && !extraSubs.includes(sc.id))
                            .map((sc) => (
                              <option key={sc.id} value={sc.id}>
                                {sc.name}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </Select>
                  )}
                </div>
              )}
            </Field>
            <Field label="Təsvir" required error={err('description')} help={`${f.description.length} simvol · Kim üçün uyğundur? Necə işləyirsiniz? Nəticədə müştəri nə alır?`}>
              {(id, d) => <Textarea id={id} aria-describedby={d} invalid={Boolean(err('description'))} rows={6} value={f.description} onChange={(e) => set('description', e.target.value)} />}
            </Field>
            <Field label="Nələr daxildir" required error={err('included')} help="Hər bəndi yazıb Enter basın (məs. “Redaktə oluna bilən .pptx fayl”)">
              {(id) => <TagInput id={id} value={f.included} onChange={(v) => set('included', v)} placeholder="Bənd əlavə et…" max={10} />}
            </Field>
            <Field label="Açar sözlər (teqlər)" help="Axtarışda tapılmaq üçün, məs. “powerpoint”, “universitet”">
              {(id) => <TagInput id={id} value={f.tags} onChange={(v) => set('tags', v.map((t) => t.toLowerCase()))} placeholder="Teq əlavə et…" max={8} />}
            </Field>
            <Field label="Müştəridən lazım olan məlumat" help="İstəyə bağlı: sifarişdən sonra nəyi göndərməlidir?">
              {(id) => <Textarea id={id} rows={2} value={f.requirements ?? ''} onChange={(e) => set('requirements', e.target.value)} placeholder="məs. Mövzu, mətn, son tarix və varsa şablon" />}
            </Field>
          </section>

          <section className="card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">2. Qiymət və paketlər</h2>
              <div className="w-72">
                <Toggle checked={threePkgs} onChange={togglePkgs} label="Üç paket təklif et" description="Əsas / Standart / Premium" />
              </div>
            </div>
            <div className={threePkgs ? 'grid gap-4 md:grid-cols-3' : 'grid gap-4'}>
              {f.packages.map((p, i) => (
                <div key={p.id} className="space-y-3 rounded-xl border border-line p-4">
                  <p className="font-semibold">{PKG_NAMES[p.id]}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Qiymət" error={err(`price${i}`)}>
                      {(id) => <Input id={id} type="number" min={1} inputMode="decimal" value={p.price || ''} onChange={(e) => setPkg(i, { price: Number(e.target.value) })} trailing="AZN" />}
                    </Field>
                    <Field label="Müddət" error={err(`days${i}`)}>
                      {(id) => <Input id={id} type="number" min={1} inputMode="numeric" value={p.deliveryDays || ''} onChange={(e) => setPkg(i, { deliveryDays: Number(e.target.value) })} trailing="gün" />}
                    </Field>
                  </div>
                  <Field label="Paketə daxildir">{(id) => <TagInput id={id} value={p.features} onChange={(v) => setPkg(i, { features: v })} placeholder="məs. 15 slayd" max={6} />}</Field>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="flex items-center gap-2 font-semibold">
                <Users className="size-4 text-brand-600" /> Kimlər üçün? <span className="text-xs font-normal text-muted">çoxlu seçim · istəyə bağlı</span>
              </p>
              <p className="mt-1 text-sm text-muted">Eyni xidməti fərqli müştərilərə fərqli qiymətlə təklif edin — məsələn, tələbələrə endirimli, şirkətlərə tam qiymət. Seçməsəniz, qiymət hamı üçün eynidir.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {AUDIENCES.map((a) => (
                  <Chip key={a.id} active={audIds.has(a.id)} onClick={() => toggleAudience(a.id)}>
                    {a.label}
                  </Chip>
                ))}
              </div>
              {(f.audiences?.length ?? 0) > 0 && (
                <div className="mt-4 space-y-2">
                  {f.audiences!.map((a) => {
                    const meta = AUDIENCES.find((x) => x.id === a.id)!
                    return (
                      <div key={a.id} className="grid items-start gap-2 rounded-xl bg-canvas p-3 sm:grid-cols-[1fr_150px]">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{meta.label}</p>
                          <p className="text-xs text-muted">
                            {threePkgs
                              ? f.packages.map((p) => `${PKG_NAMES[p.id]}: ${p.price > 0 && a.price > 0 ? packagePriceFor(f, p, a.id) : '—'} AZN`).join(' · ')
                              : meta.hint}
                          </p>
                        </div>
                        <Field label={threePkgs ? 'Əsas paket qiyməti' : 'Qiymət'} error={err(`aud_${a.id}`)}>
                          {(id) => <Input id={id} type="number" min={1} inputMode="decimal" value={a.price || ''} onChange={(e) => setAudiencePrice(a.id, Number(e.target.value))} trailing="AZN" />}
                        </Field>
                      </div>
                    )
                  })}
                  {threePkgs && <p className="text-xs text-muted">Standart və Premium paketlərin qiyməti eyni nisbətlə avtomatik hesablanır.</p>}
                </div>
              )}
            </div>
            <Notice tone="info" icon={<Info className="size-4" />}>
              Müştəri yalnız göstərdiyiniz qiyməti ödəyir. İlk 20 tamamlanmış sifarişdə platforma komissiyası 0%-dir; sonra standart dərəcə sifarişdən əvvəl açıq göstərilir.
            </Notice>
          </section>

          <section className="card space-y-5 p-6">
            <h2 className="text-lg font-semibold">3. Qalereya</h2>
            <ImageUploader value={f.gallery} onChange={(v) => set('gallery', v)} />
            {!f.gallery.length && (
              <div className="flex items-center gap-4 rounded-xl bg-canvas p-3">
                <CoverArt spec={previewGallery[0]} className="h-16 w-24 shrink-0 rounded-lg" />
                <p className="text-sm text-muted">Şəkil yükləməsəniz, kateqoriyaya uyğun nümunə örtük avtomatik istifadə olunacaq. Real iş nümunələri isə daha çox etimad yaradır.</p>
              </div>
            )}
          </section>

          <section className="card space-y-5 p-6">
            <h2 className="text-lg font-semibold">4. Xidmət forması və məkan</h2>
            <fieldset>
              <legend className="label">Xidməti necə göstərirsiniz? *</legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {(['online', 'pickup', 'inperson', 'localdelivery'] as DeliveryType[]).map((d) => (
                  <Checkbox key={d} label={DELIVERY_LABELS[d]} checked={f.deliveryTypes.includes(d)} onChange={(e) => set('deliveryTypes', e.target.checked ? [...f.deliveryTypes, d] : f.deliveryTypes.filter((x) => x !== d))} />
                ))}
              </div>
              {err('deliveryTypes') && <p className="mt-1.5 text-xs font-medium text-danger">{err('deliveryTypes')}</p>}
            </fieldset>
            {local && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Şəhər" required error={err('city')} help="Yalnız təxmini məkan göstərilir — dəqiq ünvan heç vaxt paylaşılmır.">
                  {(id) => (
                    <Select id={id} value={f.city ?? ''} onChange={(e) => setF((p) => ({ ...p, city: e.target.value || undefined, district: undefined }))}>
                      <option value="">Seçin</option>
                      {CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Rayon">
                  {(id) => (
                    <Select id={id} value={f.district ?? ''} disabled={!f.city} onChange={(e) => set('district', e.target.value || undefined)}>
                      <option value="">Seçin</option>
                      {findCity(f.city)?.districts.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
            )}
            <fieldset>
              <legend className="label">Xidmət dilləri</legend>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => (
                  <Chip key={l} active={f.languages.includes(l)} onClick={() => set('languages', f.languages.includes(l) ? f.languages.filter((x) => x !== l) : [...f.languages, l])}>
                    {l}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="card space-y-5 p-6">
            <h2 className="text-lg font-semibold">5. Razılaşma şərti</h2>
            <p className="text-sm text-muted">Sifariş zamanı müştəri seçdiyi paketin şərtini qəbul edir və ya fərqli şərt təklif edir. Fərdi şərt hər iki tərəf təsdiqləyəndə qüvvəyə minir.</p>
            {threePkgs && (
              <Toggle checked={perPkgTerms} onChange={setPkgTerms} label="Hər paket üçün ayrıca şərt" description="Məsələn: Əsas — 1 düzəliş, Standart — 3 düzəliş, Premium — limitsiz" />
            )}
            {perPkgTerms && threePkgs ? (
              <div className="space-y-4">
                <div role="tablist" aria-label="Paket şərtləri" className="flex gap-1 rounded-xl bg-canvas p-1">
                  {f.packages.map((p, i) => (
                    <button key={p.id} type="button" role="tab" aria-selected={termsTab === i} onClick={() => setTermsTab(i)} className={termsTab === i ? 'flex-1 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-brand-700 shadow-sm' : 'flex-1 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-ink'}>
                      {PKG_NAMES[p.id]}
                      <span className="block text-[11px] font-normal text-muted">{roundsLabel(p.terms ?? f.terms)}</span>
                    </button>
                  ))}
                </div>
                {f.packages[termsTab] && (
                  <TermsEditor key={f.packages[termsTab].id} name={`terms-${f.packages[termsTab].id}`} value={f.packages[termsTab].terms ?? f.terms} onChange={(t) => { setPkg(termsTab, { terms: t }); setConsent(false) }} />
                )}
              </div>
            ) : (
              <TermsEditor value={f.terms} onChange={(t) => { set('terms', t); setConsent(false) }} />
            )}
            <div className={err('consent') ? 'rounded-xl border border-danger/40 p-3' : 'rounded-xl border border-line p-3'}>
              <Checkbox
                label={perPkgTerms && threePkgs ? `Hər paket üçün göstərilən şərtlərə (${f.packages.map((p) => `${PKG_NAMES[p.id]}: ${roundsLabel(p.terms ?? f.terms)}`).join('; ')}) uyğun işləməyi qəbul edirəm.` : freelancerConsentText(f.terms)}
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              {err('consent') && <p className="mt-1.5 text-xs font-medium text-danger">{err('consent')}</p>}
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg" loading={saving} icon={<Rocket className="size-5" />}>
              {existing ? 'Dəyişiklikləri yadda saxla' : 'Xidməti dərc et'}
            </Button>
            <Button variant="ghost" size="lg" onClick={() => nav(-1)}>
              İmtina
            </Button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <p className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
            <Eye className="size-4" /> Canlı önizləmə
          </p>
          {preview && (
            <div className="pointer-events-none select-none" aria-hidden>
              <ServiceCard item={preview} showReasons={false} />
            </div>
          )}
          <p className="mt-3 text-xs text-muted">Kateqoriya: {getSubcategory(f.subcategoryId)?.sub.name}. Sıralamada sifariş sayı deyil, keyfiyyət və uyğunluq nəzərə alınır.</p>
        </aside>
      </form>
    </div>
  )
}
