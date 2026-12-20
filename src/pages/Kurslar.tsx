import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Award, Check, CheckCircle2, Clock, Globe, GraduationCap, ListChecks, Lock, Pause, Play,
  Rocket, Search, ShieldCheck, SkipBack, SkipForward, Sparkles, Star, Users, X,
} from 'lucide-react'
import { CoverArt } from '@/components/art/CoverArt'
import { Button, LinkButton } from '@/components/ui/Button'
import { Badge, EmptyState, Notice, ProgressBar } from '@/components/ui/Display'
import { Chip, Input } from '@/components/ui/Form'
import { Modal } from '@/components/ui/Overlay'
import { errorMessage, toast } from '@/components/ui/Toast'
import { getSubcategory } from '@/config/categories'
import { COURSE_GROUPS, COURSES, courseById, isPaid, type Course } from '@/data/courses'
import { usePageTitle } from '@/hooks/usePageTitle'
import { tr } from '@/i18n/lang'
import { recommendCourses, type CourseRec } from '@/lib/courseRecs'
import { SOURCE_LABEL } from '@/lib/smartmatch'
import { skillById } from '@/lib/skills'
import { cn, normalize } from '@/lib/utils'
import { markLesson, purchaseCourse, submitQuiz } from '@/store/actions2'
import { useAuth, useDB } from '@/store/hooks'
import type { CourseProgress } from '@/types'

/* ───────────────────────── Köməkçilər ───────────────────────── */

const themeOf = (c: Course) => getSubcategory(c.subcategoryId)?.sub.artTheme ?? 'marketing'
const seedOf = (c: Course) => [...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0)

function progressOf(c: Course, p?: CourseProgress): number {
  if (!p) return 0
  const steps = c.lessons.length + 1
  return Math.min(1, (p.lessons.filter((l) => c.lessons.some((x) => x.id === l)).length + (p.quizPassed ? 1 : 0)) / steps)
}

const unlocked = (c: Course, p?: CourseProgress) => !isPaid(c) || Boolean(p?.purchasedAt)

function PriceTag({ c, p, className }: { c: Course; p?: CourseProgress; className?: string }) {
  if (!isPaid(c)) return <span className={cn('font-bold text-accent-700', className)}>{tr('Pulsuz', 'Free')}</span>
  if (p?.purchasedAt) return <span className={cn('inline-flex items-center gap-1 font-semibold text-accent-700', className)}><Check className="size-4" /> {tr('Alınıb', 'Purchased')}</span>
  return <span className={cn('font-bold text-ink', className)}>{c.price} AZN</span>
}

function LangBadge({ c }: { c: Course }) {
  return (
    <span translate="no" className="notranslate inline-flex items-center gap-1 rounded-md bg-ink/75 px-1.5 py-0.5 text-[11px] font-bold text-white">
      <Globe className="size-3" /> {c.lang === 'az' ? 'AZ' : 'EN'}
    </span>
  )
}

function Rating({ c }: { c: Course }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted">
      <Star className="size-3.5 fill-amber-400 text-amber-400" /> <b className="text-ink-soft">{c.rating.toFixed(1)}</b>
      <span>· {c.students.toLocaleString('en-US')} {tr('tələbə', 'learners')}</span>
    </span>
  )
}

/* ───────────────────────── Kataloq ───────────────────────── */

type PriceFilter = 'all' | 'free' | 'paid'
type LangFilter = 'all' | 'az' | 'en'

export default function Kurslar() {
  usePageTitle(tr('Kurslar', 'Courses'))
  const db = useDB()
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [price, setPrice] = useState<PriceFilter>('all')
  const [lang, setLang] = useState<LangFilter>('all')
  const [group, setGroup] = useState<Course['group'] | 'all'>('all')
  const progress = user?.extras?.academy ?? {}
  const recs = useMemo(() => (user ? recommendCourses(db, user, 6) : []), [db, user])
  const recScore = new Map(recs.map((r) => [r.course.id, r.score]))

  const list = COURSES.filter((c) => {
    if (price === 'free' && isPaid(c)) return false
    if (price === 'paid' && !isPaid(c)) return false
    if (lang !== 'all' && c.lang !== lang) return false
    if (group !== 'all' && c.group !== group) return false
    if (q.trim()) {
      const n = normalize(q)
      const hay = normalize(`${c.title} ${c.outcome} ${c.group} ${c.skillId ? skillById(c.skillId)?.name ?? '' : ''} ${c.instructor}`)
      if (!n.split(/\s+/).every((w) => hay.includes(w))) return false
    }
    return true
  }).sort((a, b) => (recScore.get(b.id) ?? 0) - (recScore.get(a.id) ?? 0) || b.students - a.students)

  const freeCount = COURSES.filter((c) => !isPaid(c)).length
  const enCount = COURSES.filter((c) => c.lang === 'en').length
  const done = COURSES.filter((c) => progress[c.id]?.completedAt).length

  return (
    <div className="page py-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1B3A] via-brand-700 to-accent-600 p-6 text-white sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <GraduationCap className="size-4" /> Compass {tr('Kurslar', 'Courses')}
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{tr('1 video, 1 quiz — bacarıq profilində', '1 video, 1 quiz — the skill is on your profile')}</h1>
          <p className="mt-3 text-white/85">
            {tr(
              'Mini-kurslar: qısa video dərs, praktiki tapşırıq və quiz. Keçən kimi bacarıq profilinə düşür və həmin sahədə xidmət yaratmağa bir klik qalır. Pullu kurslarda fraqman pulsuzdur.',
              'Mini-courses: a short video lesson, a practical task and a quiz. Pass it and the skill lands on your profile — one click from offering it as a service. Paid courses have a free trailer.',
            )}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className="rounded-xl bg-white/15 px-3 py-2">{COURSES.length} {tr('kurs', 'courses')}</span>
            <span className="rounded-xl bg-white/15 px-3 py-2">{freeCount} {tr('pulsuz', 'free')} · {COURSES.length - freeCount} {tr('pullu', 'paid')}</span>
            <span className="rounded-xl bg-white/15 px-3 py-2">AZ · EN ({enCount})</span>
            {user && <span className="rounded-xl bg-white/15 px-3 py-2">{tr('Tamamladığın', 'Completed')}: {done}</span>}
          </div>
        </div>
        <svg viewBox="0 0 48 48" className="pointer-events-none absolute -right-8 -top-6 size-64 opacity-20 sm:size-80" aria-hidden>
          <circle cx="24" cy="24" r="19.5" fill="none" stroke="#fff" strokeWidth="3" />
          <polygon points="33.9,14.1 26.9,26.9 21.1,21.1" fill="#04D492" />
          <polygon points="14.1,33.9 26.9,26.9 21.1,21.1" fill="#fff" />
        </svg>
      </section>

      {/* Tövsiyələr */}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="size-5 text-brand-600" /> {tr('Sənin profilinə görə tövsiyə olunan kurslar', 'Courses recommended for your profile')}
          </h2>
          <p className="text-xs text-muted">{tr('CV, LinkedIn, portfolio postları və tamamlanmış işlərə görə · qaydalara əsaslanır, AI modeli çağırılmır', 'Based on your CV, LinkedIn, portfolio posts and completed work · rule-based, no AI model is called')}</p>
        </div>
        {!user ? (
          <Notice tone="info" className="mt-3" title={tr('Tövsiyələri görmək üçün daxil ol', 'Sign in to see recommendations')}>
            {tr('Profilindəki bacarıqlara uyğun kursları göstərəcəyik.', 'We will show courses that fit the skills on your profile.')}{' '}
            <Link to="/login?next=/kurslar" className="font-semibold underline">{tr('Daxil ol', 'Sign in')}</Link>
          </Notice>
        ) : recs.length === 0 ? (
          <Notice tone="info" className="mt-3" title={tr('Profilində hələ sübut azdır', 'Your profile has little evidence yet')}>
            {tr('CV və ya LinkedIn PDF yüklə, portfolio postu əlavə et — tövsiyələr dəqiqləşəcək.', 'Upload a CV or LinkedIn PDF and add a portfolio post — recommendations will get sharper.')}{' '}
            <Link to="/settings?tab=cv" className="font-semibold underline">{tr('CV və LinkedIn', 'CV and LinkedIn')}</Link>
          </Notice>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recs.map((r) => (
              <CourseCard key={r.course.id} c={r.course} p={progress[r.course.id]} rec={r} />
            ))}
          </div>
        )}
      </section>

      {/* Filtrlər */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold">{tr('Bütün kurslar', 'All courses')}</h2>
        <div className="mt-3 grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-card lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Kurs, bacarıq və ya müəllim axtar…', 'Search courses, skills or instructors…')} leading={<Search className="size-4" />} aria-label={tr('Kurs axtar', 'Search courses')} />
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={tr('Qiymət', 'Price')}>
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">{tr('Qiymət', 'Price')}</span>
            {(['all', 'free', 'paid'] as const).map((v) => (
              <Chip key={v} active={price === v} onClick={() => setPrice(v)}>
                {v === 'all' ? tr('Hamısı', 'All') : v === 'free' ? tr('Pulsuz', 'Free') : tr('Pullu', 'Paid')}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={tr('Kursun dili', 'Course language')}>
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">{tr('Dil', 'Language')}</span>
            {(['all', 'az', 'en'] as const).map((v) => (
              <Chip key={v} active={lang === v} onClick={() => setLang(v)}>
                {v === 'all' ? tr('Hamısı', 'All') : v === 'az' ? 'Azərbaycanca' : 'English'}
              </Chip>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={tr('Sahələr', 'Fields')}>
          <Chip active={group === 'all'} onClick={() => setGroup('all')}>
            {tr('Bütün sahələr', 'All fields')}
          </Chip>
          {COURSE_GROUPS.map((g) => (
            <Chip key={g} active={group === g} onClick={() => setGroup(g)} count={COURSES.filter((c) => c.group === g).length}>
              {g}
            </Chip>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          {list.length} {tr('kurs tapıldı', 'courses found')}
        </p>
        {list.length ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((c) => (
              <CourseCard key={c.id} c={c} p={progress[c.id]} />
            ))}
          </div>
        ) : (
          <EmptyState className="mt-4" title={tr('Bu filtrlərlə kurs tapılmadı', 'No courses match these filters')} description={tr('Filtrləri azaldın və ya başqa söz yazın.', 'Clear some filters or try another word.')} />
        )}
      </section>
    </div>
  )
}

function CourseCard({ c, p, rec }: { c: Course; p?: CourseProgress; rec?: CourseRec }) {
  const pr = progressOf(c, p)
  const skill = rec?.fromSkill ? skillById(rec.fromSkill)?.name : undefined
  return (
    <Link to={`/kurslar/${c.id}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <div className="relative aspect-video overflow-hidden bg-canvas">
        <CoverArt spec={`gen:${themeOf(c)}:${seedOf(c)}`} className="size-full transition duration-500 group-hover:scale-105" label={c.title} />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-lift transition group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" />
          </span>
        </span>
        <span className="absolute left-2 top-2 flex gap-1">
          <LangBadge c={c} />
          {isPaid(c) && !p?.purchasedAt && <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-ink">{tr('Fraqman pulsuz', 'Free trailer')}</span>}
        </span>
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-ink/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          <Clock className="size-3" /> {c.minutes} {tr('dəq', 'min')}
        </span>
        {rec && (
          <span className="absolute right-2 top-2 rounded-full bg-gradient-to-r from-brand-600 to-accent-500 px-2 py-0.5 text-[11px] font-bold text-white shadow">
            {rec.score.toFixed(1)}% {tr('uyğun', 'match')}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs">
          <Badge tone="brand">{c.group}</Badge>
          <span className="text-muted">{c.level}</span>
        </div>
        <p className="mt-2 font-semibold leading-snug text-ink group-hover:text-brand-700">{c.title}</p>
        <p className="mt-1 text-xs text-muted">{c.instructor}</p>
        <div className="mt-1.5">
          <Rating c={c} />
        </div>
        {rec && (
          <p className="mt-2 rounded-xl bg-brand-50 px-2.5 py-2 text-xs leading-relaxed text-ink-soft">
            {rec.kind === 'next' && skill ? (
              <>
                {tr('Profilində', 'Your profile shows')} <b>{skill}</b> ({rec.sources.slice(0, 2).map((s) => SOURCE_LABEL[s]).join(', ')}) — {tr('bu kurs növbəti addımdır', 'this course is the next step')}
              </>
            ) : rec.kind === 'deepen' && skill ? (
              <>
                <b>{skill}</b> {tr('bacarığını gücləndirir — sübutun var', 'skill gets stronger — you already have evidence')} ({rec.sources.slice(0, 2).map((s) => SOURCE_LABEL[s]).join(', ')})
              </>
            ) : rec.kind === 'start' ? (
              tr('Compass-da ilk sifarişinə hazırlaşmaq üçün', 'To get ready for your first order on Compass')
            ) : (
              tr('Açıq elanlarda tez-tez istənilir', 'Often requested in open job posts')
            )}
            {rec.demand > 0 && (
              <span className="mt-0.5 block font-medium text-brand-700">
                {rec.demand} {tr('açıq elan və vakansiya bu bacarığı istəyir', 'open jobs and vacancies ask for this skill')}
              </span>
            )}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <PriceTag c={c} p={p} />
          {p?.completedAt ? (
            <Badge tone="success" icon={<CheckCircle2 className="size-3.5" />}>{tr('Tamamlanıb', 'Completed')}</Badge>
          ) : (
            <span className="text-xs text-muted">1 video · {tr('quiz', 'quiz')}</span>
          )}
        </div>
        {pr > 0 && !p?.completedAt && <ProgressBar value={pr} className="mt-2" label={`${Math.round(pr * 100)}%`} />}
      </div>
    </Link>
  )
}

/* ───────────────────────── Video pleyer (demo) ───────────────────────── */

const POINT_MS = 3200
const TITLE_MS = 1600

function VideoPlayer({ c, canWatch, watched, onChapterDone, onNeedPurchase }: { c: Course; canWatch: boolean; watched: string[]; onChapterDone: (id: string) => void; onNeedPurchase: () => void }) {
  const [chap, setChap] = useState(0)
  const [step, setStep] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState<null | 'trailer' | 'video'>(null)
  const timer = useRef<number | undefined>(undefined)
  const lesson = c.lessons[chap]
  const preview = !canWatch

  useEffect(() => {
    if (!playing) return
    const ms = step < 0 ? TITLE_MS : POINT_MS
    timer.current = window.setTimeout(() => {
      if (step < lesson.points.length - 1) return setStep(step + 1)
      // Fəsil bitdi
      onChapterDone(lesson.id)
      if (preview) {
        setPlaying(false)
        setEnded('trailer')
        return
      }
      if (chap < c.lessons.length - 1) {
        setChap(chap + 1)
        setStep(-1)
      } else {
        setPlaying(false)
        setEnded('video')
      }
    }, ms)
    return () => window.clearTimeout(timer.current)
  }, [playing, step, chap]) // eslint-disable-line react-hooks/exhaustive-deps

  const total = c.lessons.reduce((a, l) => a + l.points.length + 1, 0)
  const doneSteps = c.lessons.slice(0, chap).reduce((a, l) => a + l.points.length + 1, 0) + step + 1
  const go = (i: number) => {
    if (preview && i > 0) return onNeedPurchase()
    setChap(i)
    setStep(-1)
    setEnded(null)
    setPlaying(true)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="relative aspect-video overflow-hidden bg-[#0B1B3A] text-white">
        <CoverArt spec={`gen:${themeOf(c)}:${seedOf(c)}`} className="absolute inset-0 size-full opacity-25" label="" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1B3A]/90 via-[#10305F]/80 to-[#0A4A52]/80" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <LangBadge c={c} />
          {preview && <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-ink">{tr('Fraqman', 'Trailer')}</span>}
          <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-semibold">{tr('Demo video: animasiyalı dərs slaydları', 'Demo video: animated lesson slides')}</span>
        </div>

        {/* Kadr */}
        <div className="relative flex size-full flex-col justify-center px-6 py-10 sm:px-12">
          {!playing && step < 0 && !ended ? (
            <button type="button" onClick={() => go(chap)} className="mx-auto flex flex-col items-center gap-3 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-white text-brand-700 shadow-lift transition hover:scale-105">
                <Play className="ml-1 size-7 fill-current" />
              </span>
              <span className="text-sm font-semibold text-white/90">{preview ? tr('Fraqmana bax (pulsuz)', 'Watch the trailer (free)') : tr('Videoya bax', 'Watch the video')}</span>
            </button>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-300">
                {tr('Fəsil', 'Chapter')} {chap + 1} / {c.lessons.length}
              </p>
              <h3 className={cn('mt-2 font-extrabold tracking-tight transition-all', step < 0 ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-2xl')}>{lesson.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {lesson.points.map((pt, i) => (
                  <li key={pt} className={cn('flex gap-2.5 text-sm transition-all duration-500 sm:text-base', i <= step ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent-400" /> {pt}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {ended && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B1B3A]/85 p-6 text-center backdrop-blur-sm">
            {ended === 'trailer' ? (
              <>
                <Lock className="size-8 text-amber-300" />
                <p className="text-lg font-bold">{tr('Fraqman bitdi', 'The trailer has ended')}</p>
                <p className="max-w-md text-sm text-white/80">{tr('Tam video, praktiki tapşırıq və quiz kursu aldıqdan sonra açılır. Quizi keçən kimi bacarıq profilinə əlavə olunur.', 'The full video, the practical task and the quiz unlock after you buy the course. Pass the quiz and the skill is added to your profile.')}</p>
                <Button onClick={onNeedPurchase} icon={<Lock className="size-4" />}>
                  {tr('Kursu al', 'Buy the course')} — {c.price} AZN
                </Button>
              </>
            ) : (
              <>
                <CheckCircle2 className="size-8 text-accent-300" />
                <p className="text-lg font-bold">{tr('Video bitdi', 'Video finished')}</p>
                <p className="text-sm text-white/80">{tr('İndi quizi keç — bacarıq profilinə düşəcək.', 'Now pass the quiz — the skill will land on your profile.')}</p>
                <Button onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })} iconRight={<ArrowRight className="size-4" />}>
                  {tr('Quizə keç', 'Go to the quiz')}
                </Button>
              </>
            )}
            <button type="button" onClick={() => setEnded(null)} className="absolute right-3 top-3 rounded-full p-1.5 text-white/70 hover:bg-white/10" aria-label={tr('Bağla', 'Close')}>
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* İdarəetmə */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6">
          <div className="h-1 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-accent-400 transition-all duration-700" style={{ width: `${Math.max(0, Math.min(100, (doneSteps / total) * 100))}%` }} />
          </div>
          <div className="mt-1.5 flex items-center gap-1">
            <button type="button" className="rounded-full p-1.5 hover:bg-white/15 disabled:opacity-40" disabled={chap === 0} onClick={() => go(chap - 1)} aria-label={tr('Əvvəlki fəsil', 'Previous chapter')}>
              <SkipBack className="size-4" />
            </button>
            <button type="button" className="rounded-full p-1.5 hover:bg-white/15" onClick={() => (playing ? setPlaying(false) : step < 0 && !ended ? go(chap) : setPlaying(true))} aria-label={playing ? tr('Dayandır', 'Pause') : tr('Oynat', 'Play')}>
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
            <button type="button" className="rounded-full p-1.5 hover:bg-white/15 disabled:opacity-40" disabled={chap >= c.lessons.length - 1} onClick={() => go(chap + 1)} aria-label={tr('Növbəti fəsil', 'Next chapter')}>
              <SkipForward className="size-4" />
            </button>
            <span className="ml-auto text-[11px] text-white/80">{Math.round((doneSteps / total) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Fəsillər */}
      <ol className="divide-y divide-line">
        {c.lessons.map((l, i) => {
          const locked = preview && i > 0
          const seen = watched.includes(l.id)
          return (
            <li key={l.id}>
              <button type="button" onClick={() => go(i)} className={cn('flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-canvas', i === chap && 'bg-brand-50/60')}>
                <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold', seen ? 'bg-accent-500 text-white' : locked ? 'bg-canvas text-muted' : 'bg-brand-50 text-brand-700')}>
                  {seen ? <Check className="size-3.5" /> : locked ? <Lock className="size-3.5" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1 font-medium">{l.title}</span>
                {i === 0 && preview && <span className="text-xs font-semibold text-amber-600">{tr('Fraqman', 'Trailer')}</span>}
                <span className="text-xs text-muted">{l.minutes} {tr('dəq', 'min')}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ───────────────────────── Kurs səhifəsi ───────────────────────── */

export function KursDetail() {
  const { id = '' } = useParams()
  const course = courseById(id)
  usePageTitle(course?.title ?? tr('Kurs', 'Course'))
  const { user } = useAuth()
  const nav = useNavigate()
  const [answers, setAnswers] = useState<number[]>([])
  const [result, setResult] = useState<{ correct: number; total: number; passed: boolean } | null>(null)
  const [buyOpen, setBuyOpen] = useState(false)

  if (!course) {
    return (
      <div className="page py-16">
        <EmptyState title={tr('Kurs tapılmadı', 'Course not found')} action={<LinkButton to="/kurslar">{tr('Kurslara qayıt', 'Back to courses')}</LinkButton>} />
      </div>
    )
  }
  const p = user?.extras?.academy?.[course.id]
  const open = unlocked(course, p)
  const pr = progressOf(course, p)
  const sub = getSubcategory(course.subcategoryId)
  const skill = course.skillId ? skillById(course.skillId)?.name : undefined
  const needLogin = () => nav(`/login?next=${encodeURIComponent(`/kurslar/${course.id}`)}`)

  const chapterDone = (lid: string) => {
    if (!user) return
    if (p?.lessons.includes(lid)) return
    try {
      markLesson(user.id, course.id, lid, true)
    } catch {
      /* fraqmandan sonrası alışsız qeyd olunmur */
    }
  }
  const askBuy = () => (user ? setBuyOpen(true) : needLogin())
  const buy = () => {
    if (!user) return needLogin()
    try {
      purchaseCourse(user.id, course.id)
      setBuyOpen(false)
      toast.success(tr('Kurs açıldı', 'Course unlocked'), tr('Tam video, tapşırıq və quiz açıqdır.', 'The full video, task and quiz are open.'))
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  const sendQuiz = () => {
    if (!user) return needLogin()
    if (!open) return askBuy()
    if (answers.filter((a) => a !== undefined).length < course.quiz.length) return toast.info(tr('Bütün suallara cavab ver', 'Answer every question'))
    try {
      const r = submitQuiz(user.id, course.id, answers)
      setResult(r)
      if (r.passed) toast.success(tr('Quiz keçildi!', 'Quiz passed!'), tr('Videonu da sona qədər izlə — bacarıq profilinə düşəcək.', 'Finish the video too — the skill will land on your profile.'))
      else toast.info(`${r.correct} / ${r.total} ${tr('düzgün', 'correct')}`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="page py-8">
      <Link to="/kurslar" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {tr('Kurslar', 'Courses')}
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">{course.group}</Badge>
            <Badge>{course.level}</Badge>
            <LangBadge c={course} />
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h1>
          <p className="mt-1.5 text-muted">{course.outcome}.</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Rating c={course} />
            <span className="inline-flex items-center gap-1 text-xs text-muted"><Users className="size-3.5" /> {course.instructor}</span>
            <span className="inline-flex items-center gap-1 text-xs text-muted"><Clock className="size-3.5" /> {course.minutes} {tr('dəq', 'min')}</span>
          </div>

          <div className="mt-5">
            <VideoPlayer c={course} canWatch={open} watched={p?.lessons ?? []} onChapterDone={chapterDone} onNeedPurchase={askBuy} />
          </div>

          {p?.completedAt && (
            <section className="mt-6 rounded-2xl border border-accent-200 bg-accent-50 p-5">
              <p className="flex items-center gap-2 font-semibold text-accent-800">
                <Award className="size-5" /> {tr('Kurs tamamlandı — bacarıq profilinə əlavə edildi', 'Course completed — the skill was added to your profile')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <LinkButton to={`/services/new?sub=${course.subcategoryId}`} icon={<Rocket className="size-4" />}>{tr('Xidmət yarat', 'Create a service')}</LinkButton>
                <LinkButton to={`/jobs?cat=${sub?.category.id ?? ''}`} variant="secondary">{tr('Bu sahədə açıq işlər', 'Open jobs in this field')}</LinkButton>
              </div>
            </section>
          )}

          {/* Tapşırıq və quiz — pullu kursda alışdan sonra */}
          <div className="relative mt-6">
            {!open && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/70 p-6 text-center backdrop-blur-[3px]">
                <Lock className="size-7 text-ink-soft" />
                <p className="font-semibold">{tr('Tapşırıq və quiz kursu aldıqdan sonra açılır', 'The task and quiz unlock after you buy the course')}</p>
                <Button onClick={askBuy} icon={<Lock className="size-4" />}>
                  {tr('Kursu al', 'Buy the course')} — {course.price} AZN
                </Button>
              </div>
            )}
            <div className={cn(!open && 'pointer-events-none select-none blur-[2px]')} aria-hidden={!open}>
              <section className="card p-5">
                <h2 className="flex items-center gap-2 font-semibold">
                  <ListChecks className="size-5 text-brand-600" /> {tr('Praktiki tapşırıq', 'Practical task')}: {course.task.title}
                </h2>
                <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                  {course.task.steps.map((s, i) => (
                    <li key={s} className="rounded-xl bg-canvas p-3 text-sm text-ink-soft">
                      <b className="text-ink">{i + 1}.</b> {s}
                    </li>
                  ))}
                </ol>
              </section>
              <section id="quiz" className="card mt-4 scroll-mt-24 p-5">
                <h2 className="font-semibold">
                  Quiz ({course.quiz.length} {tr('sual', 'questions')})
                </h2>
                {p?.quizPassed ? (
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-accent-700">
                    <CheckCircle2 className="size-4" /> {tr('Quiz keçilib', 'Quiz passed')}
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
                    <Button onClick={sendQuiz} iconRight={<ArrowRight className="size-4" />}>
                      {tr('Cavabları yoxla', 'Check answers')}
                    </Button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Yan panel */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <PriceTag c={course} p={p} className="text-2xl" />
            {isPaid(course) && !p?.purchasedAt && <p className="mt-1 text-xs text-muted">{tr('Fraqman pulsuzdur', 'The trailer is free')}</p>}
            <div className="mt-4">
              {!open ? (
                <Button className="w-full" onClick={askBuy} icon={<Lock className="size-4" />}>
                  {tr('Kursu al', 'Buy the course')}
                </Button>
              ) : !user ? (
                <Button className="w-full" onClick={needLogin}>
                  {tr('Daxil ol və başla', 'Sign in and start')}
                </Button>
              ) : (
                <ProgressBar value={pr} tone={p?.completedAt ? 'success' : 'brand'} label={`${tr('İrəliləyiş', 'Progress')}: ${Math.round(pr * 100)}%`} />
              )}
            </div>
            <ul className="mt-4 space-y-2 text-sm text-ink-soft">
              <li className="flex gap-2"><Play className="mt-0.5 size-4 shrink-0 text-brand-600" /> 1 video · {course.lessons.length} {tr('fəsil', 'chapters')} · {course.minutes} {tr('dəq', 'min')}</li>
              <li className="flex gap-2"><ListChecks className="mt-0.5 size-4 shrink-0 text-brand-600" /> {tr('Praktiki tapşırıq və quiz', 'Practical task and quiz')}</li>
              <li className="flex gap-2"><Award className="mt-0.5 size-4 shrink-0 text-brand-600" /> {tr('Keçəndə bacarıq profilə əlavə olunur', 'Pass it and the skill is added to your profile')}{skill && <>: <b>{skill}</b></>}</li>
              <li className="flex gap-2"><Globe className="mt-0.5 size-4 shrink-0 text-brand-600" /> {course.lang === 'az' ? tr('Azərbaycan dilində', 'In Azerbaijani') : tr('İngilis dilində', 'In English')}</li>
            </ul>
          </div>
          <Notice tone="info" title={tr('Demo ödəniş', 'Demo payment')}>
            {tr('Real pul tutulmur və kart məlumatı soruşulmur. Müəllimlər, reytinqlər və tələbə sayları nümayiş üçündür.', 'No real money is charged and no card details are requested. Instructors, ratings and learner counts are for demonstration.')}
          </Notice>
        </aside>
      </div>

      <Modal
        open={buyOpen}
        onClose={() => setBuyOpen(false)}
        title={tr('Kursu al', 'Buy the course')}
        footer={
          <div className="flex w-full flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setBuyOpen(false)}>{tr('Ləğv et', 'Cancel')}</Button>
            <Button onClick={buy} icon={<ShieldCheck className="size-4" />}>{tr('Demo ödənişi təsdiqlə', 'Confirm demo payment')} — {course.price} AZN</Button>
          </div>
        }
      >
        <p className="font-semibold">{course.title}</p>
        <p className="mt-1 text-sm text-muted">{course.instructor}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
          <li className="flex gap-2"><Check className="size-4 text-accent-600" /> {tr('Tam video', 'Full video')} ({course.lessons.length} {tr('fəsil', 'chapters')})</li>
          <li className="flex gap-2"><Check className="size-4 text-accent-600" /> {tr('Praktiki tapşırıq və quiz', 'Practical task and quiz')}</li>
          <li className="flex gap-2"><Check className="size-4 text-accent-600" /> {tr('Bacarıq və sertifikat profilə', 'Skill and certificate on your profile')}</li>
        </ul>
        <Notice tone="warn" className="mt-4">
          {tr('Demo rejimi: real pul tutulmur və bank əməliyyatı aparılmır. Kart nömrəsi soruşulmur.', 'Demo mode: no real money is charged and no bank transaction is made. No card number is requested.')}
        </Notice>
      </Modal>
    </div>
  )
}

/** Köhnə /akademiya/:id linkləri */
export function AkademiyaRedirect() {
  const { id } = useParams()
  return <Navigate to={id ? `/kurslar/${id}` : '/kurslar'} replace />
}

