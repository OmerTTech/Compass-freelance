import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Accessibility, ArrowLeft, CalendarClock, Check, Clock, FileText, GraduationCap, Home, Landmark, MapPin, Reply, ShieldCheck, Users } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, EmptyState, Notice } from '@/components/ui/Display'
import { Field, Select, Textarea } from '@/components/ui/Form'
import { toast, errorMessage } from '@/components/ui/Toast'
import { MatchExplain, MatchRing } from '@/components/marketplace/Match'
import { VacancyCard, VACANCY_TYPE, WORK_MODE, salaryText } from '@/components/marketplace/VacancyCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { ACTIVE_STATUSES, APP_STATUS_LABEL, REJECT_LABEL, applyToVacancy, employerAct, type EmployerAction } from '@/store/actions2'
import { matchVacancy, rankCandidates } from '@/lib/matching'
import { skillName } from '@/lib/skills'
import { formatDate, timeAgo } from '@/lib/utils'
import type { RejectReason } from '@/types'
import NotFound from './NotFound'

export default function VacancyDetail() {
  const { id } = useParams()
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()
  const v = db.vacancies.find((x) => x.id === id)
  usePageTitle(v?.title ?? 'Vakansiya')
  const mine = db.applications.find((a) => a.vacancyId === id && a.userId === user?.id && a.status !== 'withdrawn')
  const match = useMemo(() => (v && user ? matchVacancy(db, user, v) : undefined), [db, user, v])
  const [note, setNote] = useState('')
  if (!v) return <NotFound />
  const owner = user?.id === v.employerId
  const similar = db.vacancies.filter((x) => x.id !== v.id && x.status === 'open' && x.skills.some((s) => v.skills.includes(s))).slice(0, 3)

  const apply = () => {
    if (!user) {
      nav(`/login?next=/vacancies/${v.id}`)
      return
    }
    try {
      applyToVacancy(v.id, user.id, note || `Salam! ${v.title} vakansiyası mənim bacarıqlarıma uyğundur. Canlı CV-də təsdiqlənmiş işlərimi görə bilərsiniz.`)
      toast.success('Müraciət göndərildi', '7 gün ərzində cavab zəmanəti — statusu "Müraciətlərim" bölməsində izləyin.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="page py-8">
      <Link to="/vacancies" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Vakansiyalar
      </Link>
      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="brand">{VACANCY_TYPE[v.type]}</Badge>
              <Badge tone="neutral">{WORK_MODE[v.mode]}</Badge>
              {v.dmaReferral && <Badge tone="dark" icon={<Landmark className="size-3" />}>DMA yönləndirməsi (demo)</Badge>}
              {v.isDemo && <Badge tone="outline">Demo vakansiya</Badge>}
            </div>
            <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink">{v.title}</h1>
            <p className="mt-1 text-ink-soft">
              {v.company} · {v.companyKind}
            </p>
            <p className="mt-4 text-2xl font-bold text-ink">{salaryText(v)}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
              {v.city && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {v.city}
                  {v.district ? `, ${v.district}` : ''}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden /> Həftədə {v.hoursPerWeek} saat
              </span>
              {v.deadline && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-4" aria-hidden /> Son tarix: {formatDate(v.deadline)}
                </span>
              )}
              {v.studentFriendly && (
                <span className="inline-flex items-center gap-1.5 text-brand-700">
                  <GraduationCap className="size-4" aria-hidden /> Tələbəyə uyğun
                </span>
              )}
              {v.homeFriendly && (
                <span className="inline-flex items-center gap-1.5">
                  <Home className="size-4" aria-hidden /> Evdən mümkündür
                </span>
              )}
              {v.accessible && (
                <span className="inline-flex items-center gap-1.5">
                  <Accessibility className="size-4" aria-hidden /> Əlçatan iş yeri
                </span>
              )}
            </div>
            <p className="mt-5 leading-relaxed text-ink-soft">{v.description}</p>
            {v.responsibilities.length > 0 && (
              <>
                <h2 className="mt-6 font-semibold text-ink">Vəzifələr</h2>
                <ul className="mt-2 space-y-1.5">
                  {v.responsibilities.map((r) => (
                    <li key={r} className="flex gap-2 text-ink-soft">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden /> {r}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h2 className="mt-6 font-semibold text-ink">Bacarıqlar</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {v.skills.map((s) => (
                <span key={s} className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800">
                  {skillName(s)}
                </span>
              ))}
              {v.niceToHave.map((s) => (
                <span key={s} className="rounded-lg border border-line px-2.5 py-1 text-sm text-ink-soft">
                  + {skillName(s)}
                </span>
              ))}
            </div>
          </div>

          {owner && <EmployerPanel vacancyId={v.id} />}

          {similar.length > 0 && (
            <div>
              <h2 className="section-title">Oxşar vakansiyalar</h2>
              <div className="mt-3 space-y-3">
                {similar.map((s) => (
                  <VacancyCard key={s.id} v={s} score={user ? matchVacancy(db, user, s).score : undefined} />
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {match && !owner && <MatchExplain match={match} />}
          {!owner && (
            <div className="card p-5">
              {mine ? (
                <>
                  <p className="font-semibold text-ink">Müraciətiniz: {APP_STATUS_LABEL[mine.status]}</p>
                  <p className="help mt-1">{ACTIVE_STATUSES.includes(mine.status) ? `Cavab zəmanəti: ${formatDate(mine.respondBy)} tarixinədək` : 'Müraciət bağlanıb'}</p>
                  <LinkButton to="/applications" block className="mt-4">
                    Müraciətlərim
                  </LinkButton>
                </>
              ) : (
                <>
                  <p className="font-semibold text-ink">Canlı CV ilə bir kliklə müraciət</p>
                  <p className="help mt-1">CV-niz təsdiqlənmiş Compass işləri ilə avtomatik əlavə olunur.</p>
                  <Field label="Qısa qeyd (istəyə bağlı)" className="mt-3">
                    {(id) => <Textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Niyə bu vakansiya sizə uyğundur?" />}
                  </Field>
                  <Button block size="lg" className="mt-3" onClick={apply} icon={<FileText className="size-5" />}>
                    {user ? 'Müraciət et' : 'Daxil ol və müraciət et'}
                  </Button>
                  {user && (
                    <LinkButton to="/cv" variant="ghost" block className="mt-1">
                      Canlı CV-yə bax
                    </LinkButton>
                  )}
                </>
              )}
            </div>
          )}
          <div className="card p-5">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="size-5 text-accent-600" aria-hidden /> 7 gün cavab zəmanəti
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-canvas p-3">
                <p className="text-xs text-muted">Cavab dərəcəsi</p>
                <p className="text-lg font-bold text-ink">{Math.round(v.responseRate * 100)}%</p>
              </div>
              <div className="rounded-xl bg-canvas p-3">
                <p className="text-xs text-muted">Orta cavab</p>
                <p className="text-lg font-bold text-ink">{v.avgResponseDays} gün</p>
              </div>
            </div>
            <p className="help mt-3">İşəgötürən 7 gün ərzində cavab verməzsə, müraciət avtomatik bağlanır və onun cavab dərəcəsi açıq şəkildə azalır.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function EmployerPanel({ vacancyId }: { vacancyId: string }) {
  const db = useDB()
  const { user } = useAuth()
  const v = db.vacancies.find((x) => x.id === vacancyId)!
  const apps = db.applications.filter((a) => a.vacancyId === vacancyId && a.status !== 'withdrawn')
  const ranked = rankCandidates(db, v, apps.map((a) => a.userId))
  const [reason, setReason] = useState<Record<string, RejectReason>>({})
  const act = (appId: string, action: EmployerAction) => {
    try {
      employerAct(appId, user!.id, action, { reason: reason[appId] })
      toast.success('Namizədə bildiriş göndərildi')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <Users className="size-5 text-brand-600" aria-hidden /> Namizədlər ({apps.length})
        </h2>
        <Badge tone="success" icon={<Reply className="size-3" />}>
          7 gün zəmanəti
        </Badge>
      </div>
      <p className="help mt-1">Sıralama bacarıq, sübut və qrafik uyğunluğuna görədir — sifariş sayı üstünlük vermir.</p>
      {!apps.length && <EmptyState title="Hələ müraciət yoxdur" className="mt-4" />}
      <div className="mt-4 space-y-3">
        {ranked.map(({ userId, match }) => {
          const a = apps.find((x) => x.userId === userId)!
          const u = db.users.find((x) => x.id === userId)!
          const daysLeft = Math.ceil((new Date(a.respondBy).getTime() - Date.now()) / 86400000)
          const active = ACTIVE_STATUSES.includes(a.status)
          return (
            <div key={a.id} className="rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar user={u} size={40} />
                <div className="min-w-0 flex-1">
                  <Link to={`/freelancers/${u.id}`} className="font-semibold text-ink hover:underline">
                    {u.firstName} {u.lastName}
                  </Link>
                  <p className="text-xs text-muted">
                    {APP_STATUS_LABEL[a.status]} · {timeAgo(a.createdAt)}
                    {active && ` · cavab üçün ${Math.max(0, daysLeft)} gün qalıb`}
                  </p>
                </div>
                <MatchRing score={match.score} size={46} />
              </div>
              <p className="mt-2 text-sm text-ink-soft">{match.reasons.slice(0, 2).join(' · ') || 'Bacarıq uyğunluğu aşağıdır'}</p>
              {a.coverNote && <p className="mt-2 rounded-xl bg-canvas p-3 text-sm text-ink-soft">“{a.coverNote}”</p>}
              {active && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {a.status === 'sent' && (
                    <Button size="sm" variant="secondary" onClick={() => act(a.id, 'view')}>
                      Baxdım
                    </Button>
                  )}
                  {['sent', 'viewed'].includes(a.status) && (
                    <Button size="sm" variant="soft" onClick={() => act(a.id, 'shortlist')}>
                      Qısa siyahı
                    </Button>
                  )}
                  {['viewed', 'shortlisted'].includes(a.status) && (
                    <Button size="sm" onClick={() => act(a.id, 'interview')}>
                      Müsahibəyə dəvət
                    </Button>
                  )}
                  {a.status === 'interview' && (
                    <Button size="sm" variant="success" onClick={() => act(a.id, 'offer')}>
                      Təklif göndər
                    </Button>
                  )}
                  {a.status === 'offer' && (
                    <Button size="sm" variant="success" onClick={() => act(a.id, 'hire')}>
                      İşə qəbul
                    </Button>
                  )}
                  <span className="ml-auto flex items-center gap-2">
                    <Select value={reason[a.id] ?? 'other'} onChange={(e) => setReason((r) => ({ ...r, [a.id]: e.target.value as RejectReason }))} aria-label="Rədd səbəbi" className="h-9 w-40 text-sm">
                      {Object.entries(REJECT_LABEL).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </Select>
                    <Button size="sm" variant="danger" onClick={() => act(a.id, 'reject')}>
                      Səbəblə rədd et
                    </Button>
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <Notice tone="info" className="mt-4">
        Rədd cavabı həmişə səbəb və növbəti addımla gedir — namizəd nəyi yaxşılaşdıracağını bilir.
      </Notice>
    </div>
  )
}
