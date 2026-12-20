import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Info, Pencil, Scale, Sparkles, Wand2 } from 'lucide-react'
import { CategoryIcon } from '@/components/marketplace/CategoryIcon'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Display'
import { Field, Input, OptionCards, Select, Textarea } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { CATEGORIES, getSubcategory } from '@/config/categories'
import { CITIES, findCity } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { decodePrefill } from '@/lib/assistant'
import { buildDescription, buildRequirements, DELIVERY_OPTION_LABEL, detectTemplate, formatAnswer, getTemplate, isAnswered, visibleQuestions, type Answers, type JobTemplate, type Question } from '@/lib/questionnaires'
import { serviceMinPrice } from '@/lib/ranking'
import { readJSON, removeKey, writeJSON } from '@/lib/storage'
import { cn, DELIVERY_LABELS, formatMoney } from '@/lib/utils'
import { createJob, switchRole } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { DeliveryType } from '@/types'

const DRAFT_KEY = 'compass.jobDraft.v1'
interface Draft {
  templateId?: string
  subId?: string
  answers: Answers
  step: number
}

export default function JobWizard() {
  usePageTitle('İş elanı yarat')
  const [params] = useSearchParams()
  const { user, role } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const initial = useMemo<Draft>(() => {
    const tid = params.get('template')
    if (tid) return { templateId: tid, subId: params.get('sub') ?? undefined, answers: decodePrefill(params.get('prefill')), step: 0 }
    if (params.get('resume')) return readJSON<Draft>(DRAFT_KEY, { answers: {}, step: -1 }, 'session')
    return { answers: {}, step: -1 }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [templateId, setTemplateId] = useState<string | undefined>(initial.templateId)
  const [subId, setSubId] = useState<string | undefined>(initial.subId)
  const [openCat, setOpenCat] = useState<string | undefined>()
  const [answers, setAnswers] = useState<Answers>(initial.answers)
  const [step, setStep] = useState(initial.step) // -1: başlanğıc, 0..n-1: suallar, n: yekun
  const [freeText, setFreeText] = useState('')
  const tpl: JobTemplate | undefined = templateId ? getTemplate(templateId) : undefined
  const questions = useMemo(() => (tpl ? visibleQuestions(tpl, answers) : []), [tpl, answers])
  const total = questions.length
  const isReview = tpl && step >= total
  useEffect(() => {
    if (tpl && step < 0) setStep(0)
  }, [tpl, step])

  useEffect(() => {
    writeJSON(DRAFT_KEY, { templateId, subId, answers, step }, 'session')
  }, [templateId, subId, answers, step])

  // Rol səssizcə dəyişdirilmir: freelancer bu səhifəyə təsadüfən (məs. köməkçidən) gəlsə, seçim ona göstərilir.

  const pick = (t: JobTemplate, prefill: Answers = {}, sub?: string) => {
    setTemplateId(t.id)
    setSubId(sub ?? t.subcategoryId)
    setAnswers(prefill)
    setStep(0)
  }

  const detect = (e: FormEvent) => {
    e.preventDefault()
    const d = detectTemplate(freeText)
    if (d.template) {
      toast.success(`Uyğun şablon: ${d.template.name}`, Object.keys(d.answers).length ? 'Mətndən bəzi cavablar avtomatik dolduruldu.' : undefined)
      pick(d.template, d.answers)
    } else {
      toast.info('Dəqiq kateqoriya tapılmadı', '“Digər tapşırıq” şablonu ilə davam edirik.')
      pick(getTemplate('generic'), { summary: freeText.trim() })
    }
  }

  const progress = tpl ? Math.min(1, (Math.min(step, total) + (isReview ? 1 : 0)) / (total + 1)) : 0

  return (
    <div className="page max-w-4xl py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">İş elanı sihirbazı</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{tpl ? (subId && getSubcategory(subId) ? getSubcategory(subId)!.sub.name : tpl.name) : 'Nəyə ehtiyacınız var?'}</h1>
        </div>
        {tpl && (
          <button type="button" onClick={() => { setTemplateId(undefined); setSubId(undefined); setStep(-1); setAnswers({}) }} className="text-sm font-medium text-muted hover:text-ink">
            Kateqoriyanı dəyiş
          </button>
        )}
      </div>
      {tpl && (
        <div className="mb-8">
          <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="İrəliləyiş">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">{isReview ? 'Yekun yoxlama' : `Sual ${step + 1} / ${total}`} · İstənilən vaxt geri qayıdıb cavabı dəyişə bilərsiniz</p>
        </div>
      )}

      {!tpl && (
        <div className="space-y-8 animate-slide-up">
          {user && role === 'freelancer' && (
            <Notice tone="info" title="Siz freelancer rejimindəsiniz">
              Bu forma xidmət <b>sifariş etmək</b> istəyənlər üçündür. Bacarığınızı təklif etmək istəyirsinizsə:{' '}
              <Link to="/services/new" className="font-semibold underline">xidmət yaradın</Link> və ya{' '}
              <Link to="/settings?tab=cv" className="font-semibold underline">CV, LinkedIn və portfolio ilə profil</Link> qurun. Elanı dərc etsəniz, rejiminiz yalnız o anda müştəriyə keçəcək.
            </Notice>
          )}
          <form onSubmit={detect} className="card p-6">
            <label htmlFor="need" className="flex items-center gap-2 font-semibold">
              <Wand2 className="size-5 text-brand-600" /> Öz sözlərinizlə yazın
            </label>
            <p className="mt-1 text-sm text-muted">Kateqoriyanı bilməsəniz də olar — məsələn: “Universitet üçün 15 slaydlıq təqdimat lazımdır”.</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Input id="need" value={freeText} onChange={(e) => setFreeText(e.target.value)} placeholder="Nə etmək lazımdır?" className="h-12" />
              <Button type="submit" size="lg" disabled={!freeText.trim()} iconRight={<ArrowRight className="size-4" />}>
                Davam et
              </Button>
            </div>
          </form>
          <div>
            <p className="mb-3 text-sm font-semibold text-muted">və ya kateqoriya seçin — xidmətlərdəki eyni kateqoriyalar</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((c) => (
                <div key={c.id} className={cn('rounded-2xl border bg-white transition', openCat === c.id ? 'border-brand-300 shadow-lift sm:col-span-2 lg:col-span-3' : 'border-line hover:border-brand-300')}>
                  <button type="button" aria-expanded={openCat === c.id} onClick={() => setOpenCat(openCat === c.id ? undefined : c.id)} className="flex w-full items-center gap-3 p-3 text-left">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <CategoryIcon icon={c.icon} className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{c.name}</span>
                      <span className="line-clamp-1 text-xs text-muted">{c.subcategories.map((x) => x.name).join(' · ')}</span>
                    </span>
                  </button>
                  {openCat === c.id && (
                    <div className="flex flex-wrap gap-2 border-t border-line p-3">
                      {c.subcategories.map((sc) => (
                        <button key={sc.id} type="button" onClick={() => pick(getTemplate(sc.templateId), {}, sc.id)} className="rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800">
                          {sc.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tpl && !isReview && questions[step] && (
        <QuestionStep
          key={questions[step].id}
          template={tpl}
          q={questions[step]}
          value={answers[questions[step].id]}
          onChange={(v) => setAnswers((a) => ({ ...a, [questions[step].id]: v }))}
          onBack={() => {
            if (step === 0) {
              setTemplateId(undefined)
              setStep(-1)
            } else setStep((s) => s - 1)
          }}
          onNext={() => setStep((s) => s + 1)}
          isFirst={step === 0}
          userCity={user?.city}
          userDistrict={user?.district}
          marketHint={marketHint(db, tpl)}
        />
      )}

      {tpl && isReview && (
        <ReviewStep
          initialSub={subId}
          tpl={tpl}
          answers={answers}
          questions={questions}
          onEdit={(i) => setStep(i)}
          onBack={() => setStep(total - 1)}
          onPublish={(job) => {
            if (!user) {
              writeJSON(DRAFT_KEY, { templateId, answers, step }, 'session')
              toast.info('Elanı dərc etmək üçün daxil olun', 'Cavablarınız yadda saxlanıldı.')
              nav(`/login?next=${encodeURIComponent('/jobs/new?resume=1')}`)
              return
            }
            try {
              if (role !== 'client') switchRole('client')
              const created = createJob(user.id, job)
              removeKey(DRAFT_KEY, 'session')
              toast.success('Elan dərc edildi!', 'Freelancerlər indi müraciət edə bilər.')
              nav(`/jobs/${created.id}`)
            } catch (e) {
              toast.error(errorMessage(e))
            }
          }}
          needsClientRole={Boolean(user) && role !== 'client'}
          loggedIn={Boolean(user)}
          userCity={user?.city}
          userDistrict={user?.district}
        />
      )}
    </div>
  )
}

function marketHint(db: ReturnType<typeof useDB>, t: JobTemplate): string {
  const prices = db.services.filter((s) => s.subcategoryId === t.subcategoryId).map(serviceMinPrice).sort((a, b) => a - b)
  const lo = prices.length > 1 ? prices[0] : t.suggestedBudget[0]
  const hi = prices.length > 1 ? Math.max(...db.services.filter((s) => s.subcategoryId === t.subcategoryId).flatMap((s) => s.packages.map((p) => p.price))) : t.suggestedBudget[1]
  return `${lo}–${hi} AZN`
}

interface QProps {
  template: JobTemplate
  q: Question
  value: unknown
  onChange: (v: unknown) => void
  onBack: () => void
  onNext: () => void
  isFirst: boolean
  userCity?: string
  userDistrict?: string
  marketHint: string
}

function QuestionStep({ template, q, value, onChange, onBack, onNext, userCity, userDistrict, marketHint }: QProps) {
  const answered = isAnswered(q, value)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (q.type === 'location' && !value && userCity) onChange({ city: userCity, district: userDistrict })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const next = (e?: FormEvent) => {
    e?.preventDefault()
    if (q.required && !answered) {
      toast.error('Bu sual vacibdir', 'Cavab seçin və ya daxil edin.')
      return
    }
    onNext()
  }
  const today = new Date().toISOString().slice(0, 10)
  const loc = (value as { city?: string; district?: string } | undefined) ?? {}

  return (
    <form onSubmit={next} className="animate-slide-up">
      <div className="card p-6 sm:p-8">
        <h2 className="text-balance text-xl font-semibold sm:text-2xl">{q.label}</h2>
        {q.help && <p className="mt-1.5 text-sm text-muted">{q.help}</p>}
        <div className="mt-6">
          {q.type === 'single' && (
            <OptionCards
              name={q.label}
              value={value as string | undefined}
              options={(q.options ?? []).map((o) => ({ value: o, label: o }))}
              onChange={(v) => {
                onChange(v)
                window.clearTimeout(timer.current)
                timer.current = window.setTimeout(onNext, 260)
              }}
            />
          )}
          {q.type === 'multi' && (
            <OptionCards
              name={q.label}
              multiple
              value={(value as string[] | undefined) ?? []}
              options={(q.options ?? []).map((o) => ({ value: o, label: o }))}
              onChange={(v) => {
                const arr = (value as string[] | undefined) ?? []
                onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
              }}
            />
          )}
          {q.type === 'delivery' && (
            <OptionCards
              name={q.label}
              value={value as string | undefined}
              options={(q.options ?? []).map((o) => ({ value: o, label: DELIVERY_OPTION_LABEL[o] ?? o, description: o === 'pickup' ? 'Ünvan razılaşma ilə, yalnız sifarişdən sonra paylaşılır' : undefined }))}
              onChange={(v) => {
                onChange(v)
                window.clearTimeout(timer.current)
                timer.current = window.setTimeout(onNext, 260)
              }}
            />
          )}
          {q.type === 'number' && (
            <div className="max-w-xs">
              <label htmlFor={`q-${q.id}`} className="sr-only">
                {q.label}
              </label>
              <Input id={`q-${q.id}`} autoFocus type="number" inputMode="numeric" min={q.min} max={q.max} value={(value as number | undefined) ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} placeholder={q.placeholder} trailing={q.unit} className="h-12 text-lg" />
            </div>
          )}
          {q.type === 'text' && (
            <>
              <label htmlFor={`q-${q.id}`} className="sr-only">
                {q.label}
              </label>
              <Input id={`q-${q.id}`} autoFocus value={(value as string | undefined) ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={q.placeholder} className="h-12" />
            </>
          )}
          {q.type === 'textarea' && (
            <>
              <label htmlFor={`q-${q.id}`} className="sr-only">
                {q.label}
              </label>
              <Textarea id={`q-${q.id}`} autoFocus rows={4} value={(value as string | undefined) ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={q.placeholder} />
            </>
          )}
          {q.type === 'date' && (
            <div className="max-w-xs">
              <label htmlFor={`q-${q.id}`} className="sr-only">
                {q.label}
              </label>
              <Input id={`q-${q.id}`} autoFocus type="date" min={today} value={(value as string | undefined) ?? ''} onChange={(e) => onChange(e.target.value)} className="h-12" />
            </div>
          )}
          {q.type === 'budget' && (
            <div className="space-y-4">
              <div className="max-w-xs">
                <label htmlFor={`q-${q.id}`} className="sr-only">
                  Büdcə (AZN)
                </label>
                <Input id={`q-${q.id}`} autoFocus type="number" inputMode="decimal" min={1} value={(value as number | undefined) ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} placeholder="məs. 25" trailing="AZN" className="h-12 text-lg" />
              </div>
              <Notice tone="info" icon={<Info className="size-4" />}>
                Platformada bu kateqoriya üzrə xidmət qiymətləri: <strong>{marketHint}</strong> (demo məlumat). Ümumi tövsiyə: {template.suggestedBudget[0]}–{template.suggestedBudget[1]} AZN.
              </Notice>
              <Notice tone="success" icon={<Scale className="size-4" />}>
                Qiymət yarışı yoxdur: bu məbləğ sabitdir və freelancerlər onu dəyişmir. Onlar yanaşma, keyfiyyət və portfolio ilə müraciət edəcək.
              </Notice>
            </div>
          )}
          {q.type === 'location' && (
            <div className="grid max-w-xl gap-3 sm:grid-cols-2">
              <Field label="Şəhər">
                {(id) => (
                  <Select id={id} value={loc.city ?? ''} onChange={(e) => onChange({ city: e.target.value || undefined, district: undefined })}>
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
                  <Select id={id} value={loc.district ?? ''} disabled={!loc.city} onChange={(e) => onChange({ ...loc, district: e.target.value || undefined })}>
                    <option value="">Seçin</option>
                    {findCity(loc.city)?.districts.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          )}
        </div>
        {template.note && q.id === template.questions[0].id && (
          <Notice tone="warn" className="mt-6">
            {template.note}
          </Notice>
        )}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} icon={<ArrowLeft className="size-4" />}>
          Geri
        </Button>
        <div className="flex items-center gap-2">
          {!q.required && !answered && (
            <Button variant="ghost" onClick={onNext}>
              Keç
            </Button>
          )}
          <Button type="submit" iconRight={<ArrowRight className="size-4" />}>
            Növbəti
          </Button>
        </div>
      </div>
    </form>
  )
}

interface ReviewProps {
  initialSub?: string
  tpl: JobTemplate
  answers: Answers
  questions: Question[]
  onEdit: (i: number) => void
  onBack: () => void
  onPublish: (job: Parameters<typeof createJob>[1]) => void
  needsClientRole: boolean
  loggedIn: boolean
  userCity?: string
  userDistrict?: string
}

function deriveDelivery(tpl: JobTemplate, a: Answers): DeliveryType {
  if (typeof a.delivery === 'string') return a.delivery as DeliveryType
  if (a.mode === 'Yerində (əyani)' || a.format === 'Əyani') return 'inperson'
  if (a.mode === 'Onlayn' || a.format === 'Onlayn') return 'online'
  return tpl.defaultDelivery
}

function ReviewStep({ tpl, initialSub, answers, questions, onEdit, onBack, onPublish, needsClientRole, loggedIn, userCity, userDistrict }: ReviewProps) {
  const loc = (answers.location as { city?: string; district?: string } | undefined) ?? {}
  const [title, setTitle] = useState(() => tpl.title(answers))
  const [description, setDescription] = useState(() => buildDescription(tpl, answers))
  const initialInfo = initialSub ? getSubcategory(initialSub) : undefined
  const [categoryId, setCategoryId] = useState(initialInfo?.category.id ?? tpl.categoryId)
  const [subcategoryId, setSubcategoryId] = useState(initialInfo?.sub.id ?? tpl.subcategoryId)
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(() => deriveDelivery(tpl, answers))
  const [city, setCity] = useState(loc.city ?? (deriveDelivery(tpl, answers) !== 'online' ? userCity : undefined))
  const [district, setDistrict] = useState(loc.district ?? (deriveDelivery(tpl, answers) !== 'online' ? userDistrict : undefined))
  const budget = typeof answers.budget === 'number' ? answers.budget : 0
  const deadline = typeof answers.deadline === 'string' ? answers.deadline : undefined
  const category = CATEGORIES.find((c) => c.id === categoryId)

  const publish = () =>
    onPublish({
      title: title.trim(),
      categoryId,
      subcategoryId,
      templateId: tpl.id,
      description: description.trim(),
      requirements: buildRequirements(tpl, answers),
      answers,
      budget,
      deadline: deadline ? new Date(`${deadline}T18:00:00`).toISOString() : undefined,
      deliveryType,
      city: deliveryType === 'online' ? undefined : city,
      district: deliveryType === 'online' ? undefined : district,
    })

  return (
    <div className="animate-slide-up space-y-6">
      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="size-5 text-brand-600" /> Cavablarınızdan strukturlaşdırılmış elan hazırlandı
        </h2>
        <p className="mt-1 text-sm text-muted">Mətni redaktə edə və ya istənilən cavabı düzəldə bilərsiniz.</p>
        <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
          {questions.map((q, i) => (
            <div key={q.id} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-muted">{q.label.replace(/\?$/, '')}</dt>
              <dd className="flex items-start gap-3 text-right">
                <span className={cn('font-medium', !formatAnswer(q, answers[q.id]) && 'text-muted')}>{formatAnswer(q, answers[q.id]) || '—'}</span>
                <button type="button" onClick={() => onEdit(i)} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline" aria-label={`${q.label} — düzəlt`}>
                  <Pencil className="size-3" /> Düzəlt
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="card space-y-5 p-6">
        <Field label="Elanın başlığı" required help="Avtomatik yaradılıb — istəsəniz dəyişin.">
          {(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kateqoriya">
            {(id) => (
              <Select id={id} value={categoryId} onChange={(e) => { const c = CATEGORIES.find((x) => x.id === e.target.value)!; setCategoryId(c.id); setSubcategoryId(c.subcategories[0].id) }}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Alt kateqoriya">
            {(id) => (
              <Select id={id} value={subcategoryId} onChange={(e) => setSubcategoryId(e.target.value)}>
                {category?.subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Təsvir" required help="Sual-cavablardan avtomatik yaradılıb.">
          {(id) => <Textarea id={id} rows={9} value={description} onChange={(e) => setDescription(e.target.value)} className="font-[450]" />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="İş forması">
            {(id) => (
              <Select id={id} value={deliveryType} onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}>
                {(['online', 'pickup', 'inperson', 'localdelivery'] as DeliveryType[]).map((d) => (
                  <option key={d} value={d}>
                    {DELIVERY_LABELS[d]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {deliveryType !== 'online' && (
            <>
              <Field label="Şəhər (təxmini)" required>
                {(id) => (
                  <Select id={id} value={city ?? ''} onChange={(e) => { setCity(e.target.value || undefined); setDistrict(undefined) }}>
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
                  <Select id={id} value={district ?? ''} disabled={!city} onChange={(e) => setDistrict(e.target.value || undefined)}>
                    <option value="">Seçin</option>
                    {findCity(city)?.districts.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-canvas px-4 py-3 text-sm">
          <span>
            Sabit büdcə: <strong>{budget ? formatMoney(budget) : '—'}</strong>
          </span>
          <span>
            Son tarix: <strong>{deadline ? formatAnswer({ id: 'd', label: '', type: 'date' }, deadline) : '—'}</strong>
          </span>
          <span className="text-muted">Kateqoriya: {getSubcategory(subcategoryId)?.sub.name}</span>
        </div>
        {needsClientRole && (
          <Notice tone="warn" title="Elan müştəri rejimində yerləşdirilir">
            Hazırda freelancer rejimindəsiniz.{' '}
            <button type="button" className="font-semibold underline" onClick={() => switchRole('client')}>
              Müştəri rejiminə keç
            </button>
          </Notice>
        )}
        {!loggedIn && (
          <Notice tone="info">
            Dərc etmək üçün daxil olmalısınız — cavablarınız yadda qalacaq. Hesabınız yoxdursa <Link to="/register" className="font-semibold underline">qeydiyyatdan keçin</Link>.
          </Notice>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} icon={<ArrowLeft className="size-4" />}>
          Geri
        </Button>
        <Button size="lg" onClick={publish} disabled={needsClientRole} icon={<Check className="size-5" />}>
          Elanı dərc et
        </Button>
      </div>
    </div>
  )
}
