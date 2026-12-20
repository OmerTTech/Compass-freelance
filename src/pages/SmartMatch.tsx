import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Briefcase, Check, ChevronDown, Columns3, GraduationCap, Plus, Search, Send, ShieldCheck, Sparkles, Timer, UserRound, Users, Wand2, X, Zap } from 'lucide-react'
import { ScoreRing, PartBars, EvidenceList, ReqChips, ProofBadges, LinkedInMark } from '@/components/smart/SmartBits'
import { CompareModal } from '@/components/smart/CompareModal'
import { VoiceButton } from '@/components/forms/VoiceButton'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge } from '@/components/ui/Display'
import { Textarea } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getSubcategory } from '@/config/categories'
import {
  TERMS,
  compareNarrative,
  matchServices,
  matchTalent,
  matchWork,
  parseQuery,
  scanCounts,
  termsOf,
  type TalentMatch,
  type WorkMatch,
} from '@/lib/smartmatch'
import { serviceMinPrice, serviceMatchesQuery } from '@/lib/ranking'
import { cn, formatMoney, fullName, normalize } from '@/lib/utils'
import { inviteToJob, loginDemo } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import { getLang } from '@/i18n/lang'
import type { DB, User } from '@/types'

type Mode = 'talent' | 'work'

const TALENT_EXAMPLES: Array<[string, string]> = [
  ['E-ticarət saytı', 'Kafem üçün onlayn sifariş saytı lazımdır: menyu, səbət, kartla ödəniş və admin paneldən məhsul əlavə etmək. Mobil uyğun və sürətli olsun. Büdcə 900 AZN.'],
  ['Loqo və brend', 'Yeni kafemiz üçün loqo və brend identikası, menyu və vitrin üçün də istifadə edəcəyik.'],
  ['Power BI hesabatı', 'Excel-dəki aylıq satış məlumatlarını Power BI dashboard-a çevirmək istəyirik.'],
  ['Menyu tərcüməsi', 'Restoran menyusunu turistlər üçün ingilis dilinə tərcümə etmək lazımdır.'],
  ['Ad günü tortu', 'Uşaq ad günü üçün 20 nəfərlik tort, Bakı.'],
]
const WORK_EXAMPLES: Array<[string, string]> = [
  ['Veb və e-ticarət', 'React və WordPress ilə sayt, e-ticarət işləri'],
  ['Təqdimat və Canva', 'Təqdimat dizaynı, PowerPoint və Canva'],
  ['Excel və data', 'Excel, Power BI və məlumat daxiletmə'],
]

const TALENT_EXAMPLES_EN: Array<[string, string]> = [
  ['E-commerce website', 'I need an online ordering website for my café: menu, cart, card payment and adding products from an admin panel. It should be mobile-friendly and fast. Budget 900 AZN.'],
  ['Logo and brand', 'A logo and brand identity for our new café — we will also use it for the menu and shop window.'],
  ['Power BI report', 'We want to turn the monthly sales data in Excel into a Power BI dashboard.'],
  ['Menu translation', 'We need to translate a restaurant menu into English for tourists.'],
  ['Birthday cake', 'A cake for 20 people for a child\'s birthday, Baku.'],
]
const WORK_EXAMPLES_EN: Array<[string, string]> = [
  ['Web and e-commerce', 'Websites and e-commerce with React and WordPress'],
  ['Presentations and Canva', 'Presentation design, PowerPoint and Canva'],
  ['Excel and data', 'Excel, Power BI and data entry'],
]

const STEPS = ['Tələblər mətndən çıxarılır', 'Profillər, CV və LinkedIn idxalları yoxlanılır', 'Portfolio postları və rəylər oxunur', 'Sübutlar çəkilir və sıralanır'] as const

export default function SmartMatch() {
  usePageTitle('Smart Match')
  const db = useDB()
  const { user, role } = useAuth()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [mode, setMode] = useState<Mode>(() => (params.get('mode') === 'work' || params.get('mode') === 'talent' ? (params.get('mode') as Mode) : user && role === 'freelancer' ? 'work' : 'talent'))
  const [text, setText] = useState(params.get('q') ?? '')
  const [submitted, setSubmitted] = useState<string | null>(() => params.get('q') ?? (user && role === 'freelancer' && params.get('mode') !== 'talent' ? '' : null))
  const [added, setAdded] = useState<string[]>([])
  const [removed, setRemoved] = useState<string[]>([])
  const [scanning, setScanning] = useState(() => Boolean(params.get('q')))
  const [compare, setCompare] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  const run = (q?: string) => {
    const value = (q ?? text).trim()
    if (mode === 'talent' && value.length < 3) {
      toast.info('Ehtiyacınızı bir-iki cümlə ilə yazın', 'Məsələn: "Kafem üçün səbət və ödənişi olan onlayn sifariş saytı".')
      return
    }
    if (q !== undefined) setText(q)
    setAdded([])
    setRemoved([])
    setPicked(null)
    setCompare([])
    setSubmitted(value)
    setScanning(true)
    const next = new URLSearchParams()
    next.set('mode', mode)
    if (value) next.set('q', value)
    setParams(next, { replace: true })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    run()
  }
  const switchMode = (m: Mode) => {
    setMode(m)
    setSubmitted(m === 'work' && user ? '' : null)
    setScanning(m === 'work' && Boolean(user))
    setText('')
    setCompare([])
    setPicked(null)
    setParams({ mode: m }, { replace: true })
  }

  /* ---------------- Nəticələr ---------------- */
  const query = useMemo(() => (submitted !== null ? parseQuery(submitted, added, removed) : null), [submitted, added, removed])
  const talents = useMemo(() => (mode === 'talent' && query ? matchTalent(db, query, { excludeId: user?.id }) : []), [db, mode, query, user])
  const services = useMemo(() => (mode === 'talent' && query ? matchServices(db, query, talents) : []), [db, mode, query, talents])
  const narrative = useMemo(() => compareNarrative(talents.slice(0, 3)), [talents])
  const worker = useMemo(() => (mode === 'work' && submitted !== null ? user ?? guestUser(submitted) : null), [mode, submitted, user])
  const works = useMemo(() => (worker ? matchWork(db, worker, submitted ?? '') : []), [db, worker, submitted])
  const counts = useMemo(() => scanCounts(db), [db])
  const myOpenJobs = useMemo(() => (user ? db.jobs.filter((j) => j.clientId === user.id && j.status === 'open') : []), [db, user])

  useEffect(() => {
    if (!scanning) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setScanning(false), reduce ? 50 : 1700)
    return () => clearTimeout(t)
  }, [scanning])
  useEffect(() => {
    if (!scanning && submitted !== null) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [scanning, submitted])

  const autoPick = () => {
    const top = talents[0]
    if (!top) return
    setPicked(top.user.id)
    document.getElementById(`talent-${top.user.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    toast.success(`Tövsiyə: ${fullName(top.user)} — ${top.score.toFixed(1)}%`, 'Son qərar sizindir: profilə, CV-yə və portfolio postlarına baxa bilərsiniz.')
  }
  const toggleCompare = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? [...c.slice(1), id] : [...c, id]))
  const invite = (freelancerId: string, jobId: string) => {
    try {
      inviteToJob(user!.id, freelancerId, jobId, 'Salam! Smart Match sizi elanıma ən uyğun namizədlərdən biri kimi göstərdi.')
      toast.success('Dəvət göndərildi')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const en = getLang() === 'en'
  const examples = mode === 'talent' ? (en ? TALENT_EXAMPLES_EN : TALENT_EXAMPLES) : en ? WORK_EXAMPLES_EN : WORK_EXAMPLES
  const reqIds = new Set(query?.reqs.map((r) => r.id) ?? [])

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-brand-50 via-white to-accent-50">
        <div className="bg-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="page relative py-10 md:py-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 ring-1 ring-brand-100">
              <Sparkles className="size-3.5" aria-hidden /> Smart Match
            </p>
            <h1 className="mt-3 text-balance text-[32px] font-extrabold leading-[1.08] tracking-tight text-ink md:text-[46px]">
              {mode === 'talent' ? (
                <>
                  Ehtiyacını ətraflı yaz —
                  <span className="block bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">ən uyğun insanı sübutlar tapsın.</span>
                </>
              ) : (
                <>
                  Profilindəki sübutlara görə
                  <span className="block bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">sənə uyğun freelance işlər.</span>
                </>
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[16px] text-ink-soft">
              {mode === 'talent'
                ? 'Compass hər freelancerin CV-sini, LinkedIn idxalını, portfolio postlarını, rəylərini və iş təcrübəsini yoxlayır. Pul, reklam və ya sifariş sayı ilə yox — bacarıq və keyfiyyətlə sıralayır.'
                : 'CV, LinkedIn və portfolio postlarından yığılan bacarıqlarına görə açıq işlər uyğunluq faizi ilə sıralanır. Çatmayan bacarıq üçün pulsuz kurs göstərilir.'}
            </p>
          </div>

          <div className="mx-auto mt-6 flex max-w-md justify-center rounded-2xl bg-white/80 p-1 ring-1 ring-line" role="tablist" aria-label="Rejim">
            {(
              [
                ['talent', 'Freelancer tapıram', <Users key="u" className="size-4" />],
                ['work', 'İş axtarıram', <Briefcase key="b" className="size-4" />],
              ] as const
            ).map(([m, label, icon]) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} className={cn('inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition', mode === m ? 'bg-ink text-white shadow-sm' : 'text-ink-soft hover:text-ink')}>
                {icon} {label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mx-auto mt-5 max-w-3xl rounded-3xl border border-line bg-white p-3 shadow-pop">
            <label htmlFor="smart-text" className="sr-only">
              {mode === 'talent' ? 'Nə lazımdır?' : 'Hansı işləri axtarırsınız?'}
            </label>
            <Textarea
              id="smart-text"
              rows={mode === 'talent' ? 4 : 2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
              }}
              placeholder={
                mode === 'talent'
                  ? 'Məsələn: "Kafem üçün onlayn sifariş saytı lazımdır: menyu, səbət, kartla ödəniş, admin panel. Mobil uyğun və sürətli olsun. Büdcə 900 AZN."'
                  : user
                    ? 'İstəsən fokus yaz (məs. "e-ticarət saytları"). Boş qalsa, bütün profilinə görə axtarırıq.'
                    : 'Nə bacardığını yaz: "React və WordPress ilə saytlar hazırlayıram"'
              }
              className="border-0 text-[16px] shadow-none focus:ring-0"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2">
              <div className="flex flex-wrap gap-1.5">
                {examples.map(([label, full]) => (
                  <button key={label} type="button" onClick={() => run(full)} className="rounded-full border border-line bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-brand-300 hover:text-ink">
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <VoiceButton onText={(t) => setText((p) => (p ? `${p} ${t}` : t))} />
                <Button type="submit" size="lg" loading={scanning} icon={!scanning ? <Sparkles className="size-5" /> : undefined}>
                  {mode === 'talent' ? 'Uyğun insanları tap' : 'Uyğun işləri tap'}
                </Button>
              </div>
            </div>
          </form>

          {mode === 'talent' && myOpenJobs.length > 0 && (
            <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Elanlarımdan yoxla:</span>
              {myOpenJobs.slice(0, 3).map((j) => (
                <button key={j.id} type="button" onClick={() => run(`${j.title}. ${j.description} ${j.requirements.map((r) => `${r.label}: ${r.value}`).join('. ')}`)} className="rounded-full bg-white px-3 py-1 font-medium text-brand-700 ring-1 ring-brand-100 hover:ring-brand-300">
                  {j.title}
                </button>
              ))}
            </div>
          )}

          <QuickResults db={db} text={text} hidden={submitted !== null && text.trim() === submitted} />
        </div>
      </section>

      <div ref={resultsRef} className="page scroll-mt-20 py-8">
        {scanning ? (
          <ScanPanel counts={counts} mode={mode} />
        ) : submitted === null ? (
          <HowItWorksStrip counts={counts} />
        ) : mode === 'talent' ? (
          <>
            {query && (
              <RequirementBar
                query={query}
                reqIds={reqIds}
                onRemove={(id) => {
                  setRemoved((r) => [...r, id])
                  setAdded((a) => a.filter((x) => x !== id))
                }}
                onAdd={(id) => {
                  setAdded((a) => [...a, id])
                  setRemoved((r) => r.filter((x) => x !== id))
                }}
              />
            )}
            {talents.length === 0 ? (
              <div className="card mt-6 p-8 text-center">
                <p className="text-lg font-semibold">Tələb tapılmadı və ya uyğun freelancer yoxdur</p>
                <p className="mt-1 text-sm text-muted">Daha ətraflı yazın: hansı iş, hansı alətlər, nə vaxta. Və ya aşağıdakı nümunələrdən birini sınayın.</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold">
                      {talents.length} uyğun freelancer <span className="text-base font-medium text-muted">· sübutlara görə sıralanıb</span>
                    </h2>
                    <Button variant="dark" size="sm" icon={<Zap className="size-4" />} onClick={autoPick}>
                      Vaxtım yoxdur — ən yaxşısını seç
                    </Button>
                  </div>
                  {talents.map((m, i) => (
                    <TalentResult
                      key={m.user.id}
                      m={m}
                      rank={i + 1}
                      picked={picked === m.user.id}
                      inCompare={compare.includes(m.user.id)}
                      onCompare={() => toggleCompare(m.user.id)}
                      jobs={myOpenJobs}
                      onInvite={(jobId) => invite(m.user.id, jobId)}
                    />
                  ))}
                </div>
                <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
                  {narrative.length > 0 && (
                    <section className="card p-5">
                      <h3 className="flex items-center gap-2 font-semibold">
                        <Columns3 className="size-4 text-brand-600" aria-hidden /> Kim nədə önə çıxır
                      </h3>
                      <ul className="mt-3 space-y-3">
                        {narrative.map((n) => {
                          const u = db.users.find((x) => x.id === n.userId)
                          return (
                            <li key={n.userId} className="flex gap-2.5">
                              <Avatar user={u} size={32} />
                              <p className="text-sm">
                                <span className="font-semibold">{fullName(u)}</span>
                                <span className="block text-ink-soft">{n.text}</span>
                              </p>
                            </li>
                          )
                        })}
                      </ul>
                      <Button
                        variant="secondary"
                        size="sm"
                        block
                        className="mt-4"
                        icon={<Columns3 className="size-4" />}
                        onClick={() => {
                          setCompare(talents.slice(0, 3).map((t) => t.user.id))
                          setCompareOpen(true)
                        }}
                      >
                        İlk 3-ü yan-yana müqayisə et
                      </Button>
                    </section>
                  )}
                  {services.length > 0 && (
                    <section className="card p-5">
                      <h3 className="font-semibold">Uyğun hazır xidmətlər</h3>
                      <ul className="mt-3 space-y-2">
                        {services.map(({ service: s, score }) => {
                          const f = db.users.find((u) => u.id === s.freelancerId)
                          return (
                            <li key={s.id}>
                              <Link to={`/services/${s.id}`} className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-canvas">
                                <span className="rounded-lg bg-accent-50 px-2 py-1 text-xs font-bold tabular-nums text-accent-800">{score.toFixed(1)}</span>
                                <span className="min-w-0">
                                  <span className="line-clamp-2 block text-sm font-medium text-ink">{s.title}</span>
                                  <span className="block text-xs text-muted">
                                    {fullName(f)} · {formatMoney(serviceMinPrice(s))}-dan
                                  </span>
                                </span>
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                  )}
                  <HonestyNote />
                </aside>
              </div>
            )}
          </>
        ) : (
          <WorkResults works={works} user={user} worker={worker} focus={submitted ?? ''} onDemo={() => {
            loginDemo('freelancer')
            toast.success('Demo freelancer hesabına keçdiniz')
            switchMode('work')
          }} />
        )}
      </div>

      {compare.length > 0 && !compareOpen && mode === 'talent' && (
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-2.5 text-white shadow-pop">
            <div className="flex -space-x-2">
              {compare.map((id) => (
                <Avatar key={id} user={db.users.find((u) => u.id === id)} size={30} className="ring-2 ring-ink" />
              ))}
            </div>
            <span className="text-sm">{compare.length} seçildi</span>
            <Button size="sm" variant="primary" disabled={compare.length < 2} onClick={() => setCompareOpen(true)} icon={<Columns3 className="size-4" />}>
              Müqayisə et
            </Button>
            <button type="button" onClick={() => setCompare([])} className="rounded-lg p-1 text-white/70 hover:text-white" aria-label="Seçimi təmizlə">
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} list={talents.filter((t) => compare.includes(t.user.id))} onOpenProfile={(id) => nav(`/freelancers/${id}`)} />
    </div>
  )
}

/* ------------------------------------------------------------------ */

function guestUser(text: string): User {
  return {
    id: `__guest:${normalize(text).slice(0, 60)}`,
    firstName: 'Qonaq',
    lastName: '',
    email: '',
    rolePreference: 'freelancer',
    headline: text,
    languages: [],
    skills: [text],
    links: {},
    privacy: { publicProfile: false, cvPublic: false, portfolioPublic: false, linksPublic: false, showDistrict: false },
    verification: { email: 'none', phone: 'none', identity: 'none', payment: 'none', links: 'none' },
    experience: [],
    education: [],
    certificates: [],
    workPreferences: { remote: true, local: true, availability: 'part' },
    demoCredits: 0,
    profileViews: 0,
    createdAt: new Date().toISOString(),
  }
}

function ScanPanel({ counts, mode }: { counts: ReturnType<typeof scanCounts>; mode: Mode }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length, s + 1)), 380)
    return () => clearInterval(t)
  }, [])
  const details = [
    mode === 'talent' ? 'bacarıq, sahə, alət, büdcə və müddət' : 'profil, CV və portfolio bacarıqların',
    `${counts.profiles} profil · ${counts.cvs} CV · ${counts.linkedin} LinkedIn`,
    `${counts.posts} portfolio postu · ${counts.reviews} rəy · ${counts.services} xidmət`,
    mode === 'talent' ? '7 komponentli izah olunan bal' : `${counts.jobs} açıq iş elanı`,
  ]
  return (
    <div className="card mx-auto max-w-2xl p-6" role="status" aria-live="polite">
      <p className="flex items-center gap-2 font-semibold">
        <Sparkles className="size-5 animate-pulse text-brand-600" aria-hidden /> Smart Match işləyir…
      </p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500" style={{ width: `${(step / STEPS.length) * 100}%` }} />
      </div>
      <ol className="mt-5 space-y-3">
        {STEPS.map((s, i) => (
          <li key={s} className={cn('flex items-start gap-3 transition', i < step ? 'opacity-100' : 'opacity-40')}>
            <span className={cn('mt-0.5 flex size-6 items-center justify-center rounded-full text-xs font-bold', i < step ? 'bg-accent-500 text-white' : 'bg-canvas text-muted')}>{i < step ? <Check className="size-3.5" /> : i + 1}</span>
            <span>
              <span className="block text-sm font-medium text-ink">{s}</span>
              <span className="block text-xs text-muted">{details[i]}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function HowItWorksStrip({ counts }: { counts: ReturnType<typeof scanCounts> }) {
  const items = [
    { icon: <Wand2 className="size-5" />, t: 'Tələbi yazırsan', d: 'Sərbəst mətn: iş, alətlər, büdcə, müddət. Sistem bacarıq və sahələri özü çıxarır.' },
    { icon: <ShieldCheck className="size-5" />, t: 'Sübutlar yoxlanılır', d: `${counts.profiles} profil, ${counts.cvs} CV, ${counts.linkedin} LinkedIn, ${counts.posts} portfolio postu və ${counts.reviews} rəy.` },
    { icon: <Columns3 className="size-5" />, t: 'İzahlı müqayisə', d: 'Hər bal 7 komponentə bölünür; namizədləri yan-yana müqayisə edir və ya ən yaxşısını bir kliklə seçirsən.' },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((x, i) => (
        <div key={x.t} className="card p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">{x.icon}</span>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-muted">Addım {i + 1}</p>
          <p className="font-semibold">{x.t}</p>
          <p className="mt-1 text-sm text-ink-soft">{x.d}</p>
        </div>
      ))}
    </div>
  )
}

function HonestyNote() {
  return (
    <p className="rounded-2xl bg-canvas p-4 text-xs leading-relaxed text-muted">
      <ShieldCheck className="mb-1 inline size-4 text-accent-600" aria-hidden /> Sıralamada pul, reklam və sifariş sayı tək başına üstünlük vermir. Yeni hesab da güclü CV və LinkedIn ilə önə çıxa bilər.
      <span className="mt-1 block">Demo: hesablama brauzerdə, açıq qaydalar əsasında aparılır — AI modeli çağırılmır.</span>
    </p>
  )
}

function RequirementBar({ query, reqIds, onRemove, onAdd }: { query: ReturnType<typeof parseQuery>; reqIds: Set<string>; onRemove: (id: string) => void; onAdd: (id: string) => void }) {
  const [adding, setAdding] = useState('')
  const options = TERMS.filter((t) => !reqIds.has(t.id))
  const add = () => {
    const n = normalize(adding.trim())
    const t = options.find((o) => normalize(o.label) === n) ?? options.find((o) => normalize(o.label).startsWith(n) || o.aliases.some((a) => a === n))
    if (t) {
      onAdd(t.id)
      setAdding('')
    } else toast.info('Bu tələb lüğətdə tapılmadı', 'Siyahıdan seçin və ya başqa sözlə yazın.')
  }
  return (
    <section className="card p-4" aria-label="Çıxarılan tələblər">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-ink">Çıxarılan tələblər:</span>
        {query.reqs.map((r) => (
          <span key={r.id} className={cn('inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm font-medium', r.kind === 'domain' ? 'bg-brand-600 text-white' : r.kind === 'tool' ? 'bg-ink text-white' : 'bg-brand-50 text-brand-800')}>
            {r.label}
            <button type="button" onClick={() => onRemove(r.id)} className="rounded-full p-0.5 opacity-70 hover:opacity-100" aria-label={`${r.label} tələbini sil`}>
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        {query.budget && <Badge tone="success">Büdcə: {formatMoney(query.budget)}</Badge>}
        {query.days && <Badge tone="neutral" icon={<Timer className="size-3.5" />}>{query.days} gün</Badge>}
        {query.city && <Badge tone="neutral">{query.city}</Badge>}
        <form
          className="ml-auto flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <input list="smart-terms" value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="Tələb əlavə et…" className="field h-9 w-44 text-sm" aria-label="Tələb əlavə et" />
          <datalist id="smart-terms">
            {options.map((o) => (
              <option key={o.id} value={o.label} />
            ))}
          </datalist>
          <Button type="submit" size="sm" variant="secondary" icon={<Plus className="size-4" />} aria-label="Əlavə et" />
        </form>
      </div>
      <p className="mt-2 text-xs text-muted">Tələbi silin və ya əlavə edin — sıralama dərhal yenilənir.</p>
    </section>
  )
}

function TalentResult({ m, rank, picked, inCompare, onCompare, jobs, onInvite }: { m: TalentMatch; rank: number; picked: boolean; inCompare: boolean; onCompare: () => void; jobs: DB['jobs']; onInvite: (jobId: string) => void }) {
  const [open, setOpen] = useState(rank === 1)
  const evidence = useMemo(() => {
    const seen = new Set<string>()
    return m.hits
      .flatMap((h) => h.evidence)
      .sort((a, b) => b.strength - a.strength)
      .filter((e) => {
        const k = `${e.source}:${e.title}`
        if (seen.has(k)) return false
        seen.add(k)
        return true
      })
  }, [m])
  return (
    <article id={`talent-${m.user.id}`} className={cn('card relative overflow-hidden p-5 transition', picked && 'ring-2 ring-accent-500', rank === 1 && !picked && 'ring-1 ring-brand-200')}>
      {(rank === 1 || picked) && (
        <span className="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-r from-brand-600 to-accent-600 px-3 py-1 text-xs font-bold text-white">{picked ? 'Sizin seçiminiz' : 'Ən uyğun'}</span>
      )}
      <div className="flex flex-wrap items-start gap-4">
        <ScoreRing score={m.score} size={84} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-muted">#{rank}</span>
            <Link to={`/freelancers/${m.user.id}`} className="text-lg font-bold text-ink hover:text-brand-700">
              {fullName(m.user)}
            </Link>
            {m.user.city && <span className="text-sm text-muted">· {m.user.city}</span>}
          </div>
          {m.user.headline && <p className="text-sm text-ink-soft">{m.user.headline}</p>}
          <div className="mt-2">
            <ProofBadges match={m} />
          </div>
          {m.highlights.length > 0 && <p className="mt-2 text-sm font-medium text-ink">{m.highlights.join(' · ')}</p>}
        </div>
      </div>
      <div className="mt-4">
        <ReqChips match={m} />
      </div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
        Niyə {m.score.toFixed(1)}%? <ChevronDown className={cn('size-4 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-3 grid gap-5 border-t border-line pt-4 md:grid-cols-2">
          <PartBars parts={m.parts} compact />
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Sübutlar</p>
            {evidence.length ? <EvidenceList items={evidence} max={5} /> : <p className="text-sm text-muted">Birbaşa sübut tapılmadı.</p>}
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <LinkButton to={`/freelancers/${m.user.id}`} size="sm" variant="secondary" icon={<UserRound className="size-4" />}>
          Profil, CV və portfolio
        </LinkButton>
        <Button size="sm" variant={inCompare ? 'success' : 'outline'} onClick={onCompare} icon={inCompare ? <Check className="size-4" /> : <Columns3 className="size-4" />}>
          {inCompare ? 'Müqayisədə' : 'Müqayisəyə əlavə et'}
        </Button>
        {jobs.length > 0 ? (
          <InviteMenu jobs={jobs} onInvite={onInvite} />
        ) : (
          <LinkButton to="/jobs/new" size="sm" variant="ghost" iconRight={<ArrowRight className="size-4" />}>
            Elan yarat və dəvət et
          </LinkButton>
        )}
      </div>
    </article>
  )
}

function InviteMenu({ jobs, onInvite }: { jobs: DB['jobs']; onInvite: (jobId: string) => void }) {
  const [open, setOpen] = useState(false)
  if (jobs.length === 1)
    return (
      <Button size="sm" variant="ghost" icon={<Send className="size-4" />} onClick={() => onInvite(jobs[0].id)}>
        Elanıma dəvət et
      </Button>
    )
  return (
    <div className="relative">
      <Button size="sm" variant="ghost" icon={<Send className="size-4" />} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        Elanıma dəvət et
      </Button>
      {open && (
        <div className="absolute left-0 top-10 z-20 w-72 rounded-2xl border border-line bg-white p-1.5 shadow-pop">
          {jobs.map((j) => (
            <button
              key={j.id}
              type="button"
              onClick={() => {
                onInvite(j.id)
                setOpen(false)
              }}
              className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-canvas"
            >
              {j.title}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function WorkResults({ works, user, worker, focus, onDemo }: { works: WorkMatch[]; user: User | null; worker: User | null; focus: string; onDemo: () => void }) {
  if (!worker)
    return (
      <div className="card mx-auto max-w-2xl p-6 text-center">
        <p className="text-lg font-semibold">Uyğun işləri görmək üçün bacarığını yaz və ya demo freelancer kimi sına</p>
        <p className="mt-1 text-sm text-muted">Hesabın varsa, Compass CV, LinkedIn və portfolio postlarından bacarıqlarını özü götürür.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button onClick={onDemo} icon={<Sparkles className="size-4" />}>
            Demo freelancer kimi sına
          </Button>
          <LinkButton to="/register" variant="secondary">
            Qeydiyyatdan keç
          </LinkButton>
        </div>
      </div>
    )
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <h2 className="text-xl font-bold">
          {works.length} uyğun iş {focus && <span className="text-base font-medium text-muted">· fokus: “{focus}”</span>}
        </h2>
        {works.length === 0 && (
          <div className="card p-6 text-center text-sm text-muted">
            Uyğun açıq iş tapılmadı. Profilinə CV, LinkedIn PDF və portfolio postu əlavə et — uyğunluq artacaq.
          </div>
        )}
        {works.map((w) => {
          const sub = getSubcategory(w.job.subcategoryId)
          return (
            <article key={w.job.id} className="card p-5">
              <div className="flex flex-wrap items-start gap-4">
                <ScoreRing score={w.score} size={76} />
                <div className="min-w-0 flex-1">
                  <Link to={`/jobs/${w.job.id}`} className="text-lg font-bold text-ink hover:text-brand-700">
                    {w.job.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {sub ? `${sub.category.name} · ${sub.sub.name}` : ''} · {formatMoney(w.job.budget)} sabit büdcə
                  </p>
                  <div className="mt-3">
                    <ReqChips match={w.match} />
                  </div>
                  {w.gaps.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {w.gaps.slice(0, 2).map((g) => (
                        <Link key={g.label} to={g.link} className="inline-flex items-center gap-1.5 rounded-xl bg-warn-soft px-3 py-1.5 text-xs font-medium text-ink hover:underline">
                          <GraduationCap className="size-4 text-warn" aria-hidden /> {g.label} çatmır — {g.course ? `pulsuz kurs: ${g.course}` : 'Akademiyaya bax'}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <LinkButton to={`/jobs/${w.job.id}`} size="sm" iconRight={<ArrowRight className="size-4" />}>
                  Müraciət et
                </LinkButton>
              </div>
            </article>
          )
        })}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        {user ? (
          <section className="card p-5">
            <h3 className="font-semibold">Bacarıqların haradan gəlir</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center justify-between gap-2">
                <span>CV</span>
                <span className="font-semibold">{user.cv?.rawText ? '✓' : '—'}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <LinkedInMark /> LinkedIn
                </span>
                <span className="font-semibold">{user.links.linkedin || user.cv?.source.startsWith('linkedin') ? '✓' : '—'}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Bacarıqlar</span>
                <span className="font-semibold">{user.skills.length}</span>
              </li>
            </ul>
            <div className="mt-4 grid gap-2">
              <LinkButton to="/settings?tab=cv" size="sm" variant="secondary">
                CV / LinkedIn idxal et
              </LinkButton>
              <LinkButton to="/settings?tab=portfolio" size="sm" variant="secondary">
                Portfolio postu paylaş
              </LinkButton>
              <LinkButton to="/start" size="sm" variant="ghost">
                Bacarığından hazır xidmət yarat
              </LinkButton>
            </div>
          </section>
        ) : (
          <section className="card p-5 text-sm text-ink-soft">
            Bu nəticələr yalnız yazdığın mətnə görədir. Qeydiyyatdan keçib CV, LinkedIn və portfolio əlavə etsən, uyğunluq daha dəqiq olur.
          </section>
        )}
        <HonestyNote />
      </aside>
    </div>
  )
}

function QuickResults({ db, text, hidden }: { db: DB; text: string; hidden: boolean }) {
  const [q, setQ] = useState(text)
  useEffect(() => {
    const t = setTimeout(() => setQ(text), 250)
    return () => clearTimeout(t)
  }, [text])
  const res = useMemo(() => {
    const query = q.trim()
    if (query.length < 2) return null
    const n = normalize(query)
    const words = n.split(/\s+/).filter((w) => w.length >= 3)
    // Əvvəl bacarıq lüğəti ilə (məs. "veb sayt" → Veb sayt), tapılmasa söz başlanğıcına görə axtarılır
    const ids = termsOf(query)
    const wordRe = words.map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
    const hit = (s: string) => (ids.size ? [...termsOf(s)].some((id) => ids.has(id)) : wordRe.some((re) => re.test(normalize(s))))
    const subName = (id?: string) => getSubcategory(id)?.sub.name ?? ''
    const services = db.services
      .filter((s) => s.status === 'active' && hit(`${s.title}. ${s.tags.join(', ')}. ${subName(s.subcategoryId)}`))
      .map((s) => ({ s, r: serviceMatchesQuery(s, db.users.find((u) => u.id === s.freelancerId), query) + s.views / 1000 }))
      .sort((a, b) => b.r - a.r)
      .slice(0, 6)
    const jobs = db.jobs.filter((j) => j.status === 'open' && hit(`${j.title}. ${subName(j.subcategoryId)}`)).slice(0, 6)
    const people = db.users.filter((u) => u.rolePreference !== 'client' && hit(`${u.headline ?? ''}. ${u.skills.join(', ')}`)).slice(0, 6)
    return { services, jobs, people }
  }, [db, q])
  if (hidden || !res || (!res.services.length && !res.jobs.length && !res.people.length)) return null
  return (
    <div className="mx-auto mt-4 max-w-3xl rounded-2xl border border-line bg-white/90 p-4 text-left shadow-card">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
        <Search className="size-3.5" aria-hidden /> Sürətli nəticələr
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <QuickCol title="Xidmətlər" items={res.services.map(({ s }) => ({ to: `/services/${s.id}`, label: s.title }))} />
        <QuickCol title="Freelancerlər" items={res.people.map((u) => ({ to: `/freelancers/${u.id}`, label: `${fullName(u)}${u.headline ? ` — ${u.headline}` : ''}` }))} />
        <QuickCol title="İş elanları" items={res.jobs.map((j) => ({ to: `/jobs/${j.id}`, label: j.title }))} />
      </div>
    </div>
  )
}

function QuickCol({ title, items }: { title: string; items: Array<{ to: string; label: string }> }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-ink-soft">{title}</p>
      {items.length ? (
        <ul className="space-y-1">
          {items.map((i) => (
            <li key={i.to}>
              <Link to={i.to} className="line-clamp-1 text-sm text-brand-700 hover:underline">
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted">—</p>
      )}
    </div>
  )
}
