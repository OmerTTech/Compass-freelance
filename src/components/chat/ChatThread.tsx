import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Bot, SendHorizontal } from 'lucide-react'
import { AttachmentChip } from '@/components/forms/Uploaders'
import { Avatar } from '@/components/ui/Display'
import { cn, formatDate, formatTime } from '@/lib/utils'
import { markConversationRead, sendMessage } from '@/store/actions'
import { useDB } from '@/store/hooks'
import { errorMessage, toast } from '@/components/ui/Toast'

/** Söhbət pəncərəsi — mesajlar localStorage-da saxlanılır (real vaxt serveri tələb olunmur) */
export function ChatThread({ conversationId, meId, className, compact }: { conversationId: string; meId: string; className?: string; compact?: boolean }) {
  const db = useDB()
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const messages = useMemo(() => db.messages.filter((m) => m.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [db, conversationId])
  const users = useMemo(() => new Map(db.users.map((u) => [u.id, u])), [db])

  useEffect(() => {
    markConversationRead(conversationId, meId)
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [conversationId, meId, messages.length])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    try {
      sendMessage(conversationId, meId, text)
      setText('')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  let lastDay = ''
  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div ref={listRef} className={cn('scrollbar-thin flex-1 space-y-2 overflow-y-auto bg-canvas px-4 py-4', compact ? 'max-h-80' : '')} aria-live="polite">
        {messages.length === 0 && <p className="py-8 text-center text-sm text-muted">Hələ mesaj yoxdur. İlk mesajı yazın.</p>}
        {messages.map((m) => {
          const mine = m.senderId === meId
          const sender = users.get(m.senderId)
          const day = formatDate(m.createdAt)
          const showDay = day !== lastDay
          lastDay = day
          return (
            <div key={m.id}>
              {showDay && <p className="my-3 text-center text-[11px] font-medium uppercase tracking-wider text-muted">{day}</p>}
              <div className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                {!mine && <Avatar user={sender} size={28} />}
                <div className={cn('max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed', mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md border border-line bg-white text-ink-soft')}>
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.attachment && <AttachmentChip a={m.attachment} className="mt-2" />}
                  <p className={cn('mt-1 flex items-center gap-1 text-[10px]', mine ? 'text-white/70' : 'text-muted')}>
                    {m.auto && <Bot className="size-3" />}
                    {m.auto ? 'Avtomatik · ' : ''}
                    {formatTime(m.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line bg-white p-3">
        <label htmlFor={`msg-${conversationId}`} className="sr-only">
          Mesaj yazın
        </label>
        <input id={`msg-${conversationId}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Mesaj yazın…" className="field h-11 flex-1 rounded-full px-4 text-sm" autoComplete="off" />
        <button type="submit" disabled={!text.trim()} aria-label="Göndər" className="flex size-11 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40">
          <SendHorizontal className="size-5" />
        </button>
      </form>
    </div>
  )
}
