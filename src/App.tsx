import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Briefcase, Compass, Home, Search, UserCircle2 } from 'lucide-react'
import { AssistantWidget } from '@/components/assistant/AssistantWidget'
import { LangSwitch } from '@/components/layout/LangSwitch'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ProfileDrawerHost } from '@/components/marketplace/ProfileDrawer'
import { Skeleton } from '@/components/ui/Display'
import { ConfirmHost } from '@/components/ui/Overlay'
import { ToastHost } from '@/components/ui/Toast'
import { useAuth } from '@/store/hooks'
import { cn } from '@/lib/utils'
import Landing from '@/pages/Landing'

const Services = lazy(() => import('@/pages/Services'))
const ServiceDetail = lazy(() => import('@/pages/ServiceDetail'))
const ServiceForm = lazy(() => import('@/pages/ServiceForm'))
const Jobs = lazy(() => import('@/pages/Jobs'))
const JobWizard = lazy(() => import('@/pages/JobWizard'))
const JobDetail = lazy(() => import('@/pages/JobDetail'))
const Freelancers = lazy(() => import('@/pages/Freelancers'))
const FreelancerProfile = lazy(() => import('@/pages/FreelancerProfile'))
const BecomeFreelancer = lazy(() => import('@/pages/BecomeFreelancer'))
const HowItWorks = lazy(() => import('@/pages/HowItWorks'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const OrderDetail = lazy(() => import('@/pages/OrderDetail'))
const Messages = lazy(() => import('@/pages/Messages'))
const Settings = lazy(() => import('@/pages/Settings'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Start = lazy(() => import('@/pages/Start'))
const SmartMatch = lazy(() => import('@/pages/SmartMatch'))
const Vacancies = lazy(() => import('@/pages/Vacancies'))
const VacancyDetail = lazy(() => import('@/pages/VacancyDetail'))
const Applications = lazy(() => import('@/pages/Applications'))
const CvBuilder = lazy(() => import('@/pages/CvBuilder'))
const CvPassport = lazy(() => import('@/pages/CvPassport'))
const Kurslar = lazy(() => import('@/pages/Kurslar'))
const KursDetail = lazy(() => import('@/pages/Kurslar').then((m) => ({ default: m.KursDetail })))
const AkademiyaRedirect = lazy(() => import('@/pages/Kurslar').then((m) => ({ default: m.AkademiyaRedirect })))
const Kollektivler = lazy(() => import('@/pages/Kollektivler'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

/** Daxil olmayan istifadəçini giriş səhifəsinə yönləndirir və geri qayıdış ünvanını saxlayır */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return <>{children}</>
}

function PageFallback() {
  return (
    <div className="page space-y-4 py-10" aria-busy="true" aria-label="Yüklənir">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-5 w-96" />
      <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  )
}

const MOBILE_TABS = [
  { to: '/', label: 'Ana', icon: Home, end: true },
  { to: '/services', label: 'Xidmət', icon: Search },
  { to: '/jobs', label: 'Elan', icon: Briefcase },
  { to: '/freelancers', label: 'Pro', icon: Compass },
  { to: '/become-freelancer', label: 'Qoşul', icon: UserCircle2 },
]

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:shadow-pop">
        Əsas məzmuna keç
      </a>
      <ScrollToTop />
      <Header />
      <main id="main" className="flex-1 pb-24 lg:pb-0">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/new" element={<RequireAuth><ServiceForm /></RequireAuth>} />
            <Route path="/services/:id/edit" element={<RequireAuth><ServiceForm /></RequireAuth>} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/new" element={<JobWizard />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/freelancers" element={<Freelancers />} />
            <Route path="/freelancers/:id" element={<FreelancerProfile />} />
            <Route path="/become-freelancer" element={<BecomeFreelancer />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
            <Route path="/orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
            <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
            <Route path="/messages/:id" element={<RequireAuth><Messages /></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
            <Route path="/start" element={<Start />} />
            <Route path="/smart" element={<SmartMatch />} />
            <Route path="/vacancies" element={<Vacancies />} />
            <Route path="/vacancies/:id" element={<VacancyDetail />} />
            <Route path="/applications" element={<RequireAuth><Applications /></RequireAuth>} />
            <Route path="/cv" element={<RequireAuth><CvBuilder /></RequireAuth>} />
            <Route path="/cv/:id" element={<CvPassport />} />
            <Route path="/kurslar" element={<Kurslar />} />
            <Route path="/kurslar/:id" element={<KursDetail />} />
            <Route path="/akademiya" element={<AkademiyaRedirect />} />
            <Route path="/akademiya/:id" element={<AkademiyaRedirect />} />
            <Route path="/kollektivler" element={<Kollektivler />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <nav className="compass-tabbar lg:hidden" aria-label="Mobil naviqasiya">
        {MOBILE_TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={cn('compass-tab-item tap')}>
            {({ isActive }) => (
              <span className="flex flex-col items-center justify-center gap-0.5" data-active={isActive ? 'true' : undefined}>
                <t.icon className="size-5" aria-hidden />
                <span>{t.label}</span>
                {isActive && <span className="sr-only">(aktiv)</span>}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <AssistantWidget />
      <LangSwitch floating className="hidden lg:inline-flex" />
      <ProfileDrawerHost />
      <ConfirmHost />
      <ToastHost />
    </div>
  )
}
