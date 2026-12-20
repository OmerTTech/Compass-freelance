import { useState } from 'react'
import { CheckCircle2, FileSignature, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Overlay'
import { RULES } from '@/config/app'
import { termsSummary, TERMS_MODE_LABEL } from '@/lib/terms'
import { daysFromNow, formatDate, formatMoney } from '@/lib/utils'
import type { AgreementTerms } from '@/types'

export interface AgreementData {
  clientName: string
  freelancerName: string
  title: string
  price: number
  deliveryDays: number
  scope: string[]
  terms: AgreementTerms
  /** Freelancer bu şərtləri artıq təklif edib/təsdiqləyib? */
  freelancerAgreed: boolean
  reference?: string
}

export function agreementText(d: AgreementData): string[] {
  return [
    `RƏQƏMSAL RAZILAŞMA (DEMO SİMULYASİYASI)${d.reference ? ` № ${d.reference}` : ''}`,
    `Tərəflər: Sifarişçi — ${d.clientName}; İcraçı — ${d.freelancerName}.`,
    `1. Mövzu: ${d.title}.`,
    `2. İş həcmi: ${d.scope.length ? d.scope.join('; ') : 'xidmət təsvirində göstərildiyi kimi'}.`,
    `3. Məbləğ: ${formatMoney(d.price)}. Ödəniş platformada qorunur və iş sifarişçi tərəfindən təsdiqləndikdən sonra icraçıya köçürülür. Platforma komissiyası (əgər varsa) icraçının qazancından tutulur.`,
    `4. Təhvil müddəti: ${d.deliveryDays} gün (təxmini son tarix: ${formatDate(daysFromNow(d.deliveryDays), true)}).`,
    `5. Düzəliş şərti: ${TERMS_MODE_LABEL[d.terms.mode]} — ${termsSummary(d.terms)}.${d.terms.extra ? ` Əlavə şərt: “${d.terms.extra}”.` : ''} ${RULES.revision.definition}`,
    '6. Ləğv: iş başlamazdan əvvəl tərəflərdən biri sifarişi ləğv edə bilər; bu halda demo məbləğ tam qaytarılır. Razılaşma alınmasa, sifariş avtomatik ləğv olunur.',
    '7. Bu sənəd yalnız prototip nümayişidir, hüquqi qüvvəyə malik deyil və heç bir dövlət sistemi ilə əlaqəli deyil.',
  ]
}

/**
 * Generik rəqəmsal müqavilə pəncərəsi — DEMO.
 * Rəsmi SİMA brendi, loqosu və ya autentifikasiya ekranı istifadə edilmir; PIN və ya şəxsiyyət məlumatı soruşulmur.
 */
export function AgreementModal({ open, data, onCancel, onConfirm }: { open: boolean; data: AgreementData; onCancel: () => void; onConfirm: () => void }) {
  const [reviewed, setReviewed] = useState(false)
  const [done, setDone] = useState(false)
  const close = () => {
    setReviewed(false)
    setDone(false)
    onCancel()
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title="Rəqəmsal müqavilə — Demo simulyasiyası"
      size="lg"
      footer={
        done ? (
          <Button onClick={() => { setDone(false); setReviewed(false); onConfirm() }} data-autofocus>
            Ödənişə keç
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={close}>
              Ləğv et
            </Button>
            <Button variant="secondary" onClick={() => { setReviewed(true); document.getElementById('agreement-text')?.scrollIntoView({ behavior: 'smooth' }) }}>
              Şərtləri yoxla
            </Button>
            <Button disabled={!reviewed} onClick={() => setDone(true)} icon={<FileSignature className="size-4" />} title={!reviewed ? 'Əvvəlcə şərtləri yoxlayın' : undefined}>
              Demo imzanı təsdiqlə
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-xl border border-[#fde3b4] bg-warn-soft px-4 py-3 text-sm text-[#7a4a00]" role="note">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong>Bu ekran yalnız prototip nümayişidir. Rəsmi SİMA inteqrasiyası deyil.</strong> PIN kod, şəxsiyyət vəsiqəsi və ya e-imza məlumatı soruşulmur. Rəsmi inteqrasiya üçün icazəli API və tərəfdaşlıq tələb olunur.
          </p>
        </div>
        {done ? (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex size-16 animate-pop items-center justify-center rounded-full bg-accent-50 text-accent-600">
              <CheckCircle2 className="size-9" />
            </span>
            <p className="mt-4 text-lg font-semibold">Demo razılaşması uğurla simulyasiya edildi.</p>
            <p className="mt-1 max-w-md text-sm text-muted">
              {data.freelancerAgreed
                ? 'Hər iki tərəf şərtləri təsdiqləyib: freelancer bu şərtləri xidmət/müraciət zamanı təklif edib, siz isə indi təsdiqlədiniz.'
                : 'Siz fərqli şərt təklif etdiniz. Freelancer təsdiqləyənə və ya əks-təklif verənə qədər iş başlamayacaq; razılaşma alınmasa, demo ödəniş qaytarılacaq.'}
            </p>
          </div>
        ) : (
          <>
            <dl className="grid gap-3 rounded-xl border border-line p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Sifarişçi</dt>
                <dd className="font-semibold">{data.clientName}</dd>
              </div>
              <div>
                <dt className="text-muted">İcraçı (freelancer)</dt>
                <dd className="font-semibold">{data.freelancerName}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">İş</dt>
                <dd className="font-semibold">{data.title}</dd>
              </div>
              <div>
                <dt className="text-muted">Razılaşdırılmış məbləğ</dt>
                <dd className="font-semibold">{formatMoney(data.price)}</dd>
              </div>
              <div>
                <dt className="text-muted">Təhvil müddəti</dt>
                <dd className="font-semibold">{data.deliveryDays} gün</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">Düzəliş siyasəti</dt>
                <dd className="font-semibold">
                  {TERMS_MODE_LABEL[data.terms.mode]} — {termsSummary(data.terms)}
                </dd>
              </div>
            </dl>
            <div id="agreement-text" className={`rounded-xl border bg-canvas p-4 text-sm leading-relaxed text-ink-soft transition ${reviewed ? 'border-brand-300' : 'border-line'}`}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Müqavilə önizləməsi</p>
              <div className={reviewed ? '' : 'max-h-28 overflow-hidden [mask-image:linear-gradient(black,transparent)]'}>
                {agreementText(data).map((line, i) => (
                  <p key={i} className={i === 0 ? 'mb-2 font-semibold text-ink' : 'mb-1.5'}>
                    {line}
                  </p>
                ))}
              </div>
              {!reviewed && <p className="mt-2 text-xs text-muted">Təsdiqləməzdən əvvəl “Şərtləri yoxla” düyməsi ilə tam mətni açın.</p>}
            </div>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              <li className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-line">
                <CheckCircle2 className={data.freelancerAgreed ? 'size-4 text-accent-600' : 'size-4 text-muted'} />
                Freelancer: {data.freelancerAgreed ? 'şərtləri təklif edib (təsdiq)' : 'təsdiq gözlənilir'}
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-line">
                <CheckCircle2 className={reviewed ? 'size-4 text-brand-600' : 'size-4 text-muted'} />
                Sifarişçi: {reviewed ? 'şərtlər yoxlanıldı' : 'yoxlanılmayıb'}
              </li>
            </ul>
          </>
        )}
      </div>
    </Modal>
  )
}
