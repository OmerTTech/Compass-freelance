import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Briefcase,
  ChevronDown,
  ClipboardList,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  User as UserIcon,
  UserRound,
} from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { LangSwitch } from '@/components/layout/LangSwitch'
import { Avatar } from '@/components/ui/Display'
import { Button, IconButton, LinkButton } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Overlay'
import { toast } from '@/components/ui/Toast'
import { loginDemo, logout, markAllNotificationsRead, markNotificationRead, switchRole } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'
import { cn, fullName, timeAgo } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Ana səhifə', end: true },
  { to: '/services', label: 'Xidmətlər' },
  { to: '/jobs', label: 'İş elanları' },
  { to: '/freelancers', label: 'Freelancerlər' },
  { to: '/become-freelancer', label: 'Freelancer ol' },
]

/** Yeni bölmələr köhnə menyunu əvəz etmir — "Yeni" menyusunda əlavə olaraq açılır */
const NEW_NAV = [
  { to: '/smart', label: 'Smart Match', desc: 'CV, LinkedIn və portfolioya görə ən uyğun insan və iş' },
  { to: '/kollektivler', label: 'Kollektivlər', desc: 'Regional qruplar, şirkətlər üçün toplu sifariş' },
  { to: '/kurslar', label: 'Kurslar', desc: 'Profilinə görə tövsiyə olunan pulsuz və pullu mini-kurslar' },
  { to: '/vacancies', label: 'Vakansiyalar', desc: 'Uyğunluq faizi və müraciət izləmə' },
]

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

export function Header() {
  const { user, role } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const loc = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const notifRef = useOutside(notifOpen, () => setNotifOpen(false))
  const menuRef = useOutside(menuOpen, () => setMenuOpen(false))
  const [newOpen, setNewOpen] = useState(false)
  const newRef = useOutside(newOpen, () => setNewOpen(false))
  const pathname = loc.pathname

  useEffect(() => {
    setMobileOpen(false)
    setNotifOpen(false)
    setMenuOpen(false)
    setNewOpen(false)
  }, [loc.pathname])

  const notifications = useMemo(() => (user ? db.notifications.filter((n) => n.userId === user.id).slice(0, 12) : []), [db, user])
  const unreadNotif = notifications.filter((n) => !n.read).length
  const unreadMsgs = useMemo(() => {
    if (!user) return 0
    return db.conversations.filter((c) => c.participantIds.includes(user.id) && db.messages.some((m) => m.conversationId === c.id && m.senderId !== user.id && (!c.readAt[user.id] || m.createdAt > c.readAt[user.id]))).length
  }, [db, user])

  const doSwitch = (r: 'client' | 'freelancer') => {
    switchRole(r)
    setMenuOpen(false)
    toast.info(r === 'freelancer' ? 'Freelancer rejiminə keçdiniz' : 'Müştəri rejiminə keçdiniz', 'Bir hesabla hər iki rolda işləyə bilərsiniz.')
    nav('/dashboard')
  }

  const demoSwitch = (kind: 'client' | 'freelancer') => {
    loginDemo(kind)
    setMenuOpen(false)
    toast.success(kind === 'client' ? 'Demo müştəri hesabına keçdiniz' : 'Demo freelancer hesabına keçdiniz')
    nav('/dashboard')
  }

  return (
    <header className={cn('sticky top-0 border-b border-line/80 bg-white/70 backdrop-blur-xl', menuOpen || notifOpen || newOpen ? 'z-[60]' : 'z-40')}>
      <div className="page flex h-16 items-center gap-3">
        <Link to="/" className="mr-1 shrink-0 rounded-lg xl:mr-2" aria-label="Compass — ana səhifə">
          <Logo />
        </Link>
        <nav aria-label="Əsas naviqasiya" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-lg px-2.5 py-2 text-[14px] font-medium transition xl:px-3 xl:text-[15px]',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
          {/* Daxil olmuş istifadəçidə dar ekranda (1024–1279px) yer azdır: orada yeni bölmələr profil menyusundadır */}
          <div ref={newRef} className={cn('relative', user && 'hidden xl:block')}>
            <button
              type="button"
              onClick={() => setNewOpen((v) => !v)}
              aria-expanded={newOpen}
              aria-haspopup="menu"
              aria-label="Yeni bölmələr"
              title="Yeni bölmələr"
              className={cn(
                'inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-[15px] font-medium transition 2xl:px-3',
                NEW_NAV.some((n) => pathname.startsWith(n.to)) ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
              )}
            >
              <Sparkles className="size-4 2xl:hidden" aria-hidden />
              <span className="hidden 2xl:inline">Yeni</span>
              <span className="rounded-full bg-accent-500 px-1.5 text-[10px] font-bold leading-4 text-white">{NEW_NAV.length}</span>
              <ChevronDown className={cn('hidden size-4 transition 2xl:block', newOpen && 'rotate-180')} />
            </button>
            {newOpen && (
              <div role="menu" className="scrollbar-thin absolute right-0 top-12 z-50 max-h-[calc(100dvh-4.5rem)] w-80 2xl:left-0 2xl:right-auto animate-slide-up overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-1.5 shadow-pop">
                {NEW_NAV.map((n) => (
                  <Link key={n.to} to={n.to} role="menuitem" onClick={() => setNewOpen(false)} className="block rounded-xl px-3 py-2.5 transition hover:bg-canvas">
                    <span className="block text-sm font-semibold text-ink">{n.label}</span>
                    <span className="block text-xs text-muted">{n.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link
            to="/smart"
            aria-label="Smart Match — ağıllı uyğunlaşma"
            title="Smart Match — CV, LinkedIn və portfolioya görə ən uyğun insan və iş"
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-600 to-accent-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-offset-2',
              pathname.startsWith('/smart') && 'ring-2 ring-brand-200 ring-offset-1',
            )}
          >
            <Sparkles className="size-4" aria-hidden />
            <span className="hidden sm:inline lg:hidden xl:inline">Smart Match</span>
          </Link>
          {user ? (
            <>
              <div ref={notifRef} className="relative">
                <IconButton label={`Bildirişlər${unreadNotif ? ` (${unreadNotif} oxunmamış)` : ''}`} onClick={() => setNotifOpen((v) => !v)} aria-expanded={notifOpen}>
                  <Bell className="size-5" />
                  {unreadNotif > 0 && <span className="absolute right-1.5 top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-[18px] text-white">{unreadNotif}</span>}
                </IconButton>
                {notifOpen && (
                  <div className="absolute right-0 top-12 z-50 w-[min(92vw,380px)] animate-slide-up overflow-hidden rounded-2xl border border-line bg-white shadow-pop">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <p className="font-semibold text-ink">Bildirişlər</p>
                      {unreadNotif > 0 && (
                        <button type="button" className="text-sm font-medium text-brand-700 hover:underline" onClick={() => markAllNotificationsRead(user.id)}>
                          Hamısını oxunmuş et
                        </button>
                      )}
                    </div>
                    <ul className="scrollbar-thin max-h-[60vh] overflow-y-auto">
                      {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">Hələ bildiriş yoxdur.</li>}
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id)
                              setNotifOpen(false)
                              if (n.link) nav(n.link)
                            }}
                            className={cn('flex w-full gap-3 border-b border-line/60 px-4 py-3 text-left transition hover:bg-canvas', !n.read && 'bg-brand-50/40')}
                          >
                            <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-500')} />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium text-ink">{n.title}</span>
                              {n.body && <span className="mt-0.5 block text-xs text-muted">{n.body}</span>}
                              <span className="mt-1 block text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <IconButton label={`Mesajlar${unreadMsgs ? ` (${unreadMsgs} oxunmamış)` : ''}`} onClick={() => nav('/messages')} className="hidden sm:inline-flex">
                <MessageSquare className="size-5" />
                {unreadMsgs > 0 && <span className="absolute right-1.5 top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold leading-[18px] text-white">{unreadMsgs}</span>}
              </IconButton>
              <IconButton label="Seçilmişlər" onClick={() => nav('/dashboard?tab=favorites')} className="hidden xl:inline-flex">
                <Heart className="size-5" />
              </IconButton>
              {role === 'client' ? (
                <LinkButton to="/jobs/new" size="sm" icon={<Plus className="size-4" />} className="ml-1 hidden whitespace-nowrap md:inline-flex" aria-label="Elan ver" title="İş elanı yerləşdir">
                  <span className="lg:hidden xl:inline">Elan ver</span>
                </LinkButton>
              ) : (
                <LinkButton to="/services/new" size="sm" icon={<Plus className="size-4" />} className="ml-1 hidden whitespace-nowrap md:inline-flex" aria-label="Xidmət yarat" title="Xidmət yarat">
                  <span className="lg:hidden xl:inline">Xidmət yarat</span>
                </LinkButton>
              )}
              <div ref={menuRef} className="relative ml-1">
                <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-haspopup="menu" className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition hover:bg-ink/5">
                  <Avatar user={user} size={34} />
                  <ChevronDown className="hidden size-4 text-muted sm:block" />
                </button>
                {menuOpen && (
                  <div role="menu" className="scrollbar-thin absolute right-0 top-12 z-50 max-h-[calc(100dvh-4.5rem)] w-[21rem] animate-slide-up overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-1.5 shadow-pop">
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <Avatar user={user} size={40} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{fullName(user)}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                    </div>
                    <div className="mx-2 mb-2 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1" role="group" aria-label="Aktiv rol">
                      {(['client', 'freelancer'] as const).map((r) => (
                        <button key={r} type="button" onClick={() => doSwitch(r)} className={cn('rounded-lg px-2 py-1.5 text-xs font-semibold transition', role === r ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink')}>
                          {r === 'client' ? 'Müştəri rejimi' : 'Freelancer rejimi'}
                        </button>
                      ))}
                    </div>
                    <MenuLink to="/dashboard" icon={<LayoutDashboard className="size-4" />}>
                      İdarə paneli
                    </MenuLink>
                    {role === 'freelancer' && (
                      <MenuLink to={`/freelancers/${user.id}`} icon={<UserRound className="size-4" />}>
                        Açıq profilim
                      </MenuLink>
                    )}
                    <MenuLink to="/messages" icon={<MessageSquare className="size-4" />}>
                      Mesajlar
                    </MenuLink>
                    {role === 'freelancer' && (
                      <>
                        <MenuLink to="/applications" icon={<ClipboardList className="size-4" />}>
                          Müraciətlərim
                        </MenuLink>
                        <MenuLink to="/cv" icon={<FileText className="size-4" />}>
                          Canlı CV
                        </MenuLink>
                      </>
                    )}
                    <MenuLink to="/settings" icon={<Settings className="size-4" />}>
                      Profil və ayarlar
                    </MenuLink>
                    <div className="my-1.5 border-t border-line" />
                    <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Yeni bölmələr</p>
                    <div className="grid grid-cols-2 gap-0.5">
                      {NEW_NAV.map((n) => (
                        <MenuLink key={n.to} to={n.to} icon={<Sparkles className="size-4 shrink-0" />}>
                          {n.label}
                        </MenuLink>
                      ))}
                    </div>
                    <div className="my-1.5 border-t border-line" />
                    <div className="flex items-center justify-between px-3 py-1.5">
                      <span className="text-sm text-ink-soft">Dil</span>
                      <LangSwitch />
                    </div>
                    <div className="my-1.5 border-t border-line" />
                    <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Demo hesablar</p>
                    <div className="grid grid-cols-2 gap-0.5">
                      <button type="button" role="menuitem" title="Demo müştəriyə keç" onClick={() => demoSwitch('client')} className="flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm text-ink-soft hover:bg-canvas">
                        <RefreshCw className="size-4 shrink-0" /> Demo müştəri
                      </button>
                      <button type="button" role="menuitem" title="Demo freelancerə keç" onClick={() => demoSwitch('freelancer')} className="flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm text-ink-soft hover:bg-canvas">
                        <RefreshCw className="size-4 shrink-0" /> Demo freelancer
                      </button>
                    </div>
                    <div className="my-1.5 border-t border-line" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        logout()
                        toast.info('Hesabdan çıxdınız')
                        nav('/')
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger-soft"
                    >
                      <LogOut className="size-4" /> Çıxış
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <LinkButton to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Daxil ol
              </LinkButton>
              <LinkButton to="/register" size="sm" className="hidden sm:inline-flex">
                Qeydiyyatdan keç
              </LinkButton>
            </>
          )}
          <IconButton label="Menyu" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </IconButton>
        </div>
      </div>


      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title={<Logo size={26} />} width="max-w-sm">
        <nav aria-label="Mobil naviqasiya" className="flex flex-col p-3">
          <NavLink to="/smart" className="mb-2 flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-4 py-3 text-base font-semibold text-white">
            <Sparkles className="size-5" aria-hidden /> Smart Match
          </NavLink>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('rounded-xl px-4 py-3 text-base font-medium', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-canvas')}>
              {n.label}
            </NavLink>
          ))}
          <p className="mt-3 px-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Yeni bölmələr</p>
          {NEW_NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('rounded-xl px-4 py-2.5 text-base font-medium', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-canvas')}>
              {n.label}
            </NavLink>
          ))}
          <div className="mt-3 px-4">
            <LangSwitch />
          </div>
          <div className="my-3 border-t border-line" />
          {user ? (
            <>
              <NavLink to="/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium hover:bg-canvas">
                <LayoutDashboard className="size-5 text-muted" /> İdarə paneli
              </NavLink>
              <NavLink to="/messages" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium hover:bg-canvas">
                <MessageSquare className="size-5 text-muted" /> Mesajlar {unreadMsgs > 0 && <span className="rounded-full bg-brand-600 px-2 text-xs text-white">{unreadMsgs}</span>}
              </NavLink>
              {role === 'freelancer' && (
                <>
                  <NavLink to="/applications" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium hover:bg-canvas">
                    <ClipboardList className="size-5 text-muted" /> Müraciətlərim
                  </NavLink>
                  <NavLink to="/cv" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium hover:bg-canvas">
                    <FileText className="size-5 text-muted" /> Canlı CV
                  </NavLink>
                </>
              )}
              <NavLink to="/settings" className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium hover:bg-canvas">
                <UserIcon className="size-5 text-muted" /> Profil və ayarlar
              </NavLink>
              <div className="mt-3 grid gap-2 px-1">
                {role === 'client' ? (
                  <LinkButton to="/jobs/new" icon={<Briefcase className="size-4" />}>
                    İş elanı yerləşdir
                  </LinkButton>
                ) : (
                  <LinkButton to="/services/new" icon={<Plus className="size-4" />}>
                    Xidmət yarat
                  </LinkButton>
                )}
                <Button variant="secondary" onClick={() => doSwitch(role === 'client' ? 'freelancer' : 'client')}>
                  {role === 'client' ? 'Freelancer rejiminə keç' : 'Müştəri rejiminə keç'}
                </Button>
              </div>
            </>
          ) : (
            <div className="grid gap-2 px-1">
              <LinkButton to="/register">Qeydiyyatdan keç</LinkButton>
              <LinkButton to="/login" variant="secondary">
                Daxil ol
              </LinkButton>
            </div>
          )}
        </nav>
      </Drawer>
    </header>
  )
}

function MenuLink({ to, icon, children }: { to: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link to={to} role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-canvas hover:text-ink">
      {icon}
      {children}
    </Link>
  )
}
