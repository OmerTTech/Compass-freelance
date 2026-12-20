import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Plus, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState, Notice, SectionHeader } from '@/components/ui/Display'
import { Checkbox, Chip, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { Modal } from '@/components/ui/Overlay'
import { toast, errorMessage } from '@/components/ui/Toast'
import { VacancyCard } from '@/components/marketplace/VacancyCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { createVacancy, type VacancyInput } from '@/store/actions2'
import { matchVacancy } from '@/lib/matching'
import { SKILLS } from '@/lib/skills'
import { CITIES } from '@/config/locations'
import { normalize } from '@/lib/utils'
import type { Vacancy } from '@/types'

const TYPES: { id: '' | Vacancy['type']; label: string }[] = [
  { id: '', label: 'Hamısı' },
  { id: 'fulltime', label: 'Tam ştat' },
  { id: 'parttime', label: 'Part-time' },
  { id: 'internship', label: 'Təcrübə' },
  { id: 'project', label: 'Layihə' },
]

export default function Vacancies() {
  usePageTitle('Vakansiyalar')
  const db = useDB()
  const { user, isClient } = useAuth()
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [open, setOpen] = useState(false)
  const type = (sp.get('type') ?? '') as '' | Vacancy['type']
  const flag = (k: string) => sp.get(k) === '1'
  const setParam = (k: string, v?: string) => {
    const next = new URLSearchParams(sp)
    if (v) next.set(k, v)
    else next.delete(k)
    setSp(next, { replace: true })
  }
  const sort = sp.get('sort') ?? (user ? 'match' : 'new')

  const applied = useMemo(() => new Set(db.applications.filter((a) => a.userId === user?.id && a.status !== 'withdrawn').map((a) => a.vacancyId)), [db, user])
  const scored = useMemo(() => {
    const nq = normalize(q)
    return db.vacancies
      .filter((v) => v.status === 'open')
      .filter((v) => !type || v.type === type)
      .filter((v) => !flag('remote') || v.mode === 'remote')
      .filter((v) => !flag('student') || v.studentFriendly)
      .filter((v) => !flag('home') || v.homeFriendly)
      .filter((v) => !flag('a11y') || v.accessible)
      .filter((v) => !flag('dma') || v.dmaReferral)
      .filter((v) => !sp.get('city') || v.city === sp.get('city') || v.mode === 'remote')
      .filter((v) => !nq || normalize(`${v.title} ${v.company} ${v.description} ${v.skills.join(' ')}`).includes(nq))
      .map((v) => ({ v, score: user ? matchVacancy(db, user, v).score : undefined }))
      .sort((a, b) => (sort === 'match' && user ? (b.score ?? 0) - (a.score ?? 0) : sort === 'salary' ? b.v.salaryMax - a.v.salaryMax : b.v.createdAt.localeCompare(a.v.createdAt)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, user, q, sp, type, sort])

  const picks = user ? [...scored].filter((x) => !applied.has(x.v.id)).sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 3) : []

  return (
    <div className="page py-8">
      <SectionHeader
        eyebrow="Vakansiyalar"
        title="Tam ştat, part-time, təcrübə və layihələr"
        description="Hər vakansiyada maaş aralığı açıqdır. İşəgötürən 7 gün ərzində cavab verməlidir — cavabsız müraciət olmur."
        action={
          isClient ? (
            <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
              Vakansiya yerləşdir
            </Button>
          ) : undefined
        }
      />

      {picks.length > 0 && (
        <div className="mt-6 rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-5">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Sparkles className="size-5 text-brand-600" aria-hidden /> Bu gün sənin üçün 3 seçim
          </p>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {picks.map(({ v, score }) => (
              <VacancyCard key={v.id} v={v} score={score} className="h-full" />
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Vəzifə, şirkət və ya bacarıq" leading={<Search className="size-4" />} aria-label="Vakansiya axtar" />
        </div>
        <Select value={sp.get('city') ?? ''} onChange={(e) => setParam('city', e.target.value)} aria-label="Şəhər" className="md:w-48">
          <option value="">Bütün şəhərlər</option>
          {CITIES.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sıralama" className="md:w-48">
          {user && <option value="match">Uyğunluğa görə</option>}
          <option value="new">Ən yeni</option>
          <option value="salary">Maaşa görə</option>
        </Select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <Chip key={t.id} active={type === t.id} onClick={() => setParam('type', t.id || undefined)}>
            {t.label}
          </Chip>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-line md:block" />
        {[
          ['remote', 'Uzaqdan'],
          ['student', 'Tələbəyə uyğun'],
          ['home', 'Evdən iş'],
          ['a11y', 'Əlçatan iş yeri'],
          ['dma', 'DMA yönləndirməsi'],
        ].map(([k, label]) => (
          <Chip key={k} active={flag(k)} onClick={() => setParam(k, flag(k) ? undefined : '1')}>
            {label}
          </Chip>
        ))}
      </div>

      <p className="mt-5 text-sm text-muted">
        <b className="text-ink">{scored.length}</b> vakansiya{user ? ' · uyğunluq sənin bacarıq və sübutlarına görə hesablanır' : ' · uyğunluq faizini görmək üçün daxil olun'}
      </p>
      <div className="mt-3 space-y-3">
        {scored.map(({ v, score }) => (
          <VacancyCard key={v.id} v={v} score={score} applied={applied.has(v.id)} />
        ))}
        {!scored.length && <EmptyState icon={<Briefcase className="size-6" />} title="Bu filtrlərlə vakansiya tapılmadı" description="Filtrləri azaldın və ya uzaqdan işləri seçin." />}
      </div>

      <Notice tone="info" icon={<ShieldCheck className="size-5" />} className="mt-6" title="Vakansiyalar nümayiş məqsədlidir">
        Şirkətlər uydurmadır. Real versiyada vakansiyalar işəgötürənlərdən və DMA-nın elektron əmək birjasından (inteqrasiya ilə) gələcək.
      </Notice>

      {user && <PostVacancyModal open={open} onClose={() => setOpen(false)} employerId={user.id} />}
    </div>
  )
}

function PostVacancyModal({ open, onClose, employerId }: { open: boolean; onClose: () => void; employerId: string }) {
  const [f, setF] = useState<VacancyInput>({ title: '', company: '', type: 'parttime', mode: 'remote', city: 'Bakı', salaryMin: 300, salaryMax: 500, hoursPerWeek: 20, skills: [], description: '', studentFriendly: true, homeFriendly: true, accessible: false })
  const set = <K extends keyof VacancyInput>(k: K, v: VacancyInput[K]) => setF((x) => ({ ...x, [k]: v }))
  const submit = () => {
    try {
      createVacancy(employerId, f)
      toast.success('Vakansiya yerləşdirildi', '7 gün cavab zəmanəti aktivdir.')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <Modal open={open} onClose={onClose} title="Vakansiya yerləşdir" description="Maaş aralığı məcburidir — Compass-da gizli maaş yoxdur." size="lg" footer={<Button onClick={submit}>Yerləşdir</Button>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vəzifə" required>
          {(id) => <Input id={id} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Məs.: SMM menecer (part-time)" />}
        </Field>
        <Field label="Şirkət">
          {(id) => <Input id={id} value={f.company} onChange={(e) => set('company', e.target.value)} />}
        </Field>
        <Field label="Növ">
          {(id) => <Select id={id} value={f.type} onChange={(e) => set('type', e.target.value as Vacancy['type'])}>
            <option value="fulltime">Tam ştat</option>
            <option value="parttime">Part-time</option>
            <option value="internship">Təcrübə</option>
            <option value="project">Layihə</option>
          </Select>}
        </Field>
        <Field label="İş forması">
          {(id) => <Select id={id} value={f.mode} onChange={(e) => set('mode', e.target.value as Vacancy['mode'])}>
            <option value="remote">Uzaqdan</option>
            <option value="hybrid">Hibrid</option>
            <option value="office">Ofisdə</option>
          </Select>}
        </Field>
        <Field label="Maaş (min, AZN)" required>
          {(id) => <Input id={id} type="number" min={1} value={f.salaryMin} onChange={(e) => set('salaryMin', Number(e.target.value))} />}
        </Field>
        <Field label="Maaş (maks, AZN)" required>
          {(id) => <Input id={id} type="number" min={1} value={f.salaryMax} onChange={(e) => set('salaryMax', Number(e.target.value))} />}
        </Field>
        <Field label="Həftəlik saat">
          {(id) => <Input id={id} type="number" min={2} max={60} value={f.hoursPerWeek} onChange={(e) => set('hoursPerWeek', Number(e.target.value))} />}
        </Field>
        <Field label="Şəhər">
          {(id) => <Select id={id} value={f.city} onChange={(e) => set('city', e.target.value)} disabled={f.mode === 'remote'}>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </Select>}
        </Field>
      </div>
      <div className="mt-4">
        <p className="label">Tələb olunan bacarıqlar (ən çox 4)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.map((s) => (
            <Chip key={s.id} active={f.skills.includes(s.id)} onClick={() => set('skills', f.skills.includes(s.id) ? f.skills.filter((x) => x !== s.id) : [...f.skills, s.id].slice(0, 4))}>
              {s.name}
            </Chip>
          ))}
        </div>
      </div>
      <Field label="Təsvir" className="mt-4">
        {(id) => <Textarea id={id} rows={3} value={f.description} onChange={(e) => set('description', e.target.value)} />}
      </Field>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <Checkbox label="Tələbəyə uyğun" checked={f.studentFriendly} onChange={(e) => set('studentFriendly', e.target.checked)} />
        <Checkbox label="Evdən mümkündür" checked={f.homeFriendly} onChange={(e) => set('homeFriendly', e.target.checked)} />
        <Checkbox label="Əlçatan iş yeri" checked={f.accessible} onChange={(e) => set('accessible', e.target.checked)} />
      </div>
    </Modal>
  )
}
