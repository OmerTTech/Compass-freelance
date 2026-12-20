import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Plus, Scale, Search } from 'lucide-react'
import { JobCard } from '@/components/marketplace/JobCard'
import { LinkButton } from '@/components/ui/Button'
import { EmptyState, Notice } from '@/components/ui/Display'
import { Chip, Select } from '@/components/ui/Form'
import { CATEGORIES } from '@/config/categories'
import { CITIES } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { textRelevance } from '@/lib/ranking'
import { useAuth, useDB } from '@/store/hooks'

export default function Jobs() {
  usePageTitle('İş elanları')
  const db = useDB()
  const { user, role } = useAuth()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const cat = params.get('cat') ?? ''
  const mode = params.get('mode') ?? 'all'
  const city = params.get('city') ?? ''
  const status = params.get('status') ?? 'open'
  const sort = params.get('sort') ?? 'recent'
  const lane = params.get('lane') ?? ''

  const update = (k: string, v?: string) => {
    const n = new URLSearchParams(params)
    if (v) n.set(k, v)
    else n.delete(k)
    setParams(n, { replace: true })
  }

  const jobs = useMemo(() => {
    let list = db.jobs.filter((j) => (status === 'all' ? j.status !== 'closed' : j.status === status))
    if (cat) list = list.filter((j) => j.categoryId === cat)
    if (lane === 'starter') list = list.filter((j) => j.starter)
    if (lane === 'micro') list = list.filter((j) => j.microtask)
    if (lane === 'ai') list = list.filter((j) => j.aiData)
    if (mode === 'online') list = list.filter((j) => j.deliveryType === 'online')
    if (mode === 'local') list = list.filter((j) => j.deliveryType !== 'online')
    if (city) list = list.filter((j) => j.city === city)
    if (q.trim()) list = list.filter((j) => textRelevance(q, [[j.title, 3], [j.description, 1.5], [j.requirements.map((r) => r.value).join(' '), 1.5]]) > 0.25)
    const count = (id: string) => db.proposals.filter((p) => p.jobId === id && p.status !== 'withdrawn').length
    if (sort === 'budget') list = [...list].sort((a, b) => b.budget - a.budget)
    else if (sort === 'deadline') list = [...list].sort((a, b) => (a.deadline ?? '9').localeCompare(b.deadline ?? '9'))
    else if (sort === 'few') list = [...list].sort((a, b) => count(a.id) - count(b.id))
    else list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return list
  }, [db, cat, mode, city, q, status, sort, lane])

  return (
    <div className="page py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">İş elanları</h1>
          <p className="mt-1 max-w-2xl text-muted">Müştərilərin fərdi tapşırıqları. Hər elanın sabit büdcəsi var — qiymət yarışı yoxdur, freelancerlər yanaşma və keyfiyyətlə müraciət edir.</p>
        </div>
        {(!user || role === 'client') && (
          <LinkButton to="/jobs/new" icon={<Plus className="size-4" />}>
            İş elanı yerləşdir
          </LinkButton>
        )}
      </div>

      <Notice tone="success" icon={<Scale className="size-4" />} className="mt-6" title="Ədalətli müraciət modeli">
        Büdcəni müştəri müəyyən edir. Freelancerlər bir-birinin qiymətini endirmir — müştəri müraciətləri keyfiyyət izahı, portfolio, təhvil müddəti və razılaşma şərtinə görə müqayisə edir.
      </Notice>

      <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="job-search" className="sr-only">
            Elanlarda axtar
          </label>
          <input id="job-search" value={q} onChange={(e) => { setQ(e.target.value); update('q', e.target.value || undefined) }} placeholder="Elanlarda axtar: məs. təqdimat, loqo, tərcümə" className="field h-11 pl-11" />
        </div>
        <Select aria-label="Kateqoriya" value={cat} onChange={(e) => update('cat', e.target.value || undefined)} className="h-11">
          <option value="">Bütün kateqoriyalar</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Şəhər" value={city} onChange={(e) => update('city', e.target.value || undefined)} className="h-11">
          <option value="">Bütün şəhərlər</option>
          {CITIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Sıralama" value={sort} onChange={(e) => update('sort', e.target.value === 'recent' ? undefined : e.target.value)} className="h-11">
          <option value="recent">Ən yeni</option>
          <option value="deadline">Son tarix yaxın</option>
          <option value="budget">Büdcə (yüksəkdən)</option>
          <option value="few">Az müraciət olanlar</option>
        </Select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          ['all', 'Hamısı'],
          ['online', 'Onlayn'],
          ['local', 'Yerli / əyani'],
        ].map(([v, l]) => (
          <Chip key={v} active={mode === v} onClick={() => update('mode', v === 'all' ? undefined : v)}>
            {l}
          </Chip>
        ))}
        <span className="mx-1 hidden w-px bg-line sm:block" />
        {[
          ['open', 'Açıq'],
          ['hired', 'Freelancer seçilib'],
          ['all', 'Hamısı'],
        ].map(([v, l]) => (
          <Chip key={v} active={status === v} onClick={() => update('status', v === 'open' ? undefined : v)}>
            {l}
          </Chip>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Zolaq">
        {[
          ['', 'Bütün elanlar'],
          ['starter', 'İlk gəlir zolağı'],
          ['micro', 'Mikro-tapşırıqlar'],
          ['ai', 'AI məlumat işləri'],
        ].map(([v, l]) => (
          <Chip key={v || 'all-lanes'} active={lane === v} onClick={() => update('lane', v || undefined)} count={v ? db.jobs.filter((j) => j.status === 'open' && (v === 'starter' ? j.starter : v === 'micro' ? j.microtask : j.aiData)).length : undefined}>
            {l}
          </Chip>
        ))}
      </div>
      {lane === 'starter' && (
        <Notice tone="info" className="mt-3" title="İlk gəlir zolağı">
          Bu kiçik işlər yeni başlayanlar üçündür: ilk sifariş, ilk rəy və ilk gəlir. Tamamladıqdan sonra profilinizdə təsdiqlənmiş iş kimi görünür.
        </Notice>
      )}
      <p className="mb-4 mt-6 text-sm text-muted">
        <span className="font-semibold text-ink">{jobs.length}</span> elan
      </p>
      {jobs.length === 0 ? (
        <EmptyState icon={<Briefcase className="size-6" />} title="Uyğun elan tapılmadı" description="Filtrləri dəyişin və ya öz elanınızı yerləşdirin." action={<LinkButton to="/jobs/new">İş elanı yerləşdir</LinkButton>} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {jobs.map((j) => (
            <JobCard
              key={j.id}
              job={j}
              client={db.users.find((u) => u.id === j.clientId)}
              applications={db.proposals.filter((p) => p.jobId === j.id && p.status !== 'withdrawn').length}
              mine={user?.id === j.clientId}
              applied={Boolean(user && db.proposals.some((p) => p.jobId === j.id && p.freelancerId === user.id && p.status !== 'withdrawn'))}
            />
          ))}
        </div>
      )}
    </div>
  )
}
