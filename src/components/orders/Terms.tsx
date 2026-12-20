import { FileSignature, Infinity as InfinityIcon, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { Field, Input, OptionCards, Textarea } from '@/components/ui/Form'
import { Notice } from '@/components/ui/Display'
import { RULES } from '@/config/app'
import { isUnlimited, makeTerms, STANDARD_TERMS, termsSummary, TERMS_MODE_LABEL, UNLIMITED_ROUNDS } from '@/lib/terms'
import { cn } from '@/lib/utils'
import type { AgreementTerms, TermsMode } from '@/types'

/** Razılaşma şərtlərinin redaktoru: standart / şərtsiz / qarşılıqlı fərdi */
export function TermsEditor({ value, onChange, name = 'terms' }: { value: AgreementTerms; onChange: (t: AgreementTerms) => void; name?: string }) {
  const r = RULES.revision
  const setMode = (mode: TermsMode) => onChange(makeTerms(mode, mode === 'custom' ? { revisionRounds: value.mode === 'custom' ? value.revisionRounds : 1, windowDays: value.mode === 'custom' ? value.windowDays : 5, extra: value.extra } : { extra: value.extra }))
  return (
    <div className="space-y-4">
      <OptionCards<TermsMode>
        name={name}
        value={value.mode}
        onChange={setMode}
        columns={3}
        options={[
          { value: 'standard', label: 'Standart şərt', description: `${STANDARD_TERMS.windowDays} gün ərzində ${STANDARD_TERMS.revisionRounds} düzəliş — tövsiyə olunur`, icon: <ShieldCheck className="size-4" /> },
          { value: 'none', label: 'Şərtsiz', description: 'Düzəliş öhdəliyi yoxdur (tort, dərs, sadə işlər)', icon: <InfinityIcon className="size-4" /> },
          { value: 'custom', label: 'Fərdi şərt', description: 'Tərəflər qarşılıqlı razılaşır, digər tərəf təsdiqləyir', icon: <SlidersHorizontal className="size-4" /> },
        ]}
      />
      {value.mode === 'custom' && (
        <div className="grid gap-3 rounded-xl border border-brand-100 bg-brand-50/40 p-4 sm:grid-cols-2">
          <Field label="Düzəliş sayı" help={isUnlimited(value) ? 'Limitsiz: müddət ərzində istənilən sayda düzəliş' : 'İstənilən say — limit tərəflərin razılığıdır'}>
            {(id) => (
              <div className="flex items-center gap-2">
                <Input id={id} type="number" min={0} disabled={isUnlimited(value)} value={isUnlimited(value) ? '' : value.revisionRounds} placeholder={isUnlimited(value) ? '∞' : undefined} onChange={(e) => onChange(makeTerms('custom', { ...value, revisionRounds: Math.max(0, Number(e.target.value) || 0) }))} />
                <button
                  type="button"
                  aria-pressed={isUnlimited(value)}
                  onClick={() => onChange(makeTerms('custom', { ...value, revisionRounds: isUnlimited(value) ? 3 : UNLIMITED_ROUNDS }))}
                  className={cn('inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition', isUnlimited(value) ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-300')}
                >
                  <InfinityIcon className="size-4" /> Limitsiz
                </button>
              </div>
            )}
          </Field>
          <Field label="Müddət (gün)" help={`Təhvildən sonra ${r.customMinWindowDays}–${r.customMaxWindowDays} gün`}>
            {(id) => <Input id={id} type="number" min={r.customMinWindowDays} max={r.customMaxWindowDays} value={value.windowDays} onChange={(e) => onChange(makeTerms('custom', { ...value, windowDays: Number(e.target.value) }))} />}
          </Field>
          <Field label="Əlavə şərt (istəyə bağlı)" help={`Maks. ${r.extraMaxLength} simvol. Məs: "Düzəlişlər yalnız seçilmiş konsept üzərində aparılır."`} className="sm:col-span-2">
            {(id) => <Textarea id={id} rows={2} maxLength={r.extraMaxLength} value={value.extra ?? ''} onChange={(e) => onChange({ ...value, extra: e.target.value })} />}
          </Field>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted">
        <strong className="text-ink-soft">Düzəliş nədir?</strong> {r.definition}
      </p>
    </div>
  )
}

/** Şərtlərin qısa göstərilməsi */
export function TermsCard({ terms, title = 'Razılaşma şərti', note, className }: { terms: AgreementTerms; title?: string; note?: string; className?: string }) {
  const icon = terms.mode === 'none' ? <InfinityIcon className="size-5" /> : terms.mode === 'custom' ? <SlidersHorizontal className="size-5" /> : <FileSignature className="size-5" />
  return (
    <div className={cn('rounded-xl border border-line bg-white p-4', className)}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">{icon}</span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
          <p className="mt-0.5 font-semibold text-ink">{TERMS_MODE_LABEL[terms.mode]}</p>
          <p className="text-sm text-ink-soft">{termsSummary(terms)}</p>
          {terms.extra && <p className="mt-1 text-sm italic text-ink-soft">“{terms.extra}”</p>}
          {note && <p className="mt-1.5 text-xs text-muted">{note}</p>}
        </div>
      </div>
    </div>
  )
}

export function RevisionScopeNote() {
  return (
    <Notice tone="info" title="Düzəliş ≠ yeni tələb">
      Razılaşdırılmış həcm daxilində rəng, mətn və düzülüş dəyişiklikləri düzəlişdir. İlkin tapşırıqda olmayan yeni bölmə, yeni məhsul və ya istiqamət dəyişikliyi yeni sifariş sayılır. Düzəliş sayını tərəflər özləri razılaşdırır — istəsələr limitsiz.
    </Notice>
  )
}
