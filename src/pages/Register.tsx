import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Briefcase, Repeat, UserPlus, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Display'
import { Checkbox, Field, Input, OptionCards } from '@/components/ui/Form'
import { errorMessage, toast } from '@/components/ui/Toast'
import { usePageTitle } from '@/hooks/usePageTitle'
import { register } from '@/store/actions'
import type { RolePreference } from '@/types'
import { AuthLayout } from './AuthLayout'

export default function Register() {
  usePageTitle('Qeydiyyat')
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [f, setF] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' })
  const [role, setRole] = useState<RolePreference>((params.get('role') as RolePreference) || 'both')
  const [agree, setAgree] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }))

  const errors = useMemo(() => {
    const e: Partial<Record<keyof typeof f | 'agree', string>> = {}
    if (!f.firstName.trim()) e.firstName = 'Adınızı daxil edin.'
    if (!f.lastName.trim()) e.lastName = 'Soyadınızı daxil edin.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Düzgün e-poçt daxil edin.'
    if (f.password.length < 6) e.password = 'Parol ən azı 6 simvol olmalıdır.'
    if (f.confirm !== f.password) e.confirm = 'Parollar eyni deyil.'
    if (!agree) e.agree = 'Demo şərtlərini qəbul edin.'
    return e
  }, [f, agree])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setError('')
    if (Object.keys(errors).length) return
    try {
      const u = register({ ...f, rolePreference: role, remember: true })
      toast.success(`Xoş gəldiniz, ${u.firstName}!`, role === 'client' ? 'İlk iş elanınızı yerləşdirə bilərsiniz.' : 'Profilinizi tamamlayın və ilk xidmətinizi yayımlayın.')
      const next = params.get('next')
      nav(next || (role === 'client' ? '/dashboard' : '/settings?welcome=1'), { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    }
  }
  const err = (k: keyof typeof errors) => (submitted ? errors[k] : undefined)

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight">Qeydiyyatdan keç</h1>
      <p className="mt-1.5 text-muted">
        Artıq hesabınız var?{' '}
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          Daxil olun
        </Link>
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {error && <Notice tone="danger">{error}</Notice>}
        <fieldset>
          <legend className="label">Platformadan necə istifadə edəcəksiniz?</legend>
          <OptionCards<RolePreference>
            name="Hesab növü"
            value={role}
            onChange={setRole}
            columns={1}
            options={[
              { value: 'client', label: 'Xidmət axtarıram', description: 'İş elanı yerləşdirmək və sifariş vermək', icon: <Briefcase className="size-4" /> },
              { value: 'freelancer', label: 'Xidmət təklif edirəm', description: 'Xidmət yayımlamaq və işlərə müraciət etmək', icon: <UserRound className="size-4" /> },
              { value: 'both', label: 'Hər ikisi', description: 'Rolu istənilən vaxt dəyişmək olar', icon: <Repeat className="size-4" /> },
            ]}
          />
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Ad" required error={err('firstName')}>
            {(id) => <Input id={id} autoComplete="given-name" value={f.firstName} invalid={Boolean(err('firstName'))} onChange={(e) => set('firstName', e.target.value)} />}
          </Field>
          <Field label="Soyad" required error={err('lastName')}>
            {(id) => <Input id={id} autoComplete="family-name" value={f.lastName} invalid={Boolean(err('lastName'))} onChange={(e) => set('lastName', e.target.value)} />}
          </Field>
        </div>
        <Field label="E-poçt" required error={err('email')} help="Demo: təsdiq e-məktubu göndərilmir.">
          {(id, d) => <Input id={id} aria-describedby={d} type="email" autoComplete="email" value={f.email} invalid={Boolean(err('email'))} onChange={(e) => set('email', e.target.value)} />}
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Parol" required error={err('password')}>
            {(id) => <Input id={id} type="password" autoComplete="new-password" value={f.password} invalid={Boolean(err('password'))} onChange={(e) => set('password', e.target.value)} />}
          </Field>
          <Field label="Parolu təkrarlayın" required error={err('confirm')}>
            {(id) => <Input id={id} type="password" autoComplete="new-password" value={f.confirm} invalid={Boolean(err('confirm'))} onChange={(e) => set('confirm', e.target.value)} />}
          </Field>
        </div>
        <div>
          <Checkbox label="Bunun ideaton prototipi olduğunu, real ödəniş və müqavilə aparılmadığını başa düşürəm." checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          {err('agree') && <p className="mt-1 text-xs font-medium text-danger">{err('agree')}</p>}
        </div>
        <Button type="submit" block size="lg" icon={<UserPlus className="size-5" />}>
          Hesab yarat
        </Button>
      </form>
      <p className="mt-6 text-xs leading-relaxed text-muted">Məlumatlarınız yalnız bu brauzerdə saxlanılır. Parol SHA-256 ilə heşlənir. Real buraxılış üçün yaş, əmək qabiliyyəti və müqavilə qaydaları yerli qanunvericiliyə uyğun yoxlanılmalıdır.</p>
    </AuthLayout>
  )
}
