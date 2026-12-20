import { useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Briefcase, Camera, Check, FileText, FileUp, Info, Link2, Lock, LogOut, RotateCcw, Save, ShieldCheck, Sparkles, Trash2, Upload, UserRound } from 'lucide-react'
import { LocationPicker } from '@/components/marketplace/LocationPicker'
import { PortfolioGrid } from '@/components/profile/Portfolio'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Notice, ProgressBar } from '@/components/ui/Display'
import { Checkbox, Chip, Field, Input, OptionCards, Select, TagInput, Textarea, Toggle } from '@/components/ui/Form'
import { confirm } from '@/components/ui/Overlay'
import { Tabs } from '@/components/ui/Tabs'
import { errorMessage, toast } from '@/components/ui/Toast'
import { CITIES, findCity, LANGUAGES } from '@/config/locations'
import { usePageTitle } from '@/hooks/usePageTitle'
import { extractText, looksLikeLinkedIn, parseCv, SAMPLE_CV, SAMPLE_LINKEDIN, type ParsedCv } from '@/lib/cv'
import { storeImageFile } from '@/lib/idb'
import { profileCompleteness } from '@/lib/metrics'
import { uid } from '@/lib/utils'
import { logout, removeCv, resetDemo, switchRole, updateProfile } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { RolePreference, User } from '@/types'

type Tab = 'profile' | 'cv' | 'portfolio' | 'links' | 'privacy' | 'account'

export default function Settings() {
  usePageTitle('Profil və ayarlar')
  const { user, role } = useAuth()
  const db = useDB()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'profile'
  if (!user) return null
  const completeness = profileCompleteness(db, user)
  return (
    <div className="page max-w-5xl py-8">
      <h1 className="text-3xl font-bold tracking-tight">Profil və ayarlar</h1>
      {params.get('welcome') && (
        <Notice tone="success" className="mt-4" icon={<Sparkles className="size-4" />} title="Xoş gəldiniz! 3 addımda ilk sifarişə hazırlaşın">
          1) Profil məlumatlarını və şəkli əlavə edin, 2) CV-ni idxal edin və ya təcrübənizi yazın, 3) ilk xidmətinizi yayımlayın.{' '}
          {role !== 'freelancer' && (
            <button type="button" className="font-semibold underline" onClick={() => switchRole('freelancer')}>
              Freelancer rejiminə keç
            </button>
          )}
        </Notice>
      )}
      <div className="card mt-5 flex flex-wrap items-center gap-4 p-4">
        <Avatar user={user} size={48} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Profilin tamlığı: {completeness.percent}%</p>
          <ProgressBar value={completeness.percent / 100} className="mt-2 max-w-md" label="Profilin tamlığı" />
        </div>
        <LinkButton to={`/freelancers/${user.id}`} variant="secondary" size="sm">
          Açıq profilə bax
        </LinkButton>
      </div>
      <Tabs<Tab>
        className="mt-6"
        value={tab}
        onChange={(t) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true })}
        items={[
          { value: 'profile', label: 'Profil', icon: <UserRound className="size-4" /> },
          { value: 'cv', label: 'CV və LinkedIn', icon: <FileText className="size-4" /> },
          { value: 'portfolio', label: 'Portfolio', icon: <Briefcase className="size-4" /> },
          { value: 'links', label: 'Linklər', icon: <Link2 className="size-4" /> },
          { value: 'privacy', label: 'Məxfilik və məkan', icon: <Lock className="size-4" /> },
          { value: 'account', label: 'Hesab', icon: <ShieldCheck className="size-4" /> },
        ]}
      />
      <div className="mt-6">
        {tab === 'profile' && <ProfileTab user={user} />}
        {tab === 'cv' && <CvTab user={user} />}
        {tab === 'portfolio' && <PortfolioGrid items={db.portfolio.filter((p) => p.userId === user.id)} ownerView />}
        {tab === 'links' && <LinksTab user={user} />}
        {tab === 'privacy' && <PrivacyTab user={user} />}
        {tab === 'account' && <AccountTab user={user} />}
      </div>
    </div>
  )
}

function ProfileTab({ user }: { user: User }) {
  const [f, setF] = useState({ firstName: user.firstName, lastName: user.lastName, headline: user.headline ?? '', bio: user.bio ?? '', city: user.city, district: user.district, languages: user.languages, skills: user.skills, workPreferences: user.workPreferences })
  const avatarInput = useRef<HTMLInputElement>(null)
  const save = () => {
    if (!f.firstName.trim() || !f.lastName.trim()) return toast.error('Ad və soyad boş ola bilməz')
    updateProfile(user.id, { ...f, headline: f.headline.trim() || undefined, bio: f.bio.trim() || undefined })
    toast.success('Profil yadda saxlanıldı')
  }
  const setAvatar = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Şəkil faylı seçin')
    updateProfile(user.id, { avatar: await storeImageFile(file, 600) })
    toast.success('Profil şəkli yeniləndi')
  }
  return (
    <div className="card space-y-5 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar user={user} size={80} />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={<Camera className="size-4" />} onClick={() => avatarInput.current?.click()}>
            Şəkil yüklə
          </Button>
          {user.avatar && (
            <Button variant="ghost" onClick={() => updateProfile(user.id, { avatar: undefined })}>
              Sil
            </Button>
          )}
          <input ref={avatarInput} type="file" accept="image/*" className="sr-only" aria-label="Profil şəkli yüklə" onChange={(e) => void setAvatar(e.target.files?.[0])} />
        </div>
        <p className="w-full text-xs text-muted">Şəkil yalnız bu brauzerdə saxlanılır (demo).</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ad" required>
          {(id) => <Input id={id} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />}
        </Field>
        <Field label="Soyad" required>
          {(id) => <Input id={id} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />}
        </Field>
      </div>
      <Field label="Peşəkar başlıq" help="məs. “Təqdimat dizayneri · PowerPoint və Canva”">
        {(id) => <Input id={id} value={f.headline} maxLength={80} onChange={(e) => setF({ ...f, headline: e.target.value })} />}
      </Field>
      <Field label="Haqqımda" help={`${f.bio.length} simvol · Nə edirsiniz, kimlər üçün, necə işləyirsiniz?`}>
        {(id) => <Textarea id={id} rows={5} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Şəhər" help="Profildə yalnız təxmini məkan göstərilir.">
          {(id) => (
            <Select id={id} value={f.city ?? ''} onChange={(e) => setF({ ...f, city: e.target.value || undefined, district: undefined })}>
              <option value="">Seçilməyib</option>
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
            <Select id={id} value={f.district ?? ''} disabled={!f.city} onChange={(e) => setF({ ...f, district: e.target.value || undefined })}>
              <option value="">Seçilməyib</option>
              {findCity(f.city)?.districts.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <fieldset>
        <legend className="label">Dillər</legend>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <Chip key={l} active={f.languages.includes(l)} onClick={() => setF({ ...f, languages: f.languages.includes(l) ? f.languages.filter((x) => x !== l) : [...f.languages, l] })}>
              {l}
            </Chip>
          ))}
        </div>
      </fieldset>
      <Field label="Bacarıqlar" help="Enter ilə əlavə edin (məs. PowerPoint, Excel, Canva)">
        {(id) => <TagInput id={id} value={f.skills} onChange={(v) => setF({ ...f, skills: v })} placeholder="Bacarıq əlavə et…" max={15} />}
      </Field>
      <fieldset className="space-y-3 rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-medium text-ink-soft">İş tərcihləri</legend>
        <Toggle checked={f.workPreferences.remote} onChange={(v) => setF({ ...f, workPreferences: { ...f.workPreferences, remote: v } })} label="Məsafədən işləyirəm" />
        <Toggle checked={f.workPreferences.local} onChange={(v) => setF({ ...f, workPreferences: { ...f.workPreferences, local: v } })} label="Yerli / əyani xidmət göstərirəm" />
        <Field label="Əlçatanlıq">
          {(id) => (
            <Select id={id} value={f.workPreferences.availability} onChange={(e) => setF({ ...f, workPreferences: { ...f.workPreferences, availability: e.target.value as User['workPreferences']['availability'] } })}>
              <option value="full">Tam gün</option>
              <option value="part">Yarım gün</option>
              <option value="weekends">Həftə sonları</option>
            </Select>
          )}
        </Field>
      </fieldset>
      <Button onClick={save} icon={<Save className="size-4" />}>
        Yadda saxla
      </Button>
    </div>
  )
}

/* ---------------- CV və LinkedIn ---------------- */

interface Review {
  parsed: ParsedCv
  fileName?: string
  source: 'pdf' | 'docx' | 'manual' | 'linkedin-text' | 'linkedin-pdf'
  raw: string
  pick: Record<string, boolean>
}

function CvTab({ user }: { user: User }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const liInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [liBusy, setLiBusy] = useState(false)
  const [manual, setManual] = useState('')
  const [manualKind, setManualKind] = useState<'manual' | 'linkedin-text'>('manual')
  const [review, setReview] = useState<Review | null>(null)
  const [linkedin, setLinkedin] = useState(user.links.linkedin ?? '')

  const startReview = (raw: string, source: Review['source'], fileName?: string, nameHint?: string) => {
    const parsed = parseCv(raw, { linkedin: source === 'linkedin-pdf' || source === 'linkedin-text', nameHint })
    if (!raw.trim()) {
      toast.error('Mətn tapılmadı', 'Skan edilmiş PDF ola bilər — mətni əl ilə yapışdırın.')
      return
    }
    setReview({
      parsed,
      fileName,
      source,
      raw,
      pick: { headline: Boolean(parsed.headline), summary: Boolean(parsed.summary), skills: parsed.skills.length > 0, languages: parsed.languages.length > 0, experience: parsed.experience.length > 0, education: parsed.education.length > 0, certificates: parsed.certificates.length > 0, linkedin: Boolean(parsed.linkedin), github: Boolean(parsed.github), website: Boolean(parsed.website) },
    })
    toast.success('Məlumat çıxarıldı — yoxlayın', 'Heç nə avtomatik dərc edilmir.')
  }

  const onFile = async (file?: File, linkedinMode = false) => {
    if (!file) return
    if (file.size > 10_000_000) return toast.error('Fayl 10 MB-dan böyükdür')
    if (linkedinMode && !/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return toast.error('LinkedIn faylı PDF olmalıdır', 'LinkedIn-də "Daha çox → PDF kimi saxla" ilə yüklənən faylı seçin.')
    const setB = linkedinMode ? setLiBusy : setBusy
    setB(true)
    try {
      const { text, source, nameHint } = await extractText(file)
      const isLi = linkedinMode || (source === 'pdf' && looksLikeLinkedIn(text))
      if (isLi && !linkedinMode) toast.info('LinkedIn profil PDF-i tanındı', 'LinkedIn formatına uyğun oxunur.')
      startReview(text, isLi ? 'linkedin-pdf' : source === 'manual' ? 'manual' : source, file.name, nameHint)
    } catch (e) {
      toast.error('Fayl oxunmadı', errorMessage(e))
    } finally {
      setB(false)
      if (fileInput.current) fileInput.current.value = ''
      if (liInput.current) liInput.current.value = ''
    }
  }

  const confirmImport = () => {
    if (!review) return
    const p = review.parsed
    const k = review.pick
    const patch: Partial<User> = {
      cv: { fileName: review.fileName, uploadedAt: new Date().toISOString(), rawText: review.raw.slice(0, 20000), source: review.source },
      links: { ...user.links },
    }
    if (k.headline && p.headline) patch.headline = p.headline
    if (k.summary && p.summary) patch.bio = p.summary
    if (k.skills) patch.skills = [...new Set([...user.skills, ...p.skills])].slice(0, 15)
    if (k.languages) patch.languages = [...new Set([...user.languages, ...p.languages])]
    if (k.experience) patch.experience = [...p.experience.filter((x) => x.title), ...user.experience]
    if (k.education) patch.education = [...p.education.filter((x) => x.school), ...user.education]
    if (k.certificates) patch.certificates = [...new Set([...user.certificates, ...p.certificates])]
    if (k.linkedin && p.linkedin) patch.links!.linkedin = p.linkedin
    if (k.github && p.github) patch.links!.github = p.github
    if (k.website && p.website) patch.links!.website = p.website
    updateProfile(user.id, patch)
    setReview(null)
    toast.success('Seçilmiş məlumatlar profilə əlavə edildi', 'CV özü açıq paylaşılmır. Məxfilik bölməsində idarə edə bilərsiniz.')
  }

  if (review) {
    const p = review.parsed
    const set = (patch: Partial<ParsedCv>) => setReview({ ...review, parsed: { ...p, ...patch } })
    const pick = (key: string, v: boolean) => setReview({ ...review, pick: { ...review.pick, [key]: v } })
    return (
      <div className="card space-y-5 p-6">
        <div>
          <h2 className="text-lg font-semibold">Çıxarılan məlumatları yoxlayın</h2>
          <p className="text-sm text-muted">{review.fileName ? `Fayl: ${review.fileName}` : 'Əl ilə daxil edilmiş mətn'} · Səhv sahələri düzəldin və profilə əlavə ediləcəkləri seçin.</p>
        </div>
        {(p.email || p.phone) && (
          <Notice tone="info" icon={<Lock className="size-4" />}>
            Tapılan əlaqə məlumatı ({[p.email, p.phone].filter(Boolean).join(', ')}) profilə əlavə edilmir və heç vaxt açıq göstərilmir.
          </Notice>
        )}
        <ReviewRow label="Peşəkar başlıq" checked={review.pick.headline} onCheck={(v) => pick('headline', v)}>
          <Input value={p.headline ?? ''} onChange={(e) => set({ headline: e.target.value })} aria-label="Peşəkar başlıq" />
        </ReviewRow>
        <ReviewRow label="Haqqımda (xülasə)" checked={review.pick.summary} onCheck={(v) => pick('summary', v)}>
          <Textarea rows={3} value={p.summary ?? ''} onChange={(e) => set({ summary: e.target.value })} aria-label="Xülasə" />
        </ReviewRow>
        <ReviewRow label="Bacarıqlar" checked={review.pick.skills} onCheck={(v) => pick('skills', v)}>
          <TagInput value={p.skills} onChange={(v) => set({ skills: v })} max={15} />
        </ReviewRow>
        <ReviewRow label="Dillər" checked={review.pick.languages} onCheck={(v) => pick('languages', v)}>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((l) => (
              <Chip key={l} active={p.languages.includes(l)} onClick={() => set({ languages: p.languages.includes(l) ? p.languages.filter((x) => x !== l) : [...p.languages, l] })}>
                {l}
              </Chip>
            ))}
          </div>
        </ReviewRow>
        <ReviewRow label={`İş təcrübəsi (${p.experience.length})`} checked={review.pick.experience} onCheck={(v) => pick('experience', v)}>
          <div className="space-y-2">
            {p.experience.map((x, i) => (
              <div key={x.id} className="grid gap-2 rounded-xl bg-canvas p-3 sm:grid-cols-3">
                <Input aria-label="Vəzifə" value={x.title} onChange={(e) => set({ experience: p.experience.map((y, k) => (k === i ? { ...y, title: e.target.value } : y)) })} placeholder="Vəzifə" />
                <Input aria-label="Şirkət" value={x.company} onChange={(e) => set({ experience: p.experience.map((y, k) => (k === i ? { ...y, company: e.target.value } : y)) })} placeholder="Şirkət" />
                <div className="flex gap-2">
                  <Input aria-label="Dövr" value={x.period} onChange={(e) => set({ experience: p.experience.map((y, k) => (k === i ? { ...y, period: e.target.value } : y)) })} placeholder="2023 – indi" />
                  <button type="button" className="rounded-lg px-2 text-muted hover:text-danger" aria-label="Sil" onClick={() => set({ experience: p.experience.filter((_, k) => k !== i) })}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
            <Button size="sm" variant="ghost" onClick={() => set({ experience: [...p.experience, { id: uid('ex'), title: '', company: '', period: '' }] })}>
              + Təcrübə əlavə et
            </Button>
          </div>
        </ReviewRow>
        <ReviewRow label={`Təhsil (${p.education.length})`} checked={review.pick.education} onCheck={(v) => pick('education', v)}>
          <div className="space-y-2">
            {p.education.map((x, i) => (
              <div key={x.id} className="grid gap-2 rounded-xl bg-canvas p-3 sm:grid-cols-3">
                <Input aria-label="Təhsil müəssisəsi" value={x.school} onChange={(e) => set({ education: p.education.map((y, k) => (k === i ? { ...y, school: e.target.value } : y)) })} />
                <Input aria-label="İxtisas" value={x.degree} onChange={(e) => set({ education: p.education.map((y, k) => (k === i ? { ...y, degree: e.target.value } : y)) })} />
                <Input aria-label="Dövr" value={x.period} onChange={(e) => set({ education: p.education.map((y, k) => (k === i ? { ...y, period: e.target.value } : y)) })} />
              </div>
            ))}
          </div>
        </ReviewRow>
        <ReviewRow label="Sertifikatlar" checked={review.pick.certificates} onCheck={(v) => pick('certificates', v)}>
          <TagInput value={p.certificates} onChange={(v) => set({ certificates: v })} max={8} />
        </ReviewRow>
        {(p.linkedin || p.github || p.website) && (
          <div className="space-y-2 rounded-xl border border-line p-4">
            <p className="text-sm font-medium">Linklər</p>
            {p.linkedin && <Checkbox label={`LinkedIn: ${p.linkedin}`} checked={review.pick.linkedin} onChange={(e) => pick('linkedin', e.target.checked)} />}
            {p.github && <Checkbox label={`GitHub: ${p.github}`} checked={review.pick.github} onChange={(e) => pick('github', e.target.checked)} />}
            {p.website && <Checkbox label={`Sayt: ${p.website}`} checked={review.pick.website} onChange={(e) => pick('website', e.target.checked)} />}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={confirmImport} icon={<Check className="size-4" />}>
            Seçilənləri profilə əlavə et
          </Button>
          <Button variant="ghost" onClick={() => setReview(null)}>
            İmtina
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <FileUp className="size-5 text-brand-600" /> CV idxalı (PDF və ya DOCX)
        </h2>
        <ol className="grid gap-2 text-sm text-ink-soft sm:grid-cols-3">
          <li className="rounded-xl bg-canvas p-3">1. Faylı seçin — brauzerdə emal olunur</li>
          <li className="rounded-xl bg-canvas p-3">2. Çıxarılan məlumatı yoxlayın və düzəldin</li>
          <li className="rounded-xl bg-canvas p-3">3. Profilə nəyin əlavə ediləcəyini seçin</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button loading={busy} icon={<Upload className="size-4" />} onClick={() => fileInput.current?.click()}>
            CV faylı seç
          </Button>
          <input ref={fileInput} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" aria-label="CV faylı seç" onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        <p className="text-xs leading-relaxed text-muted">Fayl heç bir serverə və ya xarici AI xidmətinə göndərilmir. Skan edilmiş (şəkil) PDF-lər üçün OCR bu versiyada yoxdur — mətni aşağıda əl ilə yapışdıra bilərsiniz.</p>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Mətni əl ilə yapışdırın</h2>
        <OptionCards
          name="Mətnin mənbəyi"
          value={manualKind}
          onChange={setManualKind}
          options={[
            { value: 'manual', label: 'CV mətni' },
            { value: 'linkedin-text', label: 'LinkedIn profil mətni', description: 'Açıq profilinizdən kopyaladığınız mətn' },
          ]}
        />
        <Textarea rows={8} value={manual} onChange={(e) => setManual(e.target.value)} aria-label="CV və ya LinkedIn mətni" placeholder="Ad Soyad&#10;Peşəkar başlıq&#10;&#10;İş təcrübəsi&#10;…&#10;Təhsil&#10;…&#10;Bacarıqlar&#10;…" />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={!manual.trim()} onClick={() => startReview(manual, manualKind)}>
            Məlumatı çıxar
          </Button>
          <Button variant="ghost" onClick={() => setManual(SAMPLE_CV)} icon={<Sparkles className="size-4" />}>
            Nümunə CV mətni (demo)
          </Button>
        </div>
      </section>

      <section className="card space-y-4 p-6" id="linkedin">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Link2 className="size-5 text-brand-600" /> LinkedIn-dən idxal
        </h2>
        <ol className="grid gap-2 text-sm text-ink-soft sm:grid-cols-3">
          <li className="rounded-xl bg-canvas p-3">
            1. LinkedIn-də <b>öz profilinizi</b> açın → <b>Daha çox (More)</b> → <b>PDF kimi saxla (Save to PDF)</b>
          </li>
          <li className="rounded-xl bg-canvas p-3">2. Yüklənən PDF faylını buraya seçin — brauzerdə oxunur</li>
          <li className="rounded-xl bg-canvas p-3">3. Təcrübə, təhsil, bacarıq və dilləri yoxlayıb profilə əlavə edin</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button loading={liBusy} icon={<Upload className="size-4" />} onClick={() => liInput.current?.click()}>
            LinkedIn PDF-ini seç
          </Button>
          <input ref={liInput} type="file" accept=".pdf,application/pdf" className="sr-only" aria-label="LinkedIn PDF faylı seç" onChange={(e) => void onFile(e.target.files?.[0], true)} />
          <Button variant="ghost" icon={<Sparkles className="size-4" />} onClick={() => startReview(SAMPLE_LINKEDIN, 'linkedin-text', 'LinkedIn nümunəsi (demo)')}>
            Nümunə LinkedIn profili ilə sına
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-muted">LinkedIn parolunuz heç vaxt soruşulmur. Rəsmi LinkedIn API inteqrasiyası yoxdur və heç bir məlumat LinkedIn-dən avtomatik çəkilmir — yalnız sizin yüklədiyiniz fayl oxunur, heç nə avtomatik dərc edilmir.</p>
        <Field label="LinkedIn profil linki" help="Profilinizdə və canlı CV-də link kimi göstərilir (Məxfilik bölməsindən idarə olunur).">
          {(id) => <Input id={id} type="url" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://www.linkedin.com/in/…" />}
        </Field>
        <Button
          variant="secondary"
          onClick={() => {
            if (linkedin && !/^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/(in|pub|company)\/[^\s]+/i.test(linkedin.trim())) return toast.error('LinkedIn linki düzgün deyil', 'Nümunə: https://www.linkedin.com/in/adiniz')
            updateProfile(user.id, { links: { ...user.links, linkedin: linkedin ? (linkedin.startsWith('http') ? linkedin : `https://${linkedin}`) : undefined } })
            toast.success(linkedin ? 'LinkedIn linki yadda saxlanıldı' : 'LinkedIn linki silindi', linkedin ? 'Məlumatları idxal etmək üçün yuxarıdan LinkedIn PDF-ini yükləyin.' : undefined)
          }}
        >
          Yadda saxla
        </Button>
      </section>

      {user.cv && (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="font-semibold">Saxlanılan CV məlumatı</p>
            <p className="text-sm text-muted">
              {user.cv.fileName ?? 'Əl ilə daxil edilmiş mətn'} · CV mətni yalnız sizə görünür (məxfi). Profilə əlavə etdiyiniz sahələr ayrıca idarə olunur.
            </p>
          </div>
          <Button
            variant="danger"
            icon={<Trash2 className="size-4" />}
            onClick={async () => {
              if (await confirm({ title: 'CV məlumatı silinsin?', description: 'Saxlanılan CV mətni silinəcək. Profilə əlavə etdiyiniz təcrübə və təhsil sahələrini ayrıca redaktə edə bilərsiniz.', confirmLabel: 'Sil', tone: 'danger' })) {
                removeCv(user.id)
                toast.success('CV məlumatı silindi')
              }
            }}
          >
            CV məlumatını sil
          </Button>
        </section>
      )}
    </div>
  )
}

function ReviewRow({ label, checked, onCheck, children }: { label: string; checked: boolean; onCheck: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <Checkbox label={`${label} — profilə əlavə et`} checked={checked} onChange={(e) => onCheck(e.target.checked)} />
      <div className={checked ? 'mt-3' : 'mt-3 opacity-50'}>{children}</div>
    </div>
  )
}

function LinksTab({ user }: { user: User }) {
  const [l, setL] = useState(user.links)
  const fields: Array<[keyof User['links'], string, string]> = [
    ['website', 'Veb sayt', 'https://'],
    ['github', 'GitHub', 'https://github.com/…'],
    ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/…'],
    ['behance', 'Behance / Dribbble', 'https://'],
    ['instagram', 'Instagram', 'https://instagram.com/…'],
    ['other', 'Digər', 'https://'],
  ]
  const save = () => {
    const next = { ...l }
    for (const [k, label] of fields) {
      let v = next[k]?.trim()
      if (v && !/^https?:\/\//i.test(v) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) v = `https://${v}` // "linkedin.com/in/ad" → https://…
      if (v && !/^https?:\/\/\S+\.\S+/.test(v)) return toast.error(`${label}: link düzgün deyil`, 'Nümunə: https://www.linkedin.com/in/adiniz')
      next[k] = v || undefined
    }
    setL(next)
    updateProfile(user.id, { links: next })
    toast.success('Linklər yadda saxlanıldı')
  }
  return (
    <div className="card space-y-4 p-6">
      <p className="text-sm text-muted">Müştərilər işlərinizi rahat görsün deyə peşəkar linklər əlavə edin. Doğrulama nişanında “əlavə edilib (təsdiqlənməyib)” kimi göstərilir.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([k, label, ph]) => (
          <Field key={k} label={label}>
            {(id) => <Input id={id} type="text" inputMode="url" autoComplete="url" value={l[k] ?? ''} onChange={(e) => setL({ ...l, [k]: e.target.value || undefined })} placeholder={ph} />}
          </Field>
        ))}
      </div>
      <Button onClick={save} icon={<Save className="size-4" />}>
        Yadda saxla
      </Button>
    </div>
  )
}

function PrivacyTab({ user }: { user: User }) {
  const p = user.privacy
  const set = (patch: Partial<User['privacy']>) => updateProfile(user.id, { privacy: { ...p, ...patch } })
  return (
    <div className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Profilin görünürlüyü</h2>
        <Toggle checked={p.publicProfile} onChange={(v) => set({ publicProfile: v })} label="Açıq profil" description="Söndürülsə, profil və xidmətlər kataloqda görünməz." />
        <Toggle checked={p.portfolioPublic} onChange={(v) => set({ portfolioPublic: v })} label="Açıq portfolio" description="Ayrı-ayrı layihələri gizli də edə bilərsiniz." />
        <Toggle checked={p.linksPublic} onChange={(v) => set({ linksPublic: v })} label="Xarici linklər açıqdır" />
        <Toggle checked={p.cvPublic} onChange={(v) => set({ cvPublic: v })} label="Təcrübə və təhsil (CV) açıqdır" description="Standart olaraq gizlidir. CV faylının özü heç vaxt paylaşılmır." />
        <Toggle checked={p.showDistrict} onChange={(v) => set({ showDistrict: v })} label="Rayonu göstər" description="Söndürülsə, yalnız şəhər göstərilir. Dəqiq ünvan heç vaxt göstərilmir." />
        <Notice tone="info" icon={<Lock className="size-4" />}>
          E-poçt və telefon nömrəniz heç vaxt açıq göstərilmir.
        </Notice>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Axtarış üçün məkan</h2>
        <p className="text-sm text-muted">Yaxınlıqdakı xidmətləri göstərmək üçün istifadə olunur. Brauzer icazəsi məcburi deyil — şəhər və rayonu əl ilə də seçə bilərsiniz.</p>
        <LocationPicker />
      </section>
      <section className="card space-y-3 p-6">
        <h2 className="text-lg font-semibold">Hansı məlumatlar saxlanılır?</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>Profil məlumatları, xidmətlər, elanlar, sifarişlər və mesajlar — yalnız bu brauzerin localStorage-ında (demo).</li>
          <li>Yüklənmiş şəkil və fayllar — bu brauzerin IndexedDB-sində; heç bir serverə göndərilmir.</li>
          <li>Parol — SHA-256 heşi (açıq mətn saxlanılmır).</li>
          <li>Məkan — yalnız razılıq verdikdə, ~1 km dəqiqliklə.</li>
          <li>Kart, CVV, OTP, şəxsiyyət vəsiqəsi və PIN məlumatları — heç vaxt soruşulmur və saxlanılmır.</li>
        </ul>
      </section>
    </div>
  )
}

function AccountTab({ user }: { user: User }) {
  const nav = useNavigate()
  const { role } = useAuth()
  const [pref, setPref] = useState<RolePreference>(user.rolePreference)
  return (
    <div className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">Hesab növü</h2>
        <OptionCards<RolePreference>
          name="Hesab növü"
          value={pref}
          columns={3}
          onChange={(v) => {
            setPref(v)
            updateProfile(user.id, { rolePreference: v })
            if (v === 'client' && role === 'freelancer') switchRole('client')
            if (v === 'freelancer' && role === 'client') switchRole('freelancer')
            toast.success('Hesab növü yeniləndi')
          }}
          options={[
            { value: 'client', label: 'Müştəri' },
            { value: 'freelancer', label: 'Freelancer' },
            { value: 'both', label: 'Hər ikisi' },
          ]}
        />
        <p className="flex items-start gap-2 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0" /> Aktiv rejimi istənilən vaxt yuxarıdakı profil menyusundan dəyişə bilərsiniz. E-poçt: {user.email}
        </p>
      </section>
      <section className="card space-y-3 p-6">
        <h2 className="text-lg font-semibold">Demo məlumatları</h2>
        <p className="text-sm text-muted">Bütün demo məlumatlarını ilkin vəziyyətə qaytarır: yaradılan xidmətlər, elanlar, sifarişlər, mesajlar və fayllar silinir.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="danger"
            icon={<RotateCcw className="size-4" />}
            onClick={async () => {
              if (await confirm({ title: 'Demo məlumatları sıfırlansın?', confirmLabel: 'Sıfırla', tone: 'danger' })) {
                await resetDemo()
                toast.success('Demo məlumatları sıfırlandı')
                nav('/')
              }
            }}
          >
            Demo məlumatları sıfırla
          </Button>
          <Button
            variant="secondary"
            icon={<LogOut className="size-4" />}
            onClick={() => {
              logout()
              nav('/')
            }}
          >
            Çıxış
          </Button>
        </div>
      </section>
    </div>
  )
}
