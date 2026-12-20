import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, CalendarDays, CheckCircle2, Clock, Factory, HandHeart, MapPin, Package, Plus, Send, Sparkles, Users } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { Badge, DemoBadge, EmptyState, Notice } from '@/components/ui/Display'
import { Chip, Field, Input, OptionCards, Select, TagInput, Textarea } from '@/components/ui/Form'
import { Modal } from '@/components/ui/Overlay'
import { Tabs } from '@/components/ui/Tabs'
import { errorMessage, toast } from '@/components/ui/Toast'
import { CATEGORIES, getSubcategory } from '@/config/categories'
import { CITIES } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatDate, formatMoney } from '@/lib/utils'
import { createCollective, requestCollective, respondCollective } from '@/store/actions2'
import { useAuth, useDB } from '@/store/hooks'
import type { CampusTeam, CollectiveOffer, CollectiveRequest } from '@/types'

const KIND_LABEL: Record<NonNullable<CampusTeam['kind']>, string> = { regional: 'Regional birlik', campus: 'Tələbə komandası', professional: 'Peşəkar qrup' }
const STATUS: Record<CollectiveRequest['status'], { label: string; tone: 'brand' | 'success' | 'danger' }> = {
  sent: { label: 'Göndərilib', tone: 'brand' },
  accepted: { label: 'Qəbul edildi', tone: 'success' },
  declined: { label: 'Rədd edildi', tone: 'danger' },
}

type Tab = 'all' | 'mine' | 'incoming'

export default function Kollektivler() {
  usePageTitle('Kollektivlər')
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'all'
  const [kind, setKind] = useState<CampusTeam['kind'] | 'all'>('all')
  const [city, setCity] = useState('')
  const [requestFor, setRequestFor] = useState<{ team: CampusTeam; offer: CollectiveOffer } | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const teams = useMemo(() => db.teams.filter((t) => t.offers?.length), [db.teams])
  const list = teams.filter((t) => (kind === 'all' || t.kind === kind) && (!city || t.city === city))
  const myRequests = user ? db.requests.filter((r) => r.clientId === user.id) : []
  const myTeamIds = new Set(user ? db.teams.filter((t) => t.memberIds.includes(user.id)).map((t) => t.id) : [])
  const incoming = db.requests.filter((r) => myTeamIds.has(r.teamId))
  const cities = [...new Set(teams.map((t) => t.city))]
  const totalPeople = teams.reduce((a, t) => a + t.size, 0)

  const ask = (team: CampusTeam, offer: CollectiveOffer) => {
    if (!user) return nav(`/login?next=${encodeURIComponent('/kollektivler')}`)
    setRequestFor({ team, offer })
  }

  return (
    <div className="page py-8">
      <section className="grid gap-6 rounded-3xl border border-line bg-white p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow">Kollektivlər</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Regionların bacarığı — bir yerdə, toplu sifarişə hazır</h1>
          <p className="mt-3 max-w-xl text-ink-soft">
            Şəkidə toxuyan xanımlar, Lənkəranda ev yeməyi bişirənlər, Gəncədə dil bilən tələbələr birləşib şirkətlərə hazır təklif verir. Şirkət 200 ədədlik sifarişi bir nəfərə yox, kollektivə verir — gəlir üzvlər arasında əvvəlcədən razılaşdırılmış qaydada bölünür.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {user ? (
              <Button onClick={() => setCreateOpen(true)} icon={<Plus className="size-4" />}>
                Kollektiv yarat
              </Button>
            ) : (
              <LinkButton to="/register?next=/kollektivler" icon={<Plus className="size-4" />}>
                Qoşul və kollektiv yarat
              </LinkButton>
            )}
            <LinkButton to="/start" variant="secondary" icon={<Sparkles className="size-4" />}>
              Bacarığımı təklifə çevir
            </LinkButton>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 self-center">
          <Stat icon={<Users className="size-5" />} value={teams.length} label="kollektiv" />
          <Stat icon={<HandHeart className="size-5" />} value={totalPeople} label="üzv" />
          <Stat icon={<MapPin className="size-5" />} value={cities.length} label="şəhər / rayon" />
          <Stat icon={<Building2 className="size-5" />} value="B2B" label="şirkətlər üçün toplu təklif" />
        </div>
      </section>

      <Tabs<Tab>
        className="mt-8"
        value={tab}
        onChange={(v) => setParams(v === 'all' ? {} : { tab: v }, { replace: true })}
        items={[
          { value: 'all', label: 'Bütün kollektivlər', count: teams.length },
          ...(user ? [{ value: 'mine' as Tab, label: 'Sorğularım', count: myRequests.length }] : []),
          ...(user && myTeamIds.size ? [{ value: 'incoming' as Tab, label: 'Kollektivimə gələn', count: incoming.length }] : []),
        ]}
      />

      {tab === 'all' && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Chip active={kind === 'all'} onClick={() => setKind('all')}>
              Hamısı
            </Chip>
            {(['regional', 'campus', 'professional'] as const).map((k) => (
              <Chip key={k} active={kind === k} onClick={() => setKind(k)} count={teams.filter((t) => t.kind === k).length}>
                {KIND_LABEL[k]}
              </Chip>
            ))}
            <Select aria-label="Şəhər" value={city} onChange={(e) => setCity(e.target.value)} className="h-9 w-auto py-1 text-sm">
              <option value="">Bütün şəhərlər</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {list.map((t) => (
              <TeamCard key={t.id} t={t} mine={myTeamIds.has(t.id)} onAsk={ask} />
            ))}
          </div>
          {!list.length && <EmptyState className="mt-6" title="Bu filtrə uyğun kollektiv yoxdur" description="Başqa şəhər və ya növ seçin." />}
          <Notice tone="info" className="mt-6" icon={<Factory className="size-4" />} title="Şirkətlər üçün necə işləyir?">
            1) Kollektivin təklifini seçin, say və tarixi yazın. 2) Kollektiv tutumuna görə qəbul edir və nümunə göndərir. 3) Ödəniş eskrouda saxlanılır, iş təhvil verildikdən sonra kollektivə köçürülür. Demo kollektivlərin üzvləri uydurmadır.
          </Notice>
        </>
      )}

      {tab === 'mine' && user && (
        <div className="mt-5 space-y-3">
          {!myRequests.length && <EmptyState title="Hələ sorğu göndərməmisiniz" description="Kollektivin təklifində “Toplu sifariş sorğusu” düyməsini basın." />}
          {myRequests.map((r) => (
            <RequestRow key={r.id} r={r} t={db.teams.find((x) => x.id === r.teamId)} canSimulate />
          ))}
        </div>
      )}

      {tab === 'incoming' && user && (
        <div className="mt-5 space-y-3">
          {!incoming.length && <EmptyState title="Kollektivinizə hələ sorğu gəlməyib" description="Təklifinizi aydın yazın: vahid qiyməti, minimum say və aylıq tutum." />}
          {incoming.map((r) => (
            <RequestRow key={r.id} r={r} t={db.teams.find((x) => x.id === r.teamId)} actorId={user.id} />
          ))}
        </div>
      )}

      {requestFor && <RequestModal team={requestFor.team} offer={requestFor.offer} onClose={() => setRequestFor(null)} />}
      {createOpen && <CreateModal onClose={() => setCreateOpen(false)} />}
    </div>
  )
}

function Stat({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="rounded-2xl bg-canvas p-4">
      <span className="text-brand-600">{icon}</span>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  )
}

function TeamCard({ t, mine, onAsk }: { t: CampusTeam; mine: boolean; onAsk: (t: CampusTeam, o: CollectiveOffer) => void }) {
  const db = useDB()
  const sub = t.subcategoryId ? getSubcategory(t.subcategoryId) : undefined
  const people = t.members?.length ? t.members.map((m) => m.name) : t.memberIds.map((id) => db.users.find((u) => u.id === id)?.firstName ?? '—')
  return (
    <article className="card flex flex-col p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={t.kind === 'regional' ? 'success' : t.kind === 'campus' ? 'brand' : 'neutral'}>{KIND_LABEL[t.kind ?? 'campus']}</Badge>
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <MapPin className="size-3.5" /> {t.city}
        </span>
        {t.isDemo && <DemoBadge />}
        {mine && <Badge tone="dark">Sizin kollektiv</Badge>}
      </div>
      <h3 className="mt-3 text-lg font-bold">{t.name}</h3>
      {t.tagline && <p className="mt-1 text-sm text-ink-soft">{t.tagline}</p>}
      <div className="mt-3 flex items-center gap-2">
        <div className="flex -space-x-2">
          {people.slice(0, 6).map((n, i) => (
            <span key={`${n}-${i}`} title={n} className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-brand-400 to-accent-500 text-xs font-bold text-white">
              {n.slice(0, 1)}
            </span>
          ))}
        </div>
        <span className="text-sm text-muted">
          {t.size} üzv{t.ordersDone ? ` · ${t.ordersDone} tamamlanmış toplu sifariş` : ''}
        </span>
      </div>
      {t.members?.length ? <p className="mt-2 text-xs text-muted">Rollar: {t.members.map((m) => `${m.name} — ${m.role}`).join(', ')}</p> : null}
      <div className="mt-4 space-y-2">
        {t.offers?.map((o) => (
          <div key={o.id} className="rounded-xl border border-line bg-canvas/60 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-semibold leading-snug">{o.title}</p>
              <p className="whitespace-nowrap font-bold text-brand-700">
                {formatMoney(o.unitPrice)} <span className="text-xs font-medium text-muted">/ {o.unit}</span>
              </p>
            </div>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Package className="size-3.5" /> min. {o.minQty} {o.unit}
              </span>
              <span className="inline-flex items-center gap-1">
                <Factory className="size-3.5" /> ayda {o.capacityPerMonth} {o.unit}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {o.leadDays} gün
              </span>
            </p>
            {!mine && (
              <Button size="sm" className="mt-2" variant="secondary" icon={<Send className="size-4" />} onClick={() => onAsk(t, o)}>
                Toplu sifariş sorğusu
              </Button>
            )}
          </div>
        ))}
      </div>
      {sub && (
        <Link to={`/services?sub=${sub.sub.id}`} className="mt-3 text-xs font-medium text-brand-700 hover:underline">
          {sub.category.name} → {sub.sub.name}: fərdi xidmətlərə bax
        </Link>
      )}
    </article>
  )
}

function RequestRow({ r, t, canSimulate, actorId }: { r: CollectiveRequest; t?: CampusTeam; canSimulate?: boolean; actorId?: string }) {
  const o = t?.offers?.find((x) => x.id === r.offerId)
  const st = STATUS[r.status]
  const demoTeam = Boolean(t?.isDemo && !t.memberIds.length)
  const act = (accept: boolean) => {
    try {
      respondCollective(r.id, actorId ?? 'demo', accept)
      toast.success(accept ? 'Sorğu qəbul edildi' : 'Cavab göndərildi')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {t?.name ?? 'Kollektiv'} · {o?.title ?? ''}
        </p>
        <Badge tone={st.tone}>{st.label}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">
        {r.qty} {o?.unit} · təxmini {formatMoney((o?.unitPrice ?? 0) * r.qty)}
        {r.deadline ? ` · son tarix ${formatDate(r.deadline)}` : ''} · {formatDate(r.createdAt)}
      </p>
      {r.note && <p className="mt-2 rounded-xl bg-canvas p-3 text-sm text-ink-soft">“{r.note}”</p>}
      {r.response && (
        <p className="mt-2 flex gap-2 rounded-xl border border-accent-100 bg-accent-50 p-3 text-sm text-ink-soft">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent-600" /> {r.response}
        </p>
      )}
      {r.status === 'sent' && actorId && (
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => act(true)}>
            Qəbul et
          </Button>
          <Button size="sm" variant="ghost" onClick={() => act(false)}>
            Rədd et
          </Button>
        </div>
      )}
      {r.status === 'sent' && canSimulate && demoTeam && (
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => act(true)}>
          Kollektivin cavabını simulyasiya et (demo)
        </Button>
      )}
    </div>
  )
}

function RequestModal({ team, offer, onClose }: { team: CampusTeam; offer: CollectiveOffer; onClose: () => void }) {
  const { user } = useAuth()
  const [qty, setQty] = useState(offer.minQty)
  const [deadline, setDeadline] = useState('')
  const [note, setNote] = useState('')
  const send = () => {
    if (!user) return
    try {
      requestCollective(user.id, team.id, offer.id, qty, deadline ? new Date(`${deadline}T18:00:00`).toISOString() : undefined, note)
      toast.success('Sorğu göndərildi', `${team.name} adətən 48 saat ərzində cavab verir (demo).`)
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      title="Toplu sifariş sorğusu"
      description={`${team.name} · ${offer.title}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            İmtina
          </Button>
          <Button onClick={send} icon={<Send className="size-4" />}>
            Sorğunu göndər
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Say (${offer.unit})`} help={`Minimum ${offer.minQty}, ayda ${offer.capacityPerMonth}`}>
            {(id) => <Input id={id} type="number" min={offer.minQty} value={qty || ''} onChange={(e) => setQty(Number(e.target.value))} />}
          </Field>
          <Field label="Son tarix (istəyə bağlı)" help={`Hazırlıq müddəti: ~${offer.leadDays} gün`}>
            {(id) => <Input id={id} type="date" value={deadline} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDeadline(e.target.value)} />}
          </Field>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-canvas p-3 text-sm">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <CalendarDays className="size-4" /> Təxmini məbləğ
          </span>
          <b className="text-lg">{formatMoney(Math.max(0, qty) * offer.unitPrice)}</b>
        </div>
        <Field label="Qeyd (rəng, ölçü, loqo, çatdırılma)">{(id) => <Textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />}</Field>
        <p className="text-xs text-muted">Sorğu ödəniş deyil. Kollektiv qəbul etdikdən sonra razılaşma və eskrou ödəniş mərhələsinə keçilir (prototipdə simulyasiya).</p>
      </div>
    </Modal>
  )
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [city, setCity] = useState(user?.city ?? 'Bakı')
  const [kind, setKind] = useState<NonNullable<CampusTeam['kind']>>(user?.extras?.student ? 'campus' : 'regional')
  const [sub, setSub] = useState('handmade')
  const [tagline, setTagline] = useState('')
  const [offer, setOffer] = useState({ title: '', unit: 'ədəd', unitPrice: 20, minQty: 10, capacityPerMonth: 100, leadDays: 7 })
  const [emails, setEmails] = useState<string[]>([])
  const save = () => {
    if (!user) return
    try {
      createCollective(user.id, { name, city, kind, subcategoryId: sub, tagline, offer, memberEmails: emails })
      toast.success('Kollektiv yaradıldı!', 'Şirkətlər artıq toplu sifariş sorğusu göndərə bilər.')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Kollektiv yarat"
      description="Eyni bacarığı olan insanlarla birləşin və şirkətlərə toplu təklif verin."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            İmtina
          </Button>
          <Button onClick={save} icon={<Users className="size-4" />}>
            Yarat
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Kollektivin adı" required>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="məs. Şəki Toxuculuq Kollektivi" />}
          </Field>
          <Field label="Şəhər / rayon">
            {(id) => (
              <Select id={id} value={city} onChange={(e) => setCity(e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <OptionCards
          name="Növ"
          value={kind}
          onChange={setKind}
          columns={3}
          options={[
            { value: 'regional', label: 'Regional birlik', description: 'Əl işi, yemək, xalça' },
            { value: 'campus', label: 'Tələbə komandası', description: 'Dizayn, data, tərcümə' },
            { value: 'professional', label: 'Peşəkar qrup', description: 'Dil, mühasibat, IT' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Sahə (xidmətlərdəki kateqoriya)">
            {(id) => (
              <Select id={id} value={sub} onChange={(e) => setSub(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <optgroup key={c.id} label={c.name}>
                    {c.subcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Qısa təsvir">{(id) => <Input id={id} value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={120} placeholder="Nə təklif edirsiniz?" />}</Field>
        </div>
        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-1 text-sm font-semibold">İlk toplu təklif</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Təklif" className="sm:col-span-2">
              {(id) => <Input id={id} value={offer.title} onChange={(e) => setOffer({ ...offer, title: e.target.value })} placeholder="məs. Əl toxuması şərf (korporativ hədiyyə)" />}
            </Field>
            <Field label="Vahid">{(id) => <Input id={id} value={offer.unit} onChange={(e) => setOffer({ ...offer, unit: e.target.value })} />}</Field>
            <Field label="Vahid qiyməti">{(id) => <Input id={id} type="number" min={1} value={offer.unitPrice || ''} onChange={(e) => setOffer({ ...offer, unitPrice: Number(e.target.value) })} trailing="AZN" />}</Field>
            <Field label="Minimum say">{(id) => <Input id={id} type="number" min={1} value={offer.minQty || ''} onChange={(e) => setOffer({ ...offer, minQty: Number(e.target.value) })} />}</Field>
            <Field label="Aylıq tutum">{(id) => <Input id={id} type="number" min={1} value={offer.capacityPerMonth || ''} onChange={(e) => setOffer({ ...offer, capacityPerMonth: Number(e.target.value) })} />}</Field>
          </div>
        </fieldset>
        <Field label="Üzvlər (Compass e-poçtları, istəyə bağlı)" help="Qeydiyyatdan keçmiş istifadəçiləri e-poçtla əlavə edin. Gəlir bölgüsü bərabərdir.">
          {(id) => <TagInput id={id} value={emails} onChange={setEmails} placeholder="ad@example.com" max={11} />}
        </Field>
      </div>
    </Modal>
  )
}

export function teamKindLabel(k?: CampusTeam['kind']) {
  return KIND_LABEL[k ?? 'campus']
}

