import { useState, type FormEvent } from 'react'
import { getLang } from '@/i18n/lang'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Briefcase, GraduationCap, Sparkles, Users } from 'lucide-react'
import { VoiceButton } from '@/components/forms/VoiceButton'
import { LinkedInMark } from '@/components/smart/SmartBits'
import { COURSES } from '@/data/courses'
import { cn } from '@/lib/utils'
import { useAuth, useDB } from '@/store/hooks'

type Mode = 'talent' | 'work'

const EXAMPLES_EN: Record<Mode, Array<[string, string]>> = {
  talent: [
    ['Online ordering website', 'I need an online ordering website for my café: menu, cart, card payment and an admin panel. It should be mobile-friendly and fast. Budget 900 AZN.'],
    ['Logo and brand', 'A logo and brand identity for our new café — we will also use it for the menu and shop window.'],
    ['Menu translation', 'We need to translate a restaurant menu into English for tourists.'],
  ],
  work: [
    ['Web and e-commerce', 'Websites and e-commerce with React and WordPress'],
    ['Presentations and Canva', 'Presentation design, PowerPoint and Canva'],
    ['Excel and data', 'Excel, Power BI and data entry'],
  ],
}

const EXAMPLES: Record<Mode, Array<[string, string]>> = {
  talent: [
    ['Onlayn sifariş saytı', 'Kafem üçün onlayn sifariş saytı lazımdır: menyu, səbət, kartla ödəniş və admin panel. Mobil uyğun və sürətli olsun. Büdcə 900 AZN.'],
    ['Loqo və brend', 'Yeni kafemiz üçün loqo və brend identikası, menyu və vitrin üçün də istifadə edəcəyik.'],
    ['Menyu tərcüməsi', 'Restoran menyusunu turistlər üçün ingilis dilinə tərcümə etmək lazımdır.'],
  ],
  work: [
    ['Veb və e-ticarət', 'React və WordPress ilə sayt, e-ticarət işləri'],
    ['Təqdimat və Canva', 'Təqdimat dizaynı, PowerPoint və Canva'],
    ['Excel və data', 'Excel, Power BI və məlumat daxiletmə'],
  ],
}

/**
 * Ana səhifənin əsas yolu: Smart Match.
 * Müştəri ehtiyacını ətraflı yazır → CV, LinkedIn və portfolio sübutlarına görə ən uyğun insanlar.
 * Freelancer → profilindəki sübutlara görə uyğun işlər.
 */
export function SkillToOffer() {
  const nav = useNavigate()
  const db = useDB()
  const { user, role } = useAuth()
  const [mode, setMode] = useState<Mode>(user && role === 'freelancer' ? 'work' : 'talent')
  const [text, setText] = useState('')
  const collectives = db.teams.filter((t) => t.offers?.length)
  const go = (e?: FormEvent, value = text) => {
    e?.preventDefault()
    const v = value.trim()
    nav(`/smart?mode=${mode}${v.length >= 3 ? `&q=${encodeURIComponent(v)}` : ''}`)
  }
  return (
    <section className="page py-14" aria-labelledby="skill-offer-title">
      <div className="overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-accent-50 p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 ring-1 ring-brand-100">
              <Sparkles className="size-3.5" aria-hidden /> Smart Match
            </p>
            <h2 id="skill-offer-title" className="mt-3 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              Pul yox, reklam yox — <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">bacarıq və keyfiyyət sıralayır</span>
            </h2>
            <p className="mt-3 max-w-xl text-ink-soft">
              Ehtiyacını ətraflı yaz: Compass hər freelancerin CV-sini, LinkedIn idxalını, portfolio postlarını və rəylərini yoxlayıb uyğunluğu izahı ilə göstərir. Yeni hesab da güclü CV ilə önə çıxa bilər.
            </p>
            <div className="mt-5 inline-flex rounded-xl bg-white p-1 ring-1 ring-line" role="tablist" aria-label="Rejim">
              {(
                [
                  ['talent', 'Freelancer tapıram', <Users key="u" className="size-4" />],
                  ['work', 'İş axtarıram', <Briefcase key="b" className="size-4" />],
                ] as const
              ).map(([m, label, icon]) => (
                <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition', mode === m ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink')}>
                  {icon} {label}
                </button>
              ))}
            </div>
            <form onSubmit={go} className="mt-3 flex max-w-xl flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-lift sm:flex-row sm:items-center">
              <label htmlFor="skill-input" className="sr-only">
                {mode === 'talent' ? 'Nə lazımdır?' : 'Nə bacarırsınız?'}
              </label>
              <input
                id="skill-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={mode === 'talent' ? 'məs. Kafem üçün səbət və ödənişi olan sayt' : 'məs. React və WordPress ilə saytlar'}
                className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted/70"
              />
              <div className="flex items-center gap-2">
                <VoiceButton onText={(t) => setText((p) => (p ? `${p} ${t}` : t))} />
                <button type="submit" className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-5 font-semibold text-white transition hover:brightness-110 sm:flex-none">
                  <Sparkles className="size-4" /> Uyğunluğu tap
                </button>
              </div>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              {(getLang() === 'en' ? EXAMPLES_EN : EXAMPLES)[mode].map(([label, full]) => (
                <button key={label} type="button" onClick={() => go(undefined, full)} className="rounded-full border border-line bg-white px-3 py-1 text-sm text-ink-soft transition hover:border-brand-300 hover:text-ink">
                  {label}
                </button>
              ))}
            </div>
          </div>
          <ol className="grid gap-3">
            {[
              { icon: <LinkedInMark className="size-5 text-[12px]" />, t: 'CV, LinkedIn və portfolio', d: 'CV/LinkedIn PDF idxalı və paylaşılan portfolio postları — bacarıqların sübutu buradan gəlir.', to: '/settings?tab=portfolio', cta: 'Profilə keç' },
              { icon: <GraduationCap className="size-5" />, t: `Kurslar — ${COURSES.length} mini-kurs`, d: 'Profilinə görə tövsiyə olunan pulsuz və pullu kurslar: video, quiz — bacarıq profilə düşür.', to: '/kurslar', cta: 'Kurslara bax' },
              { icon: <Users className="size-5" />, t: `Kollektivlər — ${collectives.length} qrup`, d: 'Regionlarda eyni işi görənlər birləşir, şirkətlər toplu sifariş verir.', to: '/kollektivler', cta: 'Kollektivlər' },
            ].map((s, i) => (
              <li key={s.t}>
                <Link to={s.to} className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">{s.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">
                      {i + 1}. {s.t}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{s.d}</span>
                  </span>
                  <span className="hidden items-center gap-1 self-center text-sm font-semibold text-brand-700 sm:inline-flex">
                    {s.cta} <ArrowRight className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
