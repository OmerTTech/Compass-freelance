import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Copy, Eye, FileCheck2, Lock, Printer, Share2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Notice, ProgressRing } from '@/components/ui/Display'
import { Toggle } from '@/components/ui/Form'
import { Segmented } from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { CvPaper } from '@/components/profile/CvPaper'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuth, useDB } from '@/store/hooks'
import { updateProfile } from '@/store/actions'
import { analyzeCv, buildCv, type CvLang, type CvTemplate } from '@/lib/cvbuilder'
import { cn } from '@/lib/utils'

export function passportUrl(userId: string): string {
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}#/cv/${userId}`
}

export default function CvBuilder() {
  usePageTitle('Canlı CV')
  const db = useDB()
  const { user } = useAuth()
  const [lang, setLang] = useState<CvLang>('az')
  const [tpl, setTpl] = useState<CvTemplate>('modern')
  const [withEmail, setWithEmail] = useState(false)
  const cv = useMemo(() => (user ? buildCv(db, user, { includeEmail: withEmail }) : null), [db, user, withEmail])
  const report = useMemo(() => (cv ? analyzeCv(cv) : null), [cv])
  if (!user || !cv || !report) return null
  const url = passportUrl(user.id)
  const shared = user.privacy.cvPublic

  const print = () => {
    try {
      window.print()
    } catch {
      toast.info('Çap bu görünüşdə bağlıdır', 'Lokal versiyada "Çap et → PDF kimi saxla" seçin.')
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link kopyalandı')
    } catch {
      toast.info('Linki əl ilə kopyalayın', url)
    }
  }

  return (
    <div className="page py-8">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Canlı CV</p>
          <h1 className="mt-1 text-[30px] font-bold tracking-tight text-ink">CV-ni sən yazmırsan — işlərin yazır</h1>
          <p className="mt-1 max-w-2xl text-ink-soft">Hər tamamlanan Compass sifarişi CV-yə təsdiqlənmiş sətir kimi düşür. İşəgötürən QR kodla yoxlayır.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<Printer className="size-4" />} onClick={print}>
            Çap et / PDF
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="no-print space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <div className="flex items-center gap-4">
              <ProgressRing value={report.score / 100} size={72} tone={report.score >= 70 ? 'success' : 'brand'}>
                <span className="text-lg font-bold text-ink">{report.score}</span>
              </ProgressRing>
              <div>
                <p className="font-semibold text-ink">CV gücü</p>
                <p className="help">{report.score >= 80 ? 'Əla — işəgötürənlərə hazırdır' : report.score >= 55 ? 'Yaxşıdır, 2–3 addım qalıb' : 'Başlanğıc — aşağıdakı addımlar'}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {report.checks.map((c) => (
                <li key={c.label} className="flex items-start gap-2">
                  {c.ok ? <Check className="mt-0.5 size-4 shrink-0 text-accent-600" aria-label="Tamamdır" /> : <X className="mt-0.5 size-4 shrink-0 text-muted" aria-label="Çatmır" />}
                  <span className={cn('min-w-0', c.ok ? 'text-ink-soft' : 'text-ink')}>
                    {c.label}
                    {!c.ok && (
                      <span className="block text-xs text-muted">
                        {c.link ? (
                          <Link to={c.link} className="inline-flex items-center gap-0.5 text-brand-700 hover:underline">
                            {c.tip} <ArrowUpRight className="size-3" aria-hidden />
                          </Link>
                        ) : (
                          c.tip
                        )}{' '}
                        <b className="text-accent-700">+{c.gain}</b>
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card space-y-4 p-5">
            <div>
              <p className="label">Şablon</p>
              <Segmented
                value={tpl}
                onChange={setTpl}
                items={[
                  { value: 'modern', label: 'Müasir' },
                  { value: 'classic', label: 'Klassik' },
                  { value: 'ats', label: 'ATS' },
                ]}
              />
              {tpl === 'ats' && <p className="help mt-1">ATS — işəgötürən sistemlərinin avtomatik oxuduğu sadə format.</p>}
            </div>
            <div>
              <p className="label">Dil</p>
              <Segmented
                value={lang}
                onChange={setLang}
                items={[
                  { value: 'az', label: 'Azərbaycanca' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </div>
            <Toggle checked={withEmail} onChange={setWithEmail} label="E-poçtu CV-də göstər" description="Standart olaraq gizlidir" />
          </div>

          <div className="card p-5">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <Share2 className="size-5 text-brand-600" aria-hidden /> Bacarıq pasportu
            </p>
            <p className="help mt-1">Paylaşılan səhifədə yalnız CV görünür — e-poçt, telefon və dəqiq ünvan yox.</p>
            <div className="mt-3">
              <Toggle
                checked={shared}
                onChange={(on) => {
                  updateProfile(user.id, { privacy: { ...user.privacy, cvPublic: on } })
                  toast.success(on ? 'Pasport paylaşıma açıldı' : 'Pasport gizlədildi')
                }}
                label={shared ? 'Link ilə açıqdır' : 'Gizlidir (yalnız siz görürsünüz)'}
              />
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" icon={<Copy className="size-4" />} onClick={() => void copy()} disabled={!shared}>
                Linki kopyala
              </Button>
              <Link to={`/cv/${user.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-brand-700 hover:bg-brand-50">
                <Eye className="size-4" aria-hidden /> Bax
              </Link>
            </div>
            {!shared && (
              <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                <Lock className="size-3" aria-hidden /> QR kod yalnız paylaşım açıq olanda başqaları üçün işləyir.
              </p>
            )}
          </div>
          <Notice tone="info" icon={<FileCheck2 className="size-5" />}>
            Yoxlama kodu ({cv.verifyCode}) Compass-dakı real sifarişlərə bağlıdır — saxta təcrübə yazmaq mümkün deyil.
          </Notice>
        </aside>

        <div className="min-w-0 overflow-x-auto">
          <CvPaper cv={cv} lang={lang} template={tpl} verifyUrl={url} />
        </div>
      </div>
    </div>
  )
}
