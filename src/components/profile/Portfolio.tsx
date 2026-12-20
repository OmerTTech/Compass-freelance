import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Code2, Copy, ExternalLink, Eye, Globe2, Link2, Pencil, PlayCircle, Plus, Share2, Trash2 } from 'lucide-react'
import { Badge, DemoBadge, EmptyState } from '@/components/ui/Display'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, TagInput, Textarea } from '@/components/ui/Form'
import { Modal, confirm } from '@/components/ui/Overlay'
import { StoredImage } from '@/components/ui/StoredImage'
import { Chip } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { Gallery } from '@/components/marketplace/Gallery'
import { ImageUploader } from '@/components/forms/Uploaders'
import { deletePortfolio, recordPortfolioView, savePortfolio, type PortfolioInput } from '@/store/actions'
import type { PortfolioItem, ProjectType } from '@/types'

export const PROJECT_TYPE_LABEL: Record<ProjectType, string> = {
  client: 'Müştəri layihəsi',
  personal: 'Şəxsi layihə',
  practice: 'Təcrübə layihəsi',
  academic: 'Akademik layihə',
}

const TYPE_TONE: Record<ProjectType, 'success' | 'brand' | 'neutral' | 'warn'> = { client: 'success', personal: 'brand', practice: 'neutral', academic: 'warn' }

export function PortfolioGrid({ items, ownerView, openId }: { items: PortfolioItem[]; ownerView?: boolean; openId?: string | null }) {
  const [filter, setFilter] = useState<ProjectType | 'all'>('all')
  const [open, setOpen] = useState<PortfolioItem | null>(() => (openId ? items.find((i) => i.id === openId) ?? null : null))
  const [edit, setEdit] = useState<PortfolioItem | 'new' | null>(null)
  const shown = filter === 'all' ? items : items.filter((i) => i.projectType === filter)
  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const i of items) c[i.projectType] = (c[i.projectType] ?? 0) + 1
    return c
  }, [items])

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')} count={items.length}>
          Hamısı
        </Chip>
        {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) =>
          counts[t] ? (
            <Chip key={t} active={filter === t} onClick={() => setFilter(t)} count={counts[t]}>
              {PROJECT_TYPE_LABEL[t]}
            </Chip>
          ) : null,
        )}
        {ownerView && (
          <Button size="sm" className="ml-auto" icon={<Plus className="size-4" />} onClick={() => setEdit('new')}>
            Post paylaş
          </Button>
        )}
      </div>
      {shown.length === 0 ? (
        <EmptyState title="Hələ portfolio işi yoxdur" description={ownerView ? 'Gördüyünüz işləri — hətta təcrübə layihələrini — əlavə edin. Müştərilər nə bacardığınızı buradan görür.' : 'Bu freelancer hələ portfolio əlavə etməyib.'} action={ownerView ? <Button onClick={() => setEdit('new')} icon={<Plus className="size-4" />}>İlk layihəni əlavə et</Button> : undefined} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <article key={p.id} className="group relative overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lift">
              <button type="button" onClick={() => setOpen(p)} className="block w-full text-left" aria-label={`${p.title} — ətraflı`}>
                <StoredImage src={p.images[0]} alt={p.title} className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
                <div className="p-4">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    <Badge tone={TYPE_TONE[p.projectType]}>{PROJECT_TYPE_LABEL[p.projectType]}</Badge>
                    {p.visibility === 'private' && <Badge tone="dark">Gizli</Badge>}
                    {p.isDemo && <DemoBadge />}
                  </div>
                  <h4 className="font-semibold leading-snug text-ink">{p.title}</h4>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{p.description}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted">
                    <Eye className="size-3.5" /> {p.views} baxış {p.completedAt && `· ${p.completedAt}`}
                  </p>
                </div>
              </button>
              {ownerView && (
                <div className="absolute right-3 top-3 flex gap-1">
                  <button type="button" onClick={() => setEdit(p)} className="rounded-lg bg-white/90 p-1.5 text-ink shadow-sm hover:bg-white" aria-label={`${p.title} redaktə et`}>
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (await confirm({ title: 'Layihə silinsin?', description: `"${p.title}" portfoliodan silinəcək.`, confirmLabel: 'Sil', tone: 'danger' })) {
                        deletePortfolio(p.userId, p.id)
                        toast.success('Layihə silindi')
                      }
                    }}
                    className="rounded-lg bg-white/90 p-1.5 text-danger shadow-sm hover:bg-white"
                    aria-label={`${p.title} sil`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      <PortfolioModal item={open} onClose={() => setOpen(null)} />
      {edit && <PortfolioEditor item={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  )
}

function PortfolioModal({ item, onClose }: { item: PortfolioItem | null; onClose: () => void }) {
  useEffect(() => {
    if (item) recordPortfolioView(item.id)
  }, [item])
  if (!item) return null
  const links = [
    item.links.external && { href: item.links.external, label: 'Layihə linki', icon: <ExternalLink className="size-4" /> },
    item.links.website && { href: item.links.website, label: 'Veb sayt', icon: <Globe2 className="size-4" /> },
    item.links.github && { href: item.links.github, label: 'GitHub', icon: <Code2 className="size-4" /> },
    item.links.video && { href: item.links.video, label: 'Video', icon: <PlayCircle className="size-4" /> },
  ].filter(Boolean) as Array<{ href: string; label: string; icon: ReactNode }>
  return (
    <Modal open onClose={onClose} title={item.title} size="xl">
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Gallery images={item.images} title={item.title} />
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone={TYPE_TONE[item.projectType]}>{PROJECT_TYPE_LABEL[item.projectType]}</Badge>
            {item.isDemo && <DemoBadge />}
          </div>
          {item.projectType !== 'client' && <p className="rounded-xl bg-canvas px-3 py-2 text-xs text-muted">Bu, ödənişli müştəri işi deyil — {PROJECT_TYPE_LABEL[item.projectType].toLowerCase()} kimi təqdim olunur.</p>}
          <p className="text-sm leading-relaxed text-ink-soft">{item.description}</p>
          <dl className="space-y-2 text-sm">
            {item.role && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Rol</dt>
                <dd className="font-medium">{item.role}</dd>
              </div>
            )}
            {item.completedAt && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Tamamlanma</dt>
                <dd className="font-medium">{item.completedAt}</dd>
              </div>
            )}
          </dl>
          {item.skills.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Bacarıqlar</p>
              <div className="flex flex-wrap gap-1.5">
                {item.skills.map((s) => (
                  <span key={s} className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          <SharePanel item={item} />
          {links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink-soft hover:border-brand-300">
                  {l.icon} {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

/** Portfolio postunun açıq linki: profil səhifəsi + bu post (hash router). */
export function portfolioUrl(item: Pick<PortfolioItem, 'id' | 'userId'>): string {
  const base = typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}`
  return `${base}#/freelancers/${item.userId}?tab=portfolio&p=${item.id}`
}

function SharePanel({ item }: { item: PortfolioItem }) {
  const url = portfolioUrl(item)
  const tags = item.skills.slice(0, 5).map((s) => '#' + s.replace(/[^\p{L}\p{N}]+/gu, '')).filter((s) => s.length > 1).join(' ')
  const post = `${item.title}\n\n${item.description}${tags ? `\n\n${tags}` : ''}\n\nPortfolio: ${url}`
  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(msg)
    } catch {
      toast.error('Kopyalamaq alınmadı — mətni əl ilə seçin.')
    }
  }
  if (item.visibility !== 'public') return <p className="rounded-xl bg-canvas px-3 py-2 text-xs text-muted">Bu post gizlidir — paylaşmaq üçün görünürlüyü "Açıq" edin.</p>
  return (
    <div className="rounded-2xl border border-line p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
        <Share2 className="size-3.5" aria-hidden /> Paylaş
      </p>
      <div className="flex flex-wrap gap-2">
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A66C2] px-3 py-2 text-sm font-semibold text-white hover:opacity-90">
          <span aria-hidden className="flex size-4 items-center justify-center rounded-[3px] bg-white text-[10px] font-black leading-none text-[#0A66C2]">in</span> LinkedIn-də paylaş
        </a>
        <button type="button" onClick={() => void copy(url, 'Link kopyalandı')} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink-soft hover:border-brand-300">
          <Link2 className="size-4" aria-hidden /> Linki kopyala
        </button>
        <button type="button" onClick={() => void copy(post, 'Post mətni kopyalandı')} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink-soft hover:border-brand-300">
          <Copy className="size-4" aria-hidden /> Post mətnini kopyala
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">LinkedIn-in öz paylaşma pəncərəsi açılır — Compass sizin adınızdan heç nə dərc etmir.</p>
    </div>
  )
}

const EMPTY: PortfolioInput = { title: '', description: '', images: [], projectType: 'personal', skills: [], links: {}, visibility: 'public' }

export function PortfolioEditor({ item, onClose, userId }: { item?: PortfolioItem; onClose: () => void; userId?: string }) {
  const [f, setF] = useState<PortfolioInput>(item ? { title: item.title, description: item.description, images: item.images, projectType: item.projectType, skills: item.skills, links: item.links, completedAt: item.completedAt, role: item.role, visibility: item.visibility } : EMPTY)
  const owner = item?.userId ?? userId
  const save = () => {
    if (!owner) return
    try {
      savePortfolio(owner, { ...f, images: f.images.length ? f.images : [`gen:marketing:${Math.floor(Math.random() * 900) + 100}`] }, item?.id)
      toast.success(item ? 'Layihə yeniləndi' : 'Layihə portfolioya əlavə edildi')
      onClose()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  const set = <K extends keyof PortfolioInput>(k: K, v: PortfolioInput[K]) => setF((p) => ({ ...p, [k]: v }))
  return (
    <Modal
      open
      onClose={onClose}
      title={item ? 'Postu redaktə et' : 'Portfolio postu paylaş'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            İmtina
          </Button>
          <Button onClick={save}>Yadda saxla</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Layihənin adı" required className="sm:col-span-2">
          {(id) => <Input id={id} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="məs. Kafe üçün menyu dizaynı" data-autofocus />}
        </Field>
        <Field label="Təsvir" required className="sm:col-span-2" help="Problem, sizin rolunuz və nəticə.">
          {(id) => <Textarea id={id} value={f.description} onChange={(e) => set('description', e.target.value)} rows={4} />}
        </Field>
        <Field label="Layihə növü" required help="Təcrübə işini ödənişli müştəri işi kimi təqdim etməyin.">
          {(id) => (
            <Select id={id} value={f.projectType} onChange={(e) => set('projectType', e.target.value as ProjectType)}>
              {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => (
                <option key={t} value={t}>
                  {PROJECT_TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Layihədə rolunuz">{(id) => <Input id={id} value={f.role ?? ''} onChange={(e) => set('role', e.target.value)} placeholder="məs. Dizayner" />}</Field>
        <Field label="Tamamlanma tarixi">{(id) => <Input id={id} type="month" value={f.completedAt ?? ''} onChange={(e) => set('completedAt', e.target.value)} />}</Field>
        <Field label="Görünürlük">
          {(id) => (
            <Select id={id} value={f.visibility} onChange={(e) => set('visibility', e.target.value as 'public' | 'private')}>
              <option value="public">Açıq — profildə görünür</option>
              <option value="private">Gizli — yalnız mən görürəm</option>
            </Select>
          )}
        </Field>
        <Field label="İstifadə olunan bacarıqlar" className="sm:col-span-2" help="Enter ilə əlavə edin">
          {(id) => <TagInput id={id} value={f.skills} onChange={(v) => set('skills', v)} placeholder="məs. Figma" />}
        </Field>
        <Field label="Layihə linki">{(id) => <Input id={id} type="url" value={f.links.external ?? ''} onChange={(e) => set('links', { ...f.links, external: e.target.value })} placeholder="https://" />}</Field>
        <Field label="Veb sayt">{(id) => <Input id={id} type="url" value={f.links.website ?? ''} onChange={(e) => set('links', { ...f.links, website: e.target.value })} placeholder="https://" />}</Field>
        <Field label="GitHub">{(id) => <Input id={id} type="url" value={f.links.github ?? ''} onChange={(e) => set('links', { ...f.links, github: e.target.value })} placeholder="https://github.com/…" />}</Field>
        <Field label="Video linki">{(id) => <Input id={id} type="url" value={f.links.video ?? ''} onChange={(e) => set('links', { ...f.links, video: e.target.value })} placeholder="https://" />}</Field>
        <div className="sm:col-span-2">
          <p className="label">Şəkillər (örtük + əlavə)</p>
          <ImageUploader value={f.images} onChange={(v) => set('images', v)} />
        </div>
      </div>
    </Modal>
  )
}
