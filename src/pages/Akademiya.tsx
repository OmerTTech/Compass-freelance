import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Award, BookOpen, Check, CheckCircle2, Clock, GraduationCap, ListChecks, Rocket, Sparkles } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { Badge, EmptyState, Notice, ProgressBar } from '@/components/ui/Display'
import { Chip } from '@/components/ui/Form'
import { toast } from '@/components/ui/Toast'
import { getSubcategory } from '@/config/categories'
import { COURSE_GROUPS, COURSES, courseById, type Course } from '@/data/courses'
import { usePageTitle } from '@/hooks/usePageTitle'
import { marketRange } from '@/lib/onboarding'
import { skillById } from '@/lib/skills'
import { cn } from '@/lib/utils'
import { markLesson, submitQuiz } from '@/store/actions2'
import { useAuth, useDB } from '@/store/hooks'
import type { CourseProgress, DB } from '@/types'

function progressOf(c: Course, p?: CourseProgress): number {
  if (!p) return 0
  const steps = c.lessons.length + 1
  return Math.min(1, (p.lessons.filter((l) => c.lessons.some((x) => x.id === l)).length + (p.quizPassed ? 1 : 0)) / steps)
}

function priceHint(db: DB, c: Course): string {
  if (c.id === 'customer-support') return '300–700 AZN/ay (vakansiya)'
  const def = c.skillId ? skillById(c.skillId) : undefined
  const [lo, hi] = marketRange(db, c.subcategoryId, def?.price ?? [10, 40])
  return `${lo}–${hi} AZN`
}

/* ───────────────────────── Kataloq ───────────────────────── */

export default function Akademiya() {
  usePageTitle('Compass Akademiya')
  const db = useDB()
  const { user } = useAuth()
  const [group, setGroup] = useState<Course['group'] | 'all'>('all')
  const progress = user?.extras?.academy ?? {}
  const list = COURSES.filter((c) => group === 'all' || c.group === group)
  const done = COURSES.filter((c) => progress[c.id]?.completedAt).length
  const recommended = useMemo(() => {
    if (!user) return [] as Course[]
    const mine = new Set(user.skills.map((s) => s.toLowerCase()))
    // Vakansiyaların tez-tez istədiyi, amma istifadəçidə olmayan bacarıqlar
    const demand = new Map<string, number>()
    for (const v of db.vacancies) for (const s of v.skills) demand.set(s, (demand.get(s) ?? 0) + 1)
    return COURSES.filter((c) => !progress[c.id]?.completedAt && c.skillId && !mine.has((skillById(c.skillId)?.name ?? '').toLowerCase()))
      .sort((a, b) => (demand.get(b.skillId!) ?? 0) - (demand.get(a.skillId!) ?? 0))
      .slice(0, 3)
  }, [db, user]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page py-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600 p-6 text-white sm:p-10">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <GraduationCap className="size-4" /> Compass Akademiya · pulsuz
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Öyrən → dərhal təklif et</h1>
          <p className="mt-3 text-white/85">
            30–60 dəqiqəlik mini-kurslar: hər kursun sonunda kiçik praktiki tapşırıq və test var. Tamamlayanda bacarıq profilinizə düşür və həmin sahədə xidmət yaratmağa bir klik qalır.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-xl bg-white/15 px-3 py-2">{COURSES.length} kurs</span>
            <span className="rounded-xl bg-white/15 px-3 py-2">Hamısı Azərbaycan dilində</span>
            {user && <span className="rounded-xl bg-white/15 px-3 py-2">Tamamladığınız: {done}</span>}
          </div>
        </div>
        <BookOpen className="pointer-events-none absolute -bottom-6 -right-6 size-48 text-white/10" aria-hidden />
      </section>

      {recommended.length > 0 && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="size-5 text-brand-600" /> Sizə tövsiyə — vakansiyalarda tələb olunan bacarıqlar
          </h2>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {recommended.map((c) => (
              <CourseCard key={c.id} c={c} db={db} p={progress[c.id]} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Kurs qrupları">
        <Chip active={group === 'all'} onClick={() => setGroup('all')}>
          Hamısı
        </Chip>
        {COURSE_GROUPS.map((g) => (
          <Chip key={g} active={group === g} onClick={() => setGroup(g)} count={COURSES.filter((c) => c.group === g).length}>
            {g}
          </Chip>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <CourseCard key={c.id} c={c} db={db} p={progress[c.id]} />
        ))}
      </div>
      {!user && (
        <Notice tone="info" className="mt-6" title="İrəliləyişi saxlamaq üçün daxil olun">
          Dərsləri hamı oxuya bilər. Tamamlanan dərslər, test və profilə əlavə olunan bacarıq üçün <Link to="/register?next=/akademiya" className="font-semibold underline">qeydiyyatdan keçin</Link>.
        </Notice>
      )}
    </div>
  )
}

function CourseCard({ c, db, p }: { c: Course; db: DB; p?: CourseProgress }) {
  const pr = progressOf(c, p)
  return (
    <Link to={`/akademiya/${c.id}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="brand">{c.group}</Badge>
        {p?.completedAt ? (
          <Badge tone="success" icon={<CheckCircle2 className="size-3.5" />}>
            Tamamlanıb
          </Badge>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Clock className="size-3.5" /> {c.minutes} dəq
          </span>
        )}
      </div>
      <p className="mt-3 font-semibold leading-snug text-ink group-hover:text-brand-700">{c.title}</p>
      <p className="mt-1.5 flex-1 text-sm text-muted">{c.outcome}</p>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-muted">
          Bazar: <b className="text-ink-soft">{priceHint(db, c)}</b>
        </span>
        <span className="text-muted">{c.lessons.length} dərs + test</span>
      </div>
      {pr > 0 && <ProgressBar value={pr} tone={p?.completedAt ? 'success' : 'brand'} className="mt-3" label={`${Math.round(pr * 100)}%`} />}
    </Link>
  )
}

/* ───────────────────────── Kurs ───────────────────────── */

export function AkademiyaCourse() {
  const { id = '' } = useParams()
  const course = courseById(id)
  usePageTitle(course?.title ?? 'Kurs')
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()
  const [open, setOpen] = useState<string | null>(course?.lessons[0]?.id ?? null)
  const [answers, setAnswers] = useState<number[]>([])
  const [result, setResult] = useState<{ correct: number; total: number; passed: boolean } | null>(null)

  if (!course) {
    return (
      <div className="page py-16">
        <EmptyState title="Kurs tapılmadı" action={<LinkButton to="/akademiya">Akademiyaya qayıt</LinkButton>} />
      </div>
    )
  }
  const p = user?.extras?.academy?.[course.id]
  const pr = progressOf(course, p)
  const sub = getSubcategory(course.subcategoryId)
  const needLogin = () => nav(`/login?next=${encodeURIComponent(`/akademiya/${course.id}`)}`)

  const toggleLesson = (lid: string) => {
    if (!user) return needLogin()
    const done = !p?.lessons.includes(lid)
    markLesson(user.id, course.id, lid, done)
    if (done) {
      const idx = course.lessons.findIndex((l) => l.id === lid)
      setOpen(course.lessons[idx + 1]?.id ?? 'quiz')
    }
  }

  const sendQuiz = () => {
    if (!user) return needLogin()
    if (answers.filter((a) => a !== undefined).length < course.quiz.length) return toast.info('Bütün suallara cavab verin')
    const r = submitQuiz(user.id, course.id, answers)
    setResult(r)
    if (r.passed) toast.success('Test keçildi!', 'Dərsləri də tamamlayın — kurs profilinizə düşəcək.')
    else toast.info(`${r.correct} / ${r.total} düzgün`, 'Səhv sualları yenidən nəzərdən keçirin.')
  }

  return (
    <div className="page max-w-4xl py-8">
      <Link to="/akademiya" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Akademiya
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <Badge tone="brand">{course.group}</Badge>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h1>
          <p className="mt-2 text-muted">{course.outcome}.</p>
          <p className="mt-2 flex flex-wrap gap-3 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-4 text-brand-600" /> {course.minutes} dəqiqə
            </span>
            <span className="inline-flex items-center gap-1">
              <ListChecks className="size-4 text-brand-600" /> {course.lessons.length} dərs, tapşırıq və test
            </span>
            <span>Bazar qiyməti: {priceHint(db, course)}</span>
          </p>
        </div>
        {user && (
          <div className="w-full max-w-[220px]">
            <ProgressBar value={pr} tone={p?.completedAt ? 'success' : 'brand'} label={`İrəliləyiş: ${Math.round(pr * 100)}%`} />
          </div>
        )}
      </div>

      {p?.completedAt && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-accent-200 bg-accent-50 p-5">
          <p className="flex items-center gap-2 font-semibold text-accent-800">
            <Award className="size-5" /> Kurs tamamlandı — bacarıq və kurs profilinizə əlavə edildi
          </p>
          <p className="mt-1 text-sm text-ink-soft">İndi bu bacarığı təklifə çevirin: {sub?.sub.name} kateqoriyasında xidmət yaradın.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <LinkButton to={`/services/new?sub=${course.subcategoryId}`} icon={<Rocket className="size-4" />}>
              Xidmət yarat
            </LinkButton>
            <LinkButton to={`/jobs?cat=${sub?.category.id ?? ''}`} variant="secondary">
              Bu sahədə açıq işlər
            </LinkButton>
          </div>
        </section>
      )}

      <section className="mt-6 space-y-3">
        {course.lessons.map((l, i) => {
          const done = Boolean(p?.lessons.includes(l.id))
          const isOpen = open === l.id
          return (
            <div key={l.id} className={cn('card overflow-hidden', isOpen && 'border-brand-200')}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.id)} className="flex w-full items-center gap-3 p-4 text-left">
                <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold', done ? 'bg-accent-500 text-white' : 'bg-brand-50 text-brand-700')}>{done ? <Check className="size-4" /> : i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{l.title}</span>
                  <span className="text-xs text-muted">{l.minutes} dəqiqə</span>
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-line px-4 pb-4 pt-3">
                  <ul className="space-y-2">
                    {l.points.map((pt) => (
                      <li key={pt} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-500" /> {pt}
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-4" size="sm" variant={done ? 'secondary' : 'primary'} onClick={() => toggleLesson(l.id)} icon={done ? undefined : <Check className="size-4" />}>
                    {done ? 'Tamamlanmamış et' : 'Dərsi tamamladım'}
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </section>

      <section className="card mt-6 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <ListChecks className="size-5 text-brand-600" /> Praktiki tapşırıq: {course.task.title}
        </h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {course.task.steps.map((s, i) => (
            <li key={s} className="rounded-xl bg-canvas p-3 text-sm text-ink-soft">
              <b className="text-ink">{i + 1}.</b> {s}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">Nəticəni portfolioya əlavə edin — müştərilər üçün ilk nümunəniz olacaq.</p>
      </section>

      <section id="quiz" className="card mt-6 p-5">
        <h2 className="font-semibold">Test ({course.quiz.length} sual)</h2>
        {p?.quizPassed ? (
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-accent-700">
            <CheckCircle2 className="size-4" /> Test keçilib
          </p>
        ) : (
          <div className="mt-3 space-y-4">
            {course.quiz.map((q, qi) => (
              <fieldset key={q.q}>
                <legend className="text-sm font-semibold">
                  {qi + 1}. {q.q}
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {q.options.map((o, oi) => {
                    const chosen = answers[qi] === oi
                    const wrong = result && !result.passed && chosen && oi !== q.answer
                    return (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => {
                          const next = [...answers]
                          next[qi] = oi
                          setAnswers(next)
                          setResult(null)
                        }}
                        className={cn('rounded-xl border p-3 text-left text-sm transition', chosen ? 'border-brand-500 bg-brand-50 font-medium' : 'border-line hover:border-brand-300', wrong && 'border-danger bg-danger-soft')}
                      >
                        {o}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={sendQuiz} iconRight={<ArrowRight className="size-4" />}>
                Cavabları yoxla
              </Button>
              {result && !result.passed && <span className="text-sm text-danger">{result.correct} / {result.total} düzgün — qırmızı cavabları dəyişin.</span>}
            </div>
          </div>
        )}
      </section>
      {!user && (
        <Notice tone="info" className="mt-6">
          İrəliləyişi saxlamaq üçün <Link to={`/login?next=/akademiya/${course.id}`} className="font-semibold underline">daxil olun</Link>.
        </Notice>
      )}
    </div>
  )
}
