import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Briefcase, Eye, EyeOff, LogIn, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Display'
import { Checkbox, Field, Input } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/config/app'
import { usePageTitle } from '@/hooks/usePageTitle'
import { login, loginDemo } from '@/store/actions'
import { AuthLayout } from './AuthLayout'

export default function Login() {
  usePageTitle('Daxil ol')
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/dashboard'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const u = login(email, password, remember)
      toast.success(`Xoş gəldiniz, ${u.firstName}!`)
      nav(next, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const demo = (kind: 'client' | 'freelancer') => {
    const u = loginDemo(kind)
    toast.success(`${DEMO_ACCOUNTS[kind].label} kimi daxil oldunuz`, `${u.firstName} ${u.lastName}`)
    nav(next === '/dashboard' ? '/dashboard' : next, { replace: true })
  }

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight">Daxil ol</h1>
      <p className="mt-1.5 text-muted">
        Hesabınız yoxdur?{' '}
        <Link to={`/register${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-brand-700 hover:underline">
          Qeydiyyatdan keçin
        </Link>
      </p>

      <section aria-labelledby="demo-title" className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
        <p id="demo-title" className="text-sm font-semibold text-ink">
          Demo hesablarla bir kliklə daxil olun
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => demo('client')} icon={<Briefcase className="size-4" />}>
            Demo müştəri
          </Button>
          <Button variant="secondary" onClick={() => demo('freelancer')} icon={<UserRound className="size-4" />}>
            Demo freelancer
          </Button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {DEMO_ACCOUNTS.client.email} · {DEMO_ACCOUNTS.freelancer.email} — parol: <code className="rounded bg-white px-1">{DEMO_PASSWORD}</code>
        </p>
      </section>

      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> və ya e-poçt ilə <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <Notice tone="danger">{error}</Notice>}
        <Field label="E-poçt" required>
          {(id) => <Input id={id} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ad@nümunə.az" />}
        </Field>
        <Field label="Parol" required>
          {(id) => (
            <div className="relative">
              <Input id={id} type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-12" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink" aria-label={show ? 'Parolu gizlət' : 'Parolu göstər'}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          )}
        </Field>
        <Checkbox label="Sessiyanı yadda saxla" description="Söndürülsə, sessiya yalnız bu tabda qalır — eyni brauzerdə iki fərqli hesabı yan-yana sınamaq üçün rahatdır." checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        <Button type="submit" block size="lg" loading={busy} icon={<LogIn className="size-5" />}>
          Daxil ol
        </Button>
      </form>
      <p className="mt-6 text-xs leading-relaxed text-muted">Demo autentifikasiya: parollar brauzerdə SHA-256 ilə heşlənir, açıq mətn kimi saxlanılmır. Bu, production təhlükəsizliyi deyil — real buraxılışda server tərəfli auth istifadə olunacaq.</p>
    </AuthLayout>
  )
}
