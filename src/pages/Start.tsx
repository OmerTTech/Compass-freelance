import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bot, Check, CheckCircle2, Clock, FileText, Loader2, Sparkles, Wand2 } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { Badge, Notice } from '@/components/ui/Display'
import { Textarea } from '@/components/ui/Form'
import { toast, errorMessage } from '@/components/ui/Toast'
import { VoiceButton } from '@/components/forms/VoiceButton'
import { VacancyCard } from '@/components/marketplace/VacancyCard'
import { MatchRing } from '@/components/marketplace/Match'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { switchRole } from '@/store/actions'
import { completeOnboarding } from '@/store/actions2'
import { aiHostPresent } from '@/lib/ai'
import { runOnboarding, type OnboardingResult } from '@/lib/onboarding'
import { skillName } from '@/lib/skills'
import { categoryLabel } from '@/config/categories'
import { cn } from '@/lib/utils'
import { getLang } from '@/i18n/lang'
import { readJSON, writeJSON, removeKey } from '@/lib/storage'

const EXAMPLES_EN = [
  'I speak Russian well and can teach online lessons, I live in Ganja',
  'I live in Shaki, I knit and cook home meals',
  "I'm a university student, I know Excel and Canva, I live in Shaki, I have 15 hours a week",
  'I bake birthday cakes at home, I live in Yasamal, Baku',
  'I speak English well and can do translation and customer support',
  'I can transcribe audio recordings, I live in Lankaran',
]

const EXAMPLES = [
  'Rus dilini yaxşı bilirəm, onlayn dərs keçə bilərəm, Gəncədə yaşayıram',
  'Şəkidə yaşayıram, toxuculuq edirəm və ev yeməkləri bişirirəm',
  'Universitetdə oxuyuram, Excel və Canva bilirəm, Şəkidə yaşayıram, həftədə 15 saat vaxtım var',
  'Evdə ad günü tortları bişirirəm, Bakıda Yasamalda yaşayıram',
  'İngilis dilini yaxşı bilirəm, tərcümə və müştəri dəstəyi edə bilərəm',
  'Səs yazılarını mətnə çevirə bilərəm, Lənkəranda yaşayıram',
]

const STEPS = ['Bacarıqlar tanınır', 'Bazar qiymətləri yoxlanır', 'Uyğun vakansiyalar axtarılır', 'Canlı CV qurulur']
const KEY = 'compass.onboarding.v1'

export default function Start() {
  usePageTitle('Sürətli axtarış')
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(() => params.get('q') ?? '')
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState(0)
  const [result, setResult] = useState<OnboardingResult | null>(() => readJSON<OnboardingResult | null>(KEY, null, 'session'))
  const [picked, setPicked] = useState<number[]>([0, 1])
  const ai = aiHostPresent()

  useEffect(() => {
    if (!busy) return
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 650)
    return () => clearInterval(t)
  }, [busy])

  // Ana səhifədən / köməkçidən gələn cümlə: bir dəfə avtomatik işə salınır
  useEffect(() => {
    const q = params.get('q')
    if (q && q.trim().length >= 8) {
      const next = new URLSearchParams(params)
      next.delete('q')
      setParams(next, { replace: true })
      void run(q)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (input = text) => {
    if (input.trim().length < 8) {
      toast.info('Bir az ətraflı yazın', 'Məsələn: "Excel və Canva bilirəm, Şəkidə yaşayıram"')
      return
    }
    setBusy(true)
    setStep(0)
    const started = Date.now()
    try {
      const r = await runOnboarding(db, input, user)
      const wait = Math.max(0, 2200 - (Date.now() - started))
      await new Promise((res) => setTimeout(res, wait))
      setResult(r)
      setPicked(r.services.map((_, i) => i).slice(0, 2))
      writeJSON(KEY, r, 'session')
      setTimeout(() => document.getElementById('netice')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const save = () => {
    if (!result) return
    if (!user) {
      nav('/register?next=/start')
      return
    }
    try {
      const { created } = completeOnboarding(user.id, result, result.services.filter((_, i) => picked.includes(i)))
      switchRole('freelancer')
      removeKey(KEY, 'session')
      toast.success('Profil hazırdır!', created ? `${created} xidmət yayımlandı. İlk gəlir sayğacı başladı.` : 'İlk gəlir sayğacı başladı.')
      nav('/dashboard')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const vacancies = useMemo(() => (result ? result.vacancies.map((m) => ({ m, v: db.vacancies.find((x) => x.id === m.id) })).filter((x) => x.v) : []), [result, db])
  const jobs = useMemo(() => (result ? result.jobs.map((m) => ({ m, j: db.jobs.find((x) => x.id === m.id) })).filter((x) => x.j) : []), [result, db])

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-brand-50 via-white to-accent-50">
        <div className="bg-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="page relative py-12 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow inline-flex items-center gap-1.5">
              <Wand2 className="size-4" aria-hidden /> Sürətli axtarış
            </p>
            <h1 className="mt-3 text-[34px] font-bold leading-[1.08] tracking-tight text-ink md:text-[48px]">
              Nə bacardığını yaz —
              <span className="block bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">uyğun iş və qiyməti tez gör.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[17px] text-ink-soft">Bu, sürətli axtarışdır: qiymət aralığı, hazır xidmət nümunələri və uyğun vakansiyalar. Profilindəki bacarıqlar isə əsasən <Link to="/settings?tab=cv" className="font-semibold text-brand-700 underline">CV / LinkedIn</Link> və <Link to="/settings?tab=portfolio" className="font-semibold text-brand-700 underline">portfolio postlarından</Link> gəlir.</p>
          </div>

          <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-line bg-white p-3 shadow-pop">
            <label htmlFor="bir-cumle" className="sr-only">
              Nə bacarırsınız?
            </label>
            <Textarea
              id="bir-cumle"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void run()
              }}
              placeholder='Məsələn: "Universitetdə oxuyuram, Excel və Canva bilirəm, Şəkidə yaşayıram"'
              className="border-0 text-[17px] shadow-none focus:ring-0"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2">
              <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', ai ? 'bg-accent-50 text-accent-800' : 'bg-canvas text-muted')}>
                <Bot className="size-3.5" aria-hidden /> {ai ? 'Real AI (Claude) qoşulub' : 'Qaydalar rejimi — AI qoşulmayıb'}
              </span>
              <div className="flex items-center gap-2">
                <VoiceButton onText={setText} />
                <Button size="lg" onClick={() => void run()} loading={busy} icon={!busy ? <Sparkles className="size-5" /> : undefined}>
                  Sürətli axtar
                </Button>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
            {(getLang() === 'en' ? EXAMPLES_EN : EXAMPLES).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setText(ex)
                  void run(ex)
                }}
                className="rounded-full border border-line bg-white/80 px-3 py-1.5 text-left text-sm text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
              >
                {ex.length > 60 ? `${ex.slice(0, 58)}…` : ex}
              </button>
            ))}
          </div>

          {busy && (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-white p-5" role="status" aria-live="polite">
              {STEPS.map((s, i) => (
                <p key={s} className={cn('flex items-center gap-2 py-1 text-sm', i <= step ? 'text-ink' : 'text-muted/60')}>
                  {i < step ? <CheckCircle2 className="size-4 text-accent-600" aria-hidden /> : i === step ? <Loader2 className="size-4 animate-spin text-brand-600" aria-hidden /> : <span className="size-4 rounded-full border border-line" />}
                  {s}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      {result && !busy && (
        <section id="netice" className="page scroll-mt-20 py-10">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <div className="card p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={result.source === 'ai' ? 'success' : 'neutral'} icon={<Bot className="size-3" />}>
                    {result.source === 'ai' ? 'AI (Claude) təhlili' : 'Qaydalara əsaslanan təhlil'}
                  </Badge>
                  {result.student && <Badge tone="brand">Tələbə</Badge>}
                  {result.city && <Badge tone="neutral">{result.city}</Badge>}
                </div>
                <p className="mt-3 text-xl font-semibold leading-snug text-ink">{result.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {result.skills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800">
                      <Check className="size-3.5" aria-hidden /> {skillName(s)}
                    </span>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-gradient-to-br from-accent-50 to-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent-800">Təxmini aylıq gəlir</p>
                    <p className="mt-1 text-2xl font-bold text-ink">
                      {result.incomeMin}–{result.incomeMax} AZN
                    </p>
                    <p className="mt-1 text-xs text-muted">Ayda 3–6 kiçik sifariş fərziyyəsi, bazar qiymətləri ilə. Zəmanət deyil.</p>
                  </div>
                  <div className="rounded-2xl bg-canvas p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Hazır xidmət</p>
                    <p className="mt-1 text-2xl font-bold text-ink">{result.services.length}</p>
                    <p className="mt-1 text-xs text-muted">Bir kliklə yayımlanır</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="section-title">Sənin üçün hazır xidmətlər</h2>
                <p className="help mb-3">Yayımlamaq istədiklərini seç. Qiymət aralığı Compass-dakı oxşar xidmətlərdən hesablanıb.</p>
                <div className="grid gap-3 md:grid-cols-3">
                  {result.services.map((s, i) => {
                    const on = picked.includes(i)
                    return (
                      <button
                        key={s.title}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))}
                        className={cn('flex h-full flex-col rounded-2xl border p-4 text-left transition', on ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-200' : 'border-line bg-white hover:border-brand-200')}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-xs font-medium text-muted">{categoryLabel(s.categoryId, s.subcategoryId)}</span>
                          <span className={cn('flex size-5 items-center justify-center rounded-md border', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line')}>{on && <Check className="size-3.5" />}</span>
                        </span>
                        <span className="mt-1 font-semibold leading-snug text-ink">{s.title}</span>
                        <ul className="mt-2 flex-1 space-y-1 text-xs text-ink-soft">
                          {s.included.map((x) => (
                            <li key={x}>• {x}</li>
                          ))}
                        </ul>
                        <span className="mt-3 flex items-center justify-between text-sm">
                          <b className="text-ink">
                            {s.priceMin}–{s.priceMax} AZN
                          </b>
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Clock className="size-3.5" aria-hidden /> {s.deliveryDays} gün
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {vacancies.length > 0 && (
                <div>
                  <h2 className="section-title">Sənə uyğun vakansiyalar</h2>
                  <div className="mt-3 space-y-3">
                    {vacancies.map(({ m, v }) => (
                      <VacancyCard key={m.id} v={v!} score={m.score} />
                    ))}
                  </div>
                </div>
              )}

              {jobs.length > 0 && (
                <div>
                  <h2 className="section-title">Bu gün müraciət edə biləcəyin işlər</h2>
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    {jobs.map(({ m, j }) => (
                      <Link key={m.id} to={`/jobs/${j!.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-brand-300">
                        <MatchRing score={m.score} size={46} />
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-sm font-semibold text-ink">{j!.title}</span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {j!.budget} AZN{j!.starter ? ' · İlk gəlir zolağı' : ''}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <div className="card p-5">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <FileText className="size-5 text-brand-600" aria-hidden /> Canlı CV də hazırdır
                </p>
                <p className="help mt-1">Hər tamamlanan sifariş CV-yə təsdiqlənmiş sətir kimi əlavə olunacaq.</p>
                <Button block size="lg" className="mt-4" onClick={save} iconRight={<ArrowRight className="size-5" />}>
                  {user ? `Profili saxla${picked.length ? ` və ${picked.length} xidməti yayımla` : ''}` : 'Qeydiyyatdan keç və saxla'}
                </Button>
                {user && (
                  <LinkButton to="/cv" variant="ghost" block className="mt-2">
                    Canlı CV-yə bax
                  </LinkButton>
                )}
              </div>
              <Notice tone="info">Nəticə profilə yalnız "saxla" düyməsi ilə yazılır. Mətniniz serverə göndərilmir{ai ? ' — yalnız AI təhlili üçün modelə ötürülür' : ''}.</Notice>
            </aside>
          </div>
        </section>
      )}
    </div>
  )
}
