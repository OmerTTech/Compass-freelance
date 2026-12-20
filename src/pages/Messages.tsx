import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Briefcase, MessageSquare, Package, Search } from 'lucide-react'
import { ChatThread } from '@/components/chat/ChatThread'
import { openProfile } from '@/components/marketplace/ProfileDrawer'
import { Avatar, DemoBadge, EmptyState } from '@/components/ui/Display'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn, fullName, normalize, timeAgo, truncate } from '@/lib/utils'
import { useAuth, useDB } from '@/store/hooks'

export default function Messages() {
  usePageTitle('Mesajlar')
  const { id } = useParams()
  const db = useDB()
  const { user } = useAuth()
  const [q, setQ] = useState('')

  const convs = useMemo(() => {
    if (!user) return []
    return db.conversations
      .filter((c) => c.participantIds.includes(user.id))
      .map((c) => {
        const other = db.users.find((u) => u.id === c.participantIds.find((p) => p !== user.id))
        const msgs = db.messages.filter((m) => m.conversationId === c.id)
        const last = msgs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
        const unread = msgs.filter((m) => m.senderId !== user.id && (!c.readAt[user.id] || m.createdAt > c.readAt[user.id])).length
        return { c, other, last, unread }
      })
      .filter((x) => !q || normalize(fullName(x.other)).includes(normalize(q)))
      .sort((a, b) => b.c.lastMessageAt.localeCompare(a.c.lastMessageAt))
  }, [db, user, q])

  if (!user) return null
  const active = convs.find((x) => x.c.id === id) ?? (id ? undefined : undefined)
  const activeConv = db.conversations.find((c) => c.id === id && c.participantIds.includes(user.id))
  const other = activeConv ? db.users.find((u) => u.id === activeConv.participantIds.find((p) => p !== user.id)) : undefined
  const order = activeConv?.orderId ? db.orders.find((o) => o.id === activeConv.orderId) : undefined
  const job = activeConv?.jobId ? db.jobs.find((j) => j.id === activeConv.jobId) : undefined

  return (
    <div className="page py-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Mesajlar</h1>
      <div className="card grid h-[calc(100dvh-14rem)] min-h-[520px] overflow-hidden md:grid-cols-[320px_1fr]">
        <aside className={cn('flex min-h-0 min-w-0 flex-col border-r border-line', id && 'hidden md:flex')} aria-label="Söhbətlər">
          <div className="border-b border-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <label htmlFor="conv-search" className="sr-only">
                Söhbət axtar
              </label>
              <input id="conv-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad üzrə axtar" className="field h-10 pl-9 text-sm" />
            </div>
          </div>
          <ul className="scrollbar-thin flex-1 overflow-y-auto">
            {convs.length === 0 && <li className="p-6 text-center text-sm text-muted">Hələ söhbət yoxdur.</li>}
            {convs.map(({ c, other: o, last, unread }) => (
              <li key={c.id}>
                <Link to={`/messages/${c.id}`} className={cn('flex gap-3 border-b border-line/60 px-3 py-3 transition hover:bg-canvas', c.id === id && 'bg-brand-50/60')} aria-current={c.id === id ? 'page' : undefined}>
                  <Avatar user={o} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn('truncate text-sm', unread ? 'font-bold' : 'font-semibold')}>{fullName(o)}</p>
                      <span className="shrink-0 text-[11px] text-muted">{timeAgo(c.lastMessageAt)}</span>
                    </div>
                    <p className={cn('truncate text-xs', unread ? 'font-medium text-ink' : 'text-muted')}>{last ? `${last.senderId === user.id ? 'Siz: ' : ''}${truncate(last.text, 60)}` : 'Mesaj yoxdur'}</p>
                    {(c.orderId || c.jobId) && (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-brand-700">
                        {c.orderId ? <Package className="size-3" /> : <Briefcase className="size-3" />}
                        {c.orderId ? 'Sifarişlə əlaqəli' : 'Elanla əlaqəli'}
                      </p>
                    )}
                  </div>
                  {unread > 0 && <span className="mt-1 flex h-5 min-w-5 items-center justify-center self-start rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">{unread}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <section className={cn('flex min-h-0 min-w-0 flex-col', !id && 'hidden md:flex')} aria-label="Söhbət">
          {activeConv && other ? (
            <>
              <header className="flex min-w-0 items-center gap-3 border-b border-line px-4 py-3">
                <Link to="/messages" className="rounded-lg p-1 text-muted hover:text-ink md:hidden" aria-label="Söhbətlərə qayıt">
                  <ArrowLeft className="size-5" />
                </Link>
                <button type="button" onClick={() => openProfile(other.id)} className="flex min-w-0 items-center gap-3 text-left">
                  <Avatar user={other} size={38} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold hover:text-brand-700">{fullName(other)}</p>
                    <p className="truncate text-xs text-muted">{other.headline}</p>
                  </div>
                </button>
                {other.isDemoProfile && (
                  <span className="hidden sm:inline-flex">
                    <DemoBadge label="Demo profil" />
                  </span>
                )}
                <div className="ml-auto flex shrink-0 gap-2">
                  {order && (
                    <Link to={`/orders/${order.id}`} className="hidden items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:border-brand-300 sm:inline-flex">
                      <Package className="size-3.5" /> Sifariş: {truncate(order.title, 28)}
                    </Link>
                  )}
                  {!order && job && (
                    <Link to={`/jobs/${job.id}`} className="hidden items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:border-brand-300 sm:inline-flex">
                      <Briefcase className="size-3.5" /> Elan: {truncate(job.title, 28)}
                    </Link>
                  )}
                </div>
              </header>
              {other.isDemoProfile && <p className="border-b border-line bg-warn-soft px-4 py-1.5 text-[11px] text-[#7a4a00]">Bu, demo profildir — ilk mesajınıza avtomatik nümayiş cavabı gələcək.</p>}
              <ChatThread key={activeConv.id} conversationId={activeConv.id} meId={user.id} className="flex-1" />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState icon={<MessageSquare className="size-6" />} title={id && !active ? 'Söhbət tapılmadı' : 'Söhbət seçin'} description="Freelancer və ya müştəri profilindən “Mesaj yaz” düyməsi ilə yeni söhbət başladın." className="border-0 bg-transparent" />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
