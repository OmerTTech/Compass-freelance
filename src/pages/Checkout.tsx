import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, CheckCircle2, CreditCard, FileSignature, Info, Lock, ShieldCheck } from 'lucide-react'
import { AgreementModal, type AgreementData } from '@/components/orders/AgreementModal'
import { RevisionScopeNote, TermsCard, TermsEditor } from '@/components/orders/Terms'
import { StoredImage } from '@/components/ui/StoredImage'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, EmptyState, KeyValue, Notice, RatingInline } from '@/components/ui/Display'
import { Checkbox, Field, OptionCards, Textarea } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { RULES } from '@/config/app'
import { usePageTitle } from '@/hooks/usePageTitle'
import { projectedCommission } from '@/lib/commission'
import { computeFreelancerStats } from '@/lib/metrics'
import { CLIENT_CONSENT_TEXT, packageTerms, roundsLabel, sameTerms } from '@/lib/terms'
import { audienceShort, isAudienceId, packagePriceFor } from '@/config/audiences'
import { cn, formatMoney, fullName, sleep } from '@/lib/utils'
import { createOrder, switchRole, type OrderDraft } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { AgreementTerms, AudienceId, Order } from '@/types'

type Step = 'terms' | 'payment' | 'done'

export default function Checkout() {
  usePageTitle('Sifarişin rəsmiləşdirilməsi')
  const [params, setParams] = useSearchParams()
  const db = useDB()
  const { user } = useAuth()
  const nav = useNavigate()

  const draft = useMemo<Omit<OrderDraft, 'chosenTerms' | 'requirementsNote'> | { error: string } | null>(() => {
    if (!user) return null
    const serviceId = params.get('service')
    const proposalId = params.get('proposal')
    if (serviceId) {
      const s = db.services.find((x) => x.id === serviceId)
      if (!s) return { error: 'Xidmət tapılmadı.' }
      if (s.status !== 'active') return { error: 'Bu xidmət hazırda dayandırılıb.' }
      if (s.freelancerId === user.id) return { error: 'Öz xidmətinizi sifariş edə bilməzsiniz.' }
      const pkg = s.packages.find((p) => p.id === params.get('pkg')) ?? s.packages[0]
      const audRaw = params.get('aud')
      const aud = isAudienceId(audRaw) && s.audiences?.some((a) => a.id === audRaw) ? audRaw : undefined
      return {
        clientId: user.id,
        freelancerId: s.freelancerId,
        source: 'service',
        serviceId: s.id,
        packageId: pkg.id,
        title: `${s.title} — ${pkg.name} paket${aud ? ` (${audienceShort(aud)})` : ''}`,
        price: packagePriceFor(s, pkg, aud),
        deliveryDays: pkg.deliveryDays,
        scope: [...pkg.features, ...s.included].slice(0, 8),
        offeredTerms: packageTerms(s, pkg),
      }
    }
    if (proposalId) {
      const p = db.proposals.find((x) => x.id === proposalId)
      const job = db.jobs.find((j) => j.id === p?.jobId)
      if (!p || !job) return { error: 'Müraciət tapılmadı.' }
      if (job.clientId !== user.id) return { error: 'Yalnız elan sahibi müraciəti seçə bilər.' }
      if (job.status !== 'open' || ['accepted', 'rejected', 'withdrawn'].includes(p.status)) return { error: 'Bu müraciət artıq seçilə bilməz.' }
      return {
        clientId: user.id,
        freelancerId: p.freelancerId,
        source: 'proposal',
        jobId: job.id,
        proposalId: p.id,
        title: job.title,
        price: job.budget,
        deliveryDays: p.deliveryDays,
        scope: p.scopeIncluded,
        offeredTerms: p.terms,
      }
    }
    return { error: 'Sifariş məlumatı tapılmadı.' }
  }, [params, db, user])

  const [step, setStep] = useState<Step>('terms')
  const [termsChoice, setTermsChoice] = useState<'accept' | 'propose'>('accept')
  const [proposedTerms, setProposedTerms] = useState<AgreementTerms | null>(null)
  const [note, setNote] = useState('')
  const [consent, setConsent] = useState(false)
  const [agreementOpen, setAgreementOpen] = useState(false)
  const [signed, setSigned] = useState(false)
  const [paying, setPaying] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)

  if (!user || !draft) return null
  if (step === 'done' && order) return <CheckoutSuccess order={order} />
  if ('error' in draft) {
    return (
      <div className="page py-16">
        <EmptyState title="Sifarişi davam etdirmək mümkün deyil" description={draft.error} action={<LinkButton to="/services">Xidmətlərə qayıt</LinkButton>} />
      </div>
    )
  }

  const freelancer = db.users.find((u) => u.id === draft.freelancerId)
  const stats = computeFreelancerStats(db, draft.freelancerId)
  const chosenTerms = termsChoice === 'accept' || !proposedTerms ? draft.offeredTerms : proposedTerms
  const agreed = sameTerms(chosenTerms, draft.offeredTerms)
  const commission = projectedCommission(db, draft.freelancerId, draft.price)
  const service = draft.serviceId ? db.services.find((s) => s.id === draft.serviceId) : undefined
  const agreementData: AgreementData = {
    clientName: fullName(user),
    freelancerName: fullName(freelancer),
    title: draft.title,
    price: draft.price,
    deliveryDays: draft.deliveryDays,
    scope: draft.scope,
    terms: chosenTerms,
    freelancerAgreed: agreed,
  }

  const pay = async () => {
    setPaying(true)
    await sleep(1400)
    try {
      const o = createOrder({ ...draft, chosenTerms, requirementsNote: note.trim() || undefined })
      switchRole('client')
      setOrder(o)
      setStep('done')
      toast.success('Demo ödəniş uğurla simulyasiya edildi', 'Real pul tutulmadı.')
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setPaying(false)
    }
  }

  const steps: Array<{ key: Step | 'agreement'; label: string }> = [
    { key: 'terms', label: 'Şərtlər' },
    { key: 'agreement', label: 'Razılaşma' },
    { key: 'payment', label: 'Ödəniş (demo)' },
    { key: 'done', label: 'Təsdiq' },
  ]
  const currentIdx = step === 'terms' ? (signed ? 1 : 0) : step === 'payment' ? 2 : 3

  return (
    <div className="page max-w-5xl py-8">
      {step !== 'done' && (
        <button type="button" onClick={() => (step === 'payment' ? setStep('terms') : nav(-1))} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Geri
        </button>
      )}
      <h1 className="text-3xl font-bold tracking-tight">Sifarişin rəsmiləşdirilməsi</h1>
      <ol className="mt-6 flex flex-wrap items-center gap-2" aria-label="Addımlar">
        {steps.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className={cn('flex size-7 items-center justify-center rounded-full text-xs font-bold', i < currentIdx ? 'bg-accent-500 text-ink' : i === currentIdx ? 'bg-brand-600 text-white' : 'bg-ink/[0.07] text-muted')} aria-current={i === currentIdx ? 'step' : undefined}>
              {i < currentIdx ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn('text-sm font-medium', i === currentIdx ? 'text-ink' : 'text-muted')}>{s.label}</span>
            {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line" />}
          </li>
        ))}
      </ol>

      <div className="mt-6 flex items-center gap-2 rounded-xl border border-[#fde3b4] bg-warn-soft px-4 py-2.5 text-sm font-medium text-[#7a4a00]" role="note">
        <Lock className="size-4 shrink-0" /> Demo rejimi: real pul tutulmur və bank əməliyyatı aparılmır.
      </div>

      {(
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            {step === 'terms' && (
              <>
                <section className="card p-5">
                  <h2 className="font-semibold">Sifariş</h2>
                  <div className="mt-3 flex gap-4">
                    {service && <StoredImage src={service.gallery[0]} alt={service.title} className="hidden h-20 w-32 shrink-0 rounded-xl object-cover sm:block" />}
                    <div className="min-w-0">
                      <p className="font-semibold">{draft.title}</p>
                      <div className="mt-2 flex items-center gap-2 text-sm">
                        <Avatar user={freelancer} size={24} />
                        <span className="font-medium">{fullName(freelancer)}</span>
                        <RatingInline avg={stats.ratingAvg} count={stats.reviewCount} isNew={stats.isNew} className="text-xs" />
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        {draft.source === 'proposal' ? 'Seçilmiş müraciət · sabit büdcə' : 'Xidmət paketi'} · {draft.deliveryDays} gün
                      </p>
                    </div>
                  </div>
                  {service && service.packages.length > 1 && (
                    <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Paket">
                      {service.packages.map((p) => {
                        const active = p.id === draft.packageId
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              const next = new URLSearchParams(params)
                              next.set('pkg', p.id)
                              setParams(next, { replace: true })
                              setTermsChoice('accept')
                              setProposedTerms(null)
                              setSigned(false)
                            }}
                            className={cn('rounded-xl border p-3 text-left transition', active ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20' : 'border-line hover:border-brand-300')}
                          >
                            <span className="block text-sm font-semibold">{p.name}</span>
                            <span className="block text-lg font-bold">{packagePriceFor(service, p, isAudienceId(params.get('aud')) ? (params.get('aud') as AudienceId) : undefined)} AZN</span>
                            <span className="block text-xs text-muted">
                              {p.deliveryDays} gün · {roundsLabel(packageTerms(service, p))}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                  <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                    {draft.scope.map((x) => (
                      <li key={x} className="flex gap-2 text-sm text-ink-soft">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent-600" /> {x}
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="card space-y-4 p-5">
                  <h2 className="font-semibold">Razılaşma şərtləri</h2>
                  <TermsCard terms={draft.offeredTerms} title="Freelancerin təklif etdiyi şərt" />
                  <OptionCards
                    name="Şərt seçimi"
                    value={termsChoice}
                    columns={2}
                    onChange={(v) => {
                      setTermsChoice(v)
                      if (v === 'propose' && !proposedTerms) setProposedTerms({ ...draft.offeredTerms })
                      setSigned(false)
                    }}
                    options={[
                      { value: 'accept', label: 'Bu şərtlə razıyam', description: 'Hər iki tərəf razıdır — iş dərhal başlaya bilər' },
                      { value: 'propose', label: 'Fərqli şərt təklif edirəm', description: 'Standart, şərtsiz və ya fərdi — freelancer təsdiqləməlidir' },
                    ]}
                  />
                  {termsChoice === 'propose' && proposedTerms && (
                    <div className="rounded-xl border border-brand-100 p-4">
                      <TermsEditor value={proposedTerms} onChange={(t) => { setProposedTerms(t); setSigned(false) }} name="client-terms" />
                      {!agreed && (
                        <Notice tone="info" className="mt-4" icon={<Info className="size-4" />}>
                          Freelancer yeni şərti təsdiqləyənə və ya əks-təklif verənə qədər iş başlamayacaq. Razılaşma alınmasa, demo ödəniş tam qaytarılır.
                        </Notice>
                      )}
                      {agreed && <p className="mt-3 text-xs text-muted">Seçdiyiniz şərt freelancerin təklifi ilə eynidir.</p>}
                    </div>
                  )}
                  <RevisionScopeNote />
                </section>

                <section className="card space-y-4 p-5">
                  <Field label="Freelancerə qeyd (istəyə bağlı)" help="Tələblər, fayllar haqqında məlumat, üstünlük verdiyiniz üslub…">
                    {(id) => <Textarea id={id} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />}
                  </Field>
                  <Checkbox label={CLIENT_CONSENT_TEXT} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <Button
                    size="lg"
                    disabled={!consent}
                    icon={<FileSignature className="size-5" />}
                    onClick={() => (signed ? setStep('payment') : setAgreementOpen(true))}
                  >
                    {signed ? 'Ödənişə keç' : 'Davam et: rəqəmsal razılaşma (demo)'}
                  </Button>
                </section>
              </>
            )}

            {step === 'payment' && (
              <section className="card space-y-5 p-5">
                <h2 className="font-semibold">Ödəniş üsulu</h2>
                <OptionCards name="Ödəniş üsulu" value="card" columns={1} onChange={() => undefined} options={[{ value: 'card', label: 'Bank kartı ilə ödəniş — Demo', description: 'Kart məlumatı soruşulmur və saxlanılmır', icon: <CreditCard className="size-4" /> }]} />
                <div className="relative mx-auto aspect-[1.6] w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-[#22324a] to-brand-700 p-5 text-white shadow-pop" aria-label="Demo test kartı (yalnız görüntü)">
                  <div className="absolute -right-10 -top-10 size-40 rounded-full bg-brand-500/30 blur-2xl" />
                  <div className="relative flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold tracking-wide">COMPASS · DEMO</span>
                      <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold">TEST</span>
                    </div>
                    <span className="mt-5 h-8 w-11 rounded-md bg-gradient-to-br from-[#f7d98b] to-[#c99a3a]" />
                    <p className="mt-auto font-mono text-lg tracking-[0.2em]">•••• •••• •••• 4242</p>
                    <div className="mt-2 flex justify-between text-xs text-white/70">
                      <span>DEMO İSTİFADƏÇİ</span>
                      <span>12/30</span>
                    </div>
                  </div>
                </div>
                <p className="text-center text-xs text-muted">Bu, yalnız vizual nümunədir. Real kart nömrəsi, CVV və ya OTP daxil etməyin — sistem bunları qəbul etmir.</p>
                <Button size="lg" block loading={paying} onClick={pay} icon={<ShieldCheck className="size-5" />}>
                  {paying ? 'Simulyasiya olunur…' : 'Demo ödənişini simulyasiya et'}
                </Button>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="card p-5">
              <h2 className="font-semibold">Ödəniş xülasəsi</h2>
              <dl className="mt-3 divide-y divide-line">
                <KeyValue label="Xidmət məbləği">{formatMoney(draft.price)}</KeyValue>
                <KeyValue label="Müştəri üçün platforma haqqı">0 AZN</KeyValue>
                <div className="py-3">
                  <div className="flex items-center justify-between text-base">
                    <span className="font-semibold">Cəmi ödəniləcək</span>
                    <span className="text-xl font-bold">{formatMoney(draft.price)}</span>
                  </div>
                </div>
              </dl>
              <div className="mt-2 rounded-xl bg-canvas p-3 text-xs leading-relaxed text-ink-soft">
                <p className="font-semibold text-ink">Platforma komissiyası (freelancerin qazancından)</p>
                {commission.campaignApplied ? (
                  <p className="mt-1">
                    <span className="font-semibold text-accent-700">0%</span> — “İlk {RULES.commission.freeOrderLimit} sifariş” kampaniyası. Bu, freelancerin təxminən {commission.position}-ci sifarişi olacaq.
                  </p>
                ) : (
                  <p className="mt-1">
                    Standart dərəcə {Math.round(commission.rate * 100)}%: {formatMoney(commission.commission, { decimals: true })}. Freelancer alacaq: {formatMoney(commission.freelancerPayout, { decimals: true })}.
                  </p>
                )}
                <p className="mt-1.5 text-muted">Dərəcə gizli deyil və ödənişdən əvvəl göstərilir.</p>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-muted">
                <li className="flex gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-accent-600" /> Ödəniş iş təsdiqlənənə qədər qorunur (demo eskrou).
                </li>
                <li className="flex gap-2">
                  <FileSignature className="size-4 shrink-0 text-brand-600" /> {signed ? 'Rəqəmsal razılaşma (demo) təsdiqləndi.' : 'Rəqəmsal razılaşma (demo) tələb olunur.'}
                </li>
              </ul>
              <p className="mt-4 text-xs text-muted">
                Sual var? <Link to="/how-it-works#payments" className="font-medium text-brand-700">Ödəniş necə işləyir</Link>
              </p>
            </div>
          </aside>
        </div>
      )}

      <AgreementModal
        open={agreementOpen}
        data={agreementData}
        onCancel={() => setAgreementOpen(false)}
        onConfirm={() => {
          setAgreementOpen(false)
          setSigned(true)
          setStep('payment')
        }}
      />
    </div>
  )
}

function CheckoutSuccess({ order }: { order: Order }) {
  const db = useDB()
  const freelancer = db.users.find((u) => u.id === order.freelancerId)
  const live = db.orders.find((o) => o.id === order.id) ?? order
  return (
    <div className="page max-w-3xl py-10">
      <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#fde3b4] bg-warn-soft px-4 py-2.5 text-sm font-medium text-[#7a4a00]" role="note">
        <Lock className="size-4 shrink-0" /> Demo rejimi: real pul tutulmur və bank əməliyyatı aparılmır.
      </div>
      <div className="card flex flex-col items-center p-10 text-center">
        <span className="flex size-20 animate-pop items-center justify-center rounded-full bg-accent-50 text-accent-600">
          <CheckCircle2 className="size-11" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Demo ödəniş uğurla simulyasiya edildi</h1>
        <p className="mt-2 max-w-lg text-muted">
          {live.agreement.status === 'agreed'
            ? `${fullName(freelancer)} yeni sifarişi idarə panelində görəcək. Məbləğ iş təsdiqlənənə qədər qorunur (demo).`
            : `Fərqli şərt təklif etdiniz — ${fullName(freelancer)} təsdiqləyəndən sonra iş başlayacaq. Razılaşma alınmasa, demo ödəniş qaytarılacaq.`}
        </p>
        <dl className="mt-6 grid w-full max-w-md gap-1 rounded-xl bg-canvas p-4 text-left text-sm">
          <KeyValue label="Sifariş">{live.title}</KeyValue>
          <KeyValue label="Məbləğ">{formatMoney(live.price)}</KeyValue>
          <KeyValue label="Ödəniş istinadı">{live.payment.reference}</KeyValue>
          <KeyValue label="Razılaşma">{live.agreement.reference}</KeyValue>
        </dl>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton to={`/orders/${live.id}`}>Sifarişə bax</LinkButton>
          <LinkButton to="/dashboard?tab=orders" variant="secondary">
            İdarə paneli
          </LinkButton>
        </div>
      </div>
    </div>
  )
}
