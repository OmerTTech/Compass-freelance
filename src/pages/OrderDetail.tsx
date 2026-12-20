import { useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CircleDot,
  Clock,
  FileSignature,
  Handshake,
  MessageSquare,
  PackageCheck,
  Play,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react'
import { ChatThread } from '@/components/chat/ChatThread'
import { AttachmentChip, AttachmentUploader } from '@/components/forms/Uploaders'
import { openProfile } from '@/components/marketplace/ProfileDrawer'
import { OrderStatusBadge } from '@/components/marketplace/StatusBadge'
import { CommissionCard } from '@/components/orders/CommissionCard'
import { RevisionScopeNote, TermsCard, TermsEditor } from '@/components/orders/Terms'
import { Button, LinkButton } from '@/components/ui/Button'
import { Avatar, Badge, DemoBadge, EmptyState, KeyValue, Notice, StarInput, Stars } from '@/components/ui/Display'
import { Checkbox, Field, Textarea } from '@/components/ui/Form'
import { confirm, Modal } from '@/components/ui/Overlay'
import { errorMessage, toast } from '@/components/ui/Toast'
import { RULES } from '@/config/app'
import { usePageTitle } from '@/hooks/usePageTitle'
import { campaignStatus } from '@/lib/commission'
import { isUnlimited, termsSummary, TERMS_MODE_LABEL } from '@/lib/terms'
import { cn, formatDate, formatDateTime, formatMoney, fullName } from '@/lib/utils'
import {
  addReview,
  agreementTurn,
  approveAgreement,
  availableOrderActions,
  counterAgreement,
  declineAgreement,
  ensureConversation,
  ORDER_ACTION_LABEL,
  revisionAvailability,
  roundsText,
  transitionOrder,
  type OrderAction,
} from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import type { AgreementTerms, Attachment, Order } from '@/types'

const FLOW: Array<{ key: Order['status']; label: string }> = [
  { key: 'pending', label: 'Gözləmədə' },
  { key: 'accepted', label: 'Qəbul edildi' },
  { key: 'in_progress', label: 'İcra olunur' },
  { key: 'delivered', label: 'Təhvil verildi' },
  { key: 'completed', label: 'Tamamlandı' },
]

export default function OrderDetail() {
  const { id } = useParams()
  const db = useDB()
  const { user } = useAuth()
  const order = db.orders.find((o) => o.id === id)
  usePageTitle(order ? `Sifariş: ${order.title}` : 'Sifariş')
  const [modal, setModal] = useState<OrderAction | 'counter' | null>(null)
  const conversationId = useMemo(() => {
    if (!order) return undefined
    return db.conversations.find((c) => c.participantIds.includes(order.clientId) && c.participantIds.includes(order.freelancerId))?.id
  }, [db, order])

  if (!order || !user || (user.id !== order.clientId && user.id !== order.freelancerId)) {
    return (
      <div className="page py-16">
        <EmptyState title="Sifariş tapılmadı" description="Bu sifariş mövcud deyil və ya ona baxmaq icazəniz yoxdur." action={<LinkButton to="/dashboard">İdarə paneli</LinkButton>} />
      </div>
    )
  }

  const client = db.users.find((u) => u.id === order.clientId)
  const freelancer = db.users.find((u) => u.id === order.freelancerId)
  const isClient = user.id === order.clientId
  const actions = availableOrderActions(order, user.id)
  const turn = agreementTurn(order)
  const rev = revisionAvailability(order)
  const review = db.reviews.find((r) => r.orderId === order.id)
  const camp = campaignStatus(db, order.freelancerId)
  const statusIdx = order.status === 'revision_requested' ? 2 : FLOW.findIndex((f) => f.key === order.status)

  const run = async (action: OrderAction, opts?: { note?: string; attachments?: Attachment[] }) => {
    if (action === 'complete') {
      const ok = await confirm({ title: 'İşi təsdiqləyib sifarişi tamamlayırsınız?', description: 'Demo ödəniş freelancerə köçürüləcək və sifariş komissiya sayğacına əlavə olunacaq. Bundan sonra düzəliş istəmək mümkün olmayacaq.', confirmLabel: 'Təsdiqlə və tamamla' })
      if (!ok) return
    }
    if (action === 'cancel') {
      const ok = await confirm({ title: 'Sifariş ləğv edilsin?', description: 'Demo məbləğ müştəriyə qaytarılacaq. Ləğv edilmiş sifarişlər komissiya kampaniyasında sayılmır.', confirmLabel: 'Ləğv et', tone: 'danger' })
      if (!ok) return
    }
    try {
      transitionOrder(order.id, user.id, action, opts)
      setModal(null)
      const msgs: Record<OrderAction, string> = {
        accept: 'Sifariş qəbul edildi',
        start: 'İş başladı',
        deliver: 'İş təhvil verildi',
        request_revision: 'Düzəliş istəyi göndərildi',
        complete: 'Sifariş tamamlandı!',
        cancel: 'Sifariş ləğv edildi',
      }
      toast.success(msgs[action], action === 'complete' ? 'İndi freelancer haqqında rəy yaza bilərsiniz.' : undefined)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const actionIcon: Record<OrderAction, ReactNode> = {
    accept: <Check className="size-4" />,
    start: <Play className="size-4" />,
    deliver: <Truck className="size-4" />,
    request_revision: <RotateCcw className="size-4" />,
    complete: <CheckCircle2 className="size-4" />,
    cancel: <X className="size-4" />,
  }

  return (
    <div className="page py-8">
      <Link to="/dashboard?tab=orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Sifarişlər
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            {order.isDemo && <DemoBadge label="Demo sifariş" />}
            <span className="text-xs text-muted">
              #{order.id.slice(-6).toUpperCase()} · {formatDateTime(order.createdAt)}
            </span>
          </div>
          <h1 className="mt-2 text-balance text-2xl font-bold tracking-tight sm:text-3xl">{order.title}</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">Razılaşdırılmış məbləğ</p>
          <p className="text-3xl font-bold">{formatMoney(order.price)}</p>
        </div>
      </div>

      {/* İrəliləyiş */}
      <ol className="card mt-6 grid grid-cols-5 gap-2 p-4" aria-label="Sifariş mərhələləri">
        {FLOW.map((f, i) => {
          const done = order.status !== 'cancelled' && i < statusIdx
          const current = order.status !== 'cancelled' && i === statusIdx
          return (
            <li key={f.key} className="flex flex-col items-center gap-2 text-center">
              <span className={cn('flex size-9 items-center justify-center rounded-full border-2 transition', done ? 'border-accent-500 bg-accent-500 text-ink' : current ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-muted')} aria-current={current ? 'step' : undefined}>
                {done ? <Check className="size-4" /> : current ? <CircleDot className="size-4" /> : i + 1}
              </span>
              <span className={cn('text-xs font-medium', current ? 'text-ink' : 'text-muted')}>{f.key === 'in_progress' && order.status === 'revision_requested' ? 'Düzəliş' : f.label}</span>
            </li>
          )
        })}
      </ol>
      {order.status === 'cancelled' && (
        <Notice tone="danger" className="mt-4" title="Sifariş ləğv edilib">
          Demo məbləğ müştəriyə qaytarılıb. Ləğv edilmiş sifarişlər komissiya kampaniyasında sayılmır.
        </Notice>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          {/* Razılaşma */}
          {order.status !== 'cancelled' && order.agreement.status !== 'agreed' && order.agreement.status !== 'failed' && (
            <section className="card border-brand-200 p-5 ring-4 ring-brand-500/10" aria-labelledby="agr-title">
              <h2 id="agr-title" className="flex items-center gap-2 text-lg font-semibold">
                <Handshake className="size-5 text-brand-600" /> Razılaşma gözləyir
              </h2>
              <p className="mt-1 text-sm text-muted">Hər iki tərəf şərtləri təsdiqləmədən iş başlamır.</p>
              <TermsCard className="mt-4" terms={order.agreement.terms} title={`${order.agreement.history[order.agreement.history.length - 1]?.by === order.clientId ? 'Müştərinin' : 'Freelancerin'} təklif etdiyi şərt`} />
              {turn === user.id ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      try {
                        approveAgreement(order.id, user.id)
                        toast.success('Şərtlər təsdiqləndi', 'Razılaşma hər iki tərəfdən təsdiqləndi (demo).')
                      } catch (e) {
                        toast.error(errorMessage(e))
                      }
                    }}
                    icon={<FileSignature className="size-4" />}
                  >
                    Şərtləri təsdiqlə (demo imza)
                  </Button>
                  <Button variant="secondary" onClick={() => setModal('counter')}>
                    Əks-təklif et
                  </Button>
                  <Button
                    variant="danger"
                    onClick={async () => {
                      if (await confirm({ title: 'Razılaşmadan imtina edilsin?', description: 'Sifariş ləğv olunacaq və demo ödəniş müştəriyə qaytarılacaq.', confirmLabel: 'İmtina et', tone: 'danger' })) {
                        declineAgreement(order.id, user.id)
                        toast.info('Razılaşma alınmadı — sifariş ləğv edildi')
                      }
                    }}
                  >
                    Razılaşma olmadı
                  </Button>
                </div>
              ) : (
                <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">
                  <Clock className="size-4 text-muted" /> {isClient ? 'Freelancerin' : 'Müştərinin'} cavabı gözlənilir.
                </p>
              )}
            </section>
          )}

          {/* Əməliyyatlar */}
          {actions.length > 0 && (
            <section className="card p-5">
              <h2 className="font-semibold">Növbəti addım</h2>
              <p className="mt-1 text-sm text-muted">{nextHint(order, isClient)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {actions.map((a) => (
                  <Button
                    key={a}
                    variant={a === 'cancel' ? 'danger' : a === 'request_revision' ? 'secondary' : a === 'complete' ? 'success' : 'primary'}
                    icon={actionIcon[a]}
                    onClick={() => (a === 'deliver' || a === 'request_revision' ? setModal(a) : void run(a))}
                  >
                    {ORDER_ACTION_LABEL[a]}
                  </Button>
                ))}
              </div>
              {order.status === 'delivered' && isClient && !rev.allowed && rev.reason && <p className="mt-3 text-xs text-muted">{rev.reason}</p>}
            </section>
          )}

          {/* Rəy */}
          {order.status === 'completed' && (
            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-semibold">
                <Star className="size-5 text-warn" /> Rəy
              </h2>
              {review ? (
                <div className="mt-3 rounded-xl bg-canvas p-4">
                  <div className="flex items-center gap-2">
                    <Stars value={review.rating} />
                    <span className="text-xs text-muted">{formatDate(review.createdAt)}</span>
                    {review.recommend && <Badge tone="success">Tövsiyə edir</Badge>}
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">{review.comment}</p>
                </div>
              ) : isClient ? (
                <ReviewForm orderId={order.id} userId={user.id} freelancerName={fullName(freelancer)} />
              ) : (
                <p className="mt-2 text-sm text-muted">Müştəri hələ rəy yazmayıb. Rəylər yalnız tamamlanmış sifarişlərdən gəlir.</p>
              )}
            </section>
          )}

          {/* Mesajlar */}
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="flex items-center gap-2 font-semibold">
                <MessageSquare className="size-4 text-brand-600" /> Mesajlar
              </h2>
              {conversationId && (
                <Link to={`/messages/${conversationId}`} className="text-sm font-medium text-brand-700 hover:underline">
                  Tam ekranda aç
                </Link>
              )}
            </div>
            {conversationId ? (
              <ChatThread conversationId={conversationId} meId={user.id} compact />
            ) : (
              <div className="p-5">
                <Button variant="secondary" onClick={() => ensureConversation(order.clientId, order.freelancerId, { orderId: order.id })}>
                  Söhbət başlat
                </Button>
              </div>
            )}
          </section>

          {/* Tarixçə */}
          <section className="card p-5">
            <h2 className="font-semibold">Sifariş tarixçəsi</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-line pl-5">
              {[...order.timeline].reverse().map((e) => {
                const actor = e.by === 'system' ? null : db.users.find((u) => u.id === e.by)
                return (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[27px] top-1 size-3 rounded-full border-2 border-white bg-brand-500" />
                    <p className="text-sm font-medium text-ink">{e.label}</p>
                    <p className="text-xs text-muted">
                      {formatDateTime(e.at)} · {actor ? fullName(actor) : 'Sistem'}
                    </p>
                    {e.note && <p className="mt-1.5 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">{e.note}</p>}
                    {e.attachments && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {e.attachments.map((a) => (
                          <AttachmentChip key={a.id} a={a} />
                        ))}
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <section className="card p-5">
            <div className="space-y-3">
              {[
                { u: client, label: 'Müştəri' },
                { u: freelancer, label: 'Freelancer' },
              ].map(({ u, label }) => (
                <button key={label} type="button" onClick={() => u && label === 'Freelancer' && openProfile(u.id)} className="flex w-full items-center gap-3 rounded-xl p-1 text-left hover:bg-canvas">
                  <Avatar user={u} size={40} />
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{label}</p>
                    <p className="truncate font-semibold">
                      {fullName(u)} {u?.id === user.id && <span className="text-xs font-normal text-muted">(siz)</span>}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <dl className="mt-4 divide-y divide-line border-t border-line">
              <KeyValue label="Təhvil müddəti">{order.deliveryDays} gün</KeyValue>
              <KeyValue label="Son tarix">{formatDate(order.dueDate)}</KeyValue>
              {order.deliveredAt && <KeyValue label="Təhvil tarixi">{formatDate(order.deliveredAt)}</KeyValue>}
              <KeyValue label="Mənbə">{order.source === 'proposal' ? 'Müraciət (iş elanı)' : 'Xidmət paketi'}</KeyValue>
            </dl>
          </section>

          <section className="card p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">İş həcmi</h3>
            <ul className="mt-3 space-y-1.5">
              {order.scope.map((s) => (
                <li key={s} className="flex gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-600" /> {s}
                </li>
              ))}
            </ul>
            {order.requirementsNote && <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">Qeyd: {order.requirementsNote}</p>}
          </section>

          <section className="card space-y-3 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">Razılaşma (demo)</h3>
            <p className="text-sm">
              <span className="font-semibold">{TERMS_MODE_LABEL[order.agreement.terms.mode]}</span> — {termsSummary(order.agreement.terms)}
            </p>
            {order.agreement.terms.extra && <p className="text-sm italic text-ink-soft">“{order.agreement.terms.extra}”</p>}
            <ul className="space-y-1 text-xs text-muted">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className={cn('size-3.5', order.agreement.clientApprovedAt ? 'text-accent-600' : 'text-line')} /> Müştəri: {order.agreement.clientApprovedAt ? `təsdiqləyib (${formatDate(order.agreement.clientApprovedAt)})` : 'gözlənilir'}
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className={cn('size-3.5', order.agreement.freelancerApprovedAt ? 'text-accent-600' : 'text-line')} /> Freelancer: {order.agreement.freelancerApprovedAt ? `təsdiqləyib (${formatDate(order.agreement.freelancerApprovedAt)})` : 'gözlənilir'}
              </li>
            </ul>
            {order.agreement.terms.mode !== 'none' && order.agreement.terms.revisionRounds > 0 && (
              <div className="rounded-xl bg-canvas px-3 py-2 text-xs text-ink-soft">
                Düzəliş: {roundsText(order)} istifadə olunub
                {order.deliveredAt && rev.daysLeft !== undefined && rev.daysLeft >= 0 && ` · ${rev.daysLeft} gün qalıb`}
              </div>
            )}
            <p className="text-[11px] text-muted">İstinad: {order.agreement.reference} · rəsmi SİMA inteqrasiyası deyil</p>
          </section>

          <section className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
              <ShieldCheck className="size-4 text-accent-600" /> Ödəniş (demo)
            </h3>
            <dl className="mt-2 divide-y divide-line">
              <KeyValue label="Məbləğ">{formatMoney(order.payment.amount)}</KeyValue>
              <KeyValue label="Status">
                {order.payment.status === 'held' ? 'Qorunur (eskrou)' : order.payment.status === 'released' ? 'Freelancerə köçürülüb' : 'Geri qaytarılıb'}
              </KeyValue>
              {!isClient && (
                <>
                  <KeyValue label="Komissiya">
                    {Math.round(order.payment.commissionRate * 100)}% · {formatMoney(order.payment.commissionAmount, { decimals: true })}
                  </KeyValue>
                  <KeyValue label="Qazancınız">{formatMoney(order.payment.freelancerPayout, { decimals: true })}</KeyValue>
                </>
              )}
              <KeyValue label="İstinad">{order.payment.reference}</KeyValue>
            </dl>
            <p className="mt-2 text-[11px] text-muted">Real pul tutulmayıb, bank əməliyyatı aparılmayıb.</p>
          </section>

          {!isClient && <CommissionCard status={camp} demoNote={Boolean(freelancer?.demo)} />}
        </aside>
      </div>

      {modal === 'deliver' && <DeliverModal onClose={() => setModal(null)} onSubmit={(note, attachments) => void run('deliver', { note, attachments })} isRevision={order.status === 'revision_requested'} />}
      {modal === 'request_revision' && <RevisionModal order={order} onClose={() => setModal(null)} onSubmit={(note) => void run('request_revision', { note })} />}
      {modal === 'counter' && <CounterModal current={order.agreement.terms} onClose={() => setModal(null)} onSubmit={(t) => { try { counterAgreement(order.id, user.id, t); setModal(null); toast.success('Əks-təklif göndərildi') } catch (e) { toast.error(errorMessage(e)) } }} />}
    </div>
  )
}

function nextHint(o: Order, isClient: boolean): string {
  switch (o.status) {
    case 'pending':
      return isClient ? 'Freelancerin sifarişi qəbul etməsi gözlənilir. İş başlamazdan əvvəl ləğv edə bilərsiniz.' : 'Sifarişi qəbul edin və ya iş qrafikiniz uyğun deyilsə ləğv edin.'
    case 'accepted':
      return isClient ? 'Freelancer işə başlamağa hazırlaşır.' : 'Hazır olduqda “İşə başla” düyməsini basın.'
    case 'in_progress':
      return isClient ? 'İş icra olunur. Suallarınızı mesajlarda yaza bilərsiniz.' : 'İşi tamamladıqda nəticəni təhvil verin (qeyd və fayl əlavə edə bilərsiniz).'
    case 'revision_requested':
      return isClient ? 'Düzəliş istəyiniz freelancerə göndərilib.' : 'Müştərinin düzəliş istəyini nəzərdən keçirin və yenidən təhvil verin.'
    case 'delivered':
      return isClient ? 'İşi yoxlayın: razısınızsa təsdiqləyin, razılaşdırılmış həcm daxilində dəyişiklik lazımdırsa düzəliş istəyin.' : 'Müştərinin yoxlaması gözlənilir.'
    default:
      return ''
  }
}

function DeliverModal({ onClose, onSubmit, isRevision }: { onClose: () => void; onSubmit: (note: string, a: Attachment[]) => void; isRevision: boolean }) {
  const [note, setNote] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  return (
    <Modal open onClose={onClose} title={isRevision ? 'Düzəlişi təhvil ver' : 'İşi təhvil ver'} footer={<><Button variant="ghost" onClick={onClose}>İmtina</Button><Button onClick={() => onSubmit(note, attachments)} icon={<PackageCheck className="size-4" />}>Təhvil ver</Button></>}>
      <div className="space-y-4">
        <Field label="Təhvil qeydi" help="Nə etdiniz, faylları necə açmaq lazımdır?">
          {(id) => <Textarea id={id} rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="məs. Təqdimat hazırdır: .pptx və PDF əlavə edildi." data-autofocus />}
        </Field>
        <Field label="Fayllar (demo)" help="Fayllar yalnız bu brauzerdə saxlanılır.">
          {() => <AttachmentUploader value={attachments} onChange={setAttachments} />}
        </Field>
      </div>
    </Modal>
  )
}

function RevisionModal({ order, onClose, onSubmit }: { order: Order; onClose: () => void; onSubmit: (note: string) => void }) {
  const [note, setNote] = useState('')
  const [inScope, setInScope] = useState(false)
  const rev = revisionAvailability(order)
  return (
    <Modal open onClose={onClose} title="Düzəliş istə" footer={<><Button variant="ghost" onClick={onClose}>İmtina</Button><Button onClick={() => onSubmit(note)} disabled={!inScope || note.trim().length < 10} icon={<RotateCcw className="size-4" />}>Düzəliş istə</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-soft">
          Qalan düzəliş: <strong>{isUnlimited(order.agreement.terms) ? 'limitsiz' : `${rev.roundsLeft} / ${order.agreement.terms.revisionRounds}`}</strong>
          {rev.daysLeft !== undefined && ` · müddət: ${rev.daysLeft} gün qalıb`}
        </p>
        <RevisionScopeNote />
        <Field label="Nəyi dəyişmək lazımdır?" required help="Konkret yazın: hansı slayd/bölmə, nə dəyişməlidir.">
          {(id) => <Textarea id={id} rows={4} value={note} onChange={(e) => setNote(e.target.value)} data-autofocus />}
        </Field>
        <Checkbox label="Bu istək razılaşdırılmış iş həcmi daxilindədir (yeni tələb deyil)." checked={inScope} onChange={(e) => setInScope(e.target.checked)} />
        <p className="text-xs text-muted">Standart şərt məqsədli şəkildə təvazökardır ({RULES.revision.standardRounds} düzəliş / {RULES.revision.standardWindowDays} gün) — tez-tez düzəliş istəklərinin qarşısını almaq üçün.</p>
      </div>
    </Modal>
  )
}

function CounterModal({ current, onClose, onSubmit }: { current: AgreementTerms; onClose: () => void; onSubmit: (t: AgreementTerms) => void }) {
  const [t, setT] = useState<AgreementTerms>({ ...current })
  return (
    <Modal open onClose={onClose} title="Əks-təklif: yeni şərt" size="lg" footer={<><Button variant="ghost" onClick={onClose}>İmtina</Button><Button onClick={() => onSubmit(t)}>Əks-təklif göndər</Button></>}>
      <p className="mb-4 text-sm text-muted">Qarşı tərəf yeni şərti təsdiqləyə, öz əks-təklifini verə və ya razılaşmadan imtina edə bilər.</p>
      <TermsEditor value={t} onChange={setT} name="counter-terms" />
    </Modal>
  )
}

function ReviewForm({ orderId, userId, freelancerName }: { orderId: string; userId: string; freelancerName: string }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [recommend, setRecommend] = useState(true)
  const submit = () => {
    try {
      addReview(orderId, userId, { rating, comment, recommend })
      toast.success('Rəyiniz dərc edildi', 'Təşəkkürlər! Rəylər yalnız tamamlanmış sifarişlərdən gəlir.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }
  return (
    <div className="mt-3 space-y-4">
      <p className="text-sm text-muted">{freelancerName} ilə işiniz necə keçdi? Rəyiniz digər müştərilərə və freelancerin inkişafına kömək edir.</p>
      <StarInput value={rating} onChange={setRating} />
      <Field label="Rəyiniz" help="Ən azı 10 simvol">
        {(id) => <Textarea id={id} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Nə yaxşı alındı? Nəyi təkmilləşdirmək olar?" />}
      </Field>
      <Checkbox label="Bu freelanceri başqalarına tövsiyə edirəm" checked={recommend} onChange={(e) => setRecommend(e.target.checked)} />
      <Button onClick={submit} disabled={!rating} icon={<Star className="size-4" />}>
        Rəyi dərc et
      </Button>
    </div>
  )
}
