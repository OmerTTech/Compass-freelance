import { Fragment, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Minus, SendHorizontal, Sparkles, Trash2, X } from 'lucide-react'
import { STORAGE_KEYS } from '@/config/app'
import { ruleBasedEngine, welcomeMessage, type AssistantReply } from '@/lib/assistant'
import { readJSON, writeJSON } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { useAuth, useDB } from '@/store/hooks'

interface ChatMsg {
  id: string
  from: 'bot' | 'user'
  reply?: AssistantReply
  text?: string
}

type History = Record<string, ChatMsg[]>

/** Sadə **qalın** formatlama və sətir keçidləri */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, k) => (part.startsWith('**') ? <strong key={k}>{part.slice(2, -2)}</strong> : <Fragment key={k}>{part}</Fragment>))}
        </Fragment>
      ))}
    </>
  )
}

export function AssistantWidget() {
  const { user, role } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const key = `${user?.id ?? 'guest'}:${role}`
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState<History>(() => readJSON<History>(STORAGE_KEYS.assistant, {}))
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const messages = useMemo<ChatMsg[]>(() => history[key] ?? [{ id: 'welcome', from: 'bot', reply: welcomeMessage(role, user) }], [history, key, role, user])

  useEffect(() => {
    writeJSON(STORAGE_KEYS.assistant, history)
  }, [history])

  useEffect(() => {
    if (open) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [open, messages.length, typing])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const send = async (raw: string) => {
    const text = raw.trim()
    if (!text || typing) return
    setInput('')
    const userMsg: ChatMsg = { id: `u${Date.now()}`, from: 'user', text }
    const base = [...messages, userMsg]
    setHistory((h) => ({ ...h, [key]: base }))
    setTyping(true)
    const reply = await ruleBasedEngine.respond(text, { role, user, db })
    window.setTimeout(() => {
      setHistory((h) => ({ ...h, [key]: [...base, { id: `b${Date.now()}`, from: 'bot', reply }] }))
      setTyping(false)
    }, 450)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  const clear = () => setHistory((h) => ({ ...h, [key]: [{ id: 'welcome', from: 'bot', reply: welcomeMessage(role, user) }] }))

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="AI köməkçisini aç (demo rejim)"
          className="group fixed bottom-24 right-4 z-50 flex items-center gap-2 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 p-1 pr-1 shadow-lift transition hover:scale-[1.03] sm:pr-4 lg:bottom-5 lg:right-5"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-white/15 text-white">
            <Sparkles className="size-6" />
          </span>
          <span className="hidden text-sm font-semibold text-white sm:block">Köməkçi</span>
        </button>
      )}
      {open && (
        <section
          role="dialog"
          aria-label="AI köməkçisi — demo rejim"
          className="fixed inset-x-3 bottom-3 z-50 flex h-[min(620px,calc(100dvh-1.5rem))] animate-slide-up flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-pop sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[390px]"
        >
          <header className="flex items-center gap-3 bg-gradient-to-br from-brand-600 to-brand-500 px-4 py-3.5 text-white">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-white/15">
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">AI köməkçisi — demo rejim</p>
              <p className="text-xs text-white/80">{role === 'freelancer' && user ? 'Freelancer rejimi' : 'Müştəri rejimi'} · qaydalara əsaslanır</p>
            </div>
            <button type="button" onClick={clear} aria-label="Söhbəti təmizlə" title="Söhbəti təmizlə" className="rounded-lg p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white">
              <Trash2 className="size-4" />
            </button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Kiçilt" title="Kiçilt" className="rounded-lg p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white">
              <Minus className="size-4" />
            </button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Bağla" className="hidden rounded-lg p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white">
              <X className="size-4" />
            </button>
          </header>
          <div ref={listRef} className="scrollbar-thin flex-1 space-y-3 overflow-y-auto bg-canvas px-3.5 py-4" aria-live="polite">
            {messages.map((m) =>
              m.from === 'user' ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2.5 text-sm text-white">{m.text}</p>
                </div>
              ) : (
                <div key={m.id} className="flex gap-2">
                  <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-white">
                    <Sparkles className="size-3.5" />
                  </span>
                  <div className="min-w-0 max-w-[88%]">
                    <div className="rounded-2xl rounded-tl-md border border-line bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink-soft">
                      <RichText text={m.reply?.text ?? ''} />
                    </div>
                    {m.reply?.actions && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.reply.actions.map((a) => (
                          <button
                            key={a.to + a.label}
                            type="button"
                            onClick={() => {
                              nav(a.to)
                              if (window.innerWidth < 640) setOpen(false)
                            }}
                            className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                          >
                            {a.label} →
                          </button>
                        ))}
                      </div>
                    )}
                    {m.reply?.chips && m.id === messages[messages.length - 1]?.id && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.reply.chips.map((c) => (
                          <button key={c} type="button" onClick={() => void send(c)} className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-50">
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {typing && (
              <div className="flex items-center gap-2 pl-9 text-xs text-muted">
                <span className="flex gap-1">
                  <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.2s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.1s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted" />
                </span>
                cavab hazırlanır…
              </div>
            )}
          </div>
          <form onSubmit={submit} className="border-t border-line bg-white p-3">
            <div className="flex items-center gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Mesajınızı yazın
              </label>
              <input
                id="assistant-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={role === 'freelancer' && user ? 'Məs: xidmət təsviri yaz' : 'Məs: kafem üçün loqo lazımdır'}
                className="field h-11 flex-1 rounded-full px-4 text-sm"
                autoComplete="off"
              />
              <button type="submit" aria-label="Göndər" disabled={!input.trim() || typing} className={cn('flex size-11 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40')}>
                <SendHorizontal className="size-5" />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted">Demo rejim: cavablar qaydalara əsaslanır, real AI modeli istifadə olunmur.</p>
          </form>
        </section>
      )}
    </>
  )
}
