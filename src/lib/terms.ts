import { RULES } from '@/config/app'
import type { AgreementTerms, Service, ServicePackage, TermsMode } from '@/types'

/** "Limitsiz düzəliş" üçün sentinel dəyər */
export const UNLIMITED_ROUNDS = 999
export const isUnlimited = (t: AgreementTerms) => t.revisionRounds >= UNLIMITED_ROUNDS

export const STANDARD_TERMS: AgreementTerms = {
  mode: 'standard',
  revisionRounds: RULES.revision.standardRounds,
  windowDays: RULES.revision.standardWindowDays,
}

export const NO_TERMS: AgreementTerms = { mode: 'none', revisionRounds: 0, windowDays: 0 }

export const TERMS_MODE_LABEL: Record<TermsMode, string> = {
  standard: 'Standart şərt',
  none: 'Şərtsiz',
  custom: 'Qarşılıqlı fərdi şərt',
}

export function makeTerms(mode: TermsMode, custom?: Partial<AgreementTerms>): AgreementTerms {
  if (mode === 'standard') return { ...STANDARD_TERMS }
  if (mode === 'none') return { ...NO_TERMS, extra: custom?.extra?.trim() || undefined }
  const r = RULES.revision
  return {
    mode: 'custom',
    revisionRounds: Math.max(0, Math.min(r.customMaxRounds, Math.round(custom?.revisionRounds ?? 1))),
    windowDays: Math.max(r.customMinWindowDays, Math.min(r.customMaxWindowDays, Math.round(custom?.windowDays ?? 7))),
    extra: custom?.extra?.trim().slice(0, r.extraMaxLength) || undefined,
  }
}

/** Qısa izah: "7 gün ərzində 2 düzəliş" */
export function termsSummary(t: AgreementTerms): string {
  if (t.mode === 'none' || t.revisionRounds === 0) return 'Düzəliş öhdəliyi yoxdur'
  if (isUnlimited(t)) return `Təhvildən sonra ${t.windowDays} gün ərzində limitsiz düzəliş`
  return `Təhvildən sonra ${t.windowDays} gün ərzində ${t.revisionRounds} düzəliş`
}

/** Paket üçün qüvvədə olan şərt: paketin öz şərti, yoxdursa xidmətin ümumi şərti */
export function packageTerms(service: Pick<Service, 'terms'>, pkg?: Pick<ServicePackage, 'terms'>): AgreementTerms {
  return pkg?.terms ?? service.terms
}

/** Qısa etiket: "2 düzəliş · 7 gün", "Limitsiz düzəliş", "Düzəliş yoxdur" */
export function roundsLabel(t: AgreementTerms): string {
  if (t.mode === 'none' || t.revisionRounds === 0) return 'Düzəliş yoxdur'
  if (isUnlimited(t)) return `Limitsiz düzəliş · ${t.windowDays} gün`
  return `${t.revisionRounds} düzəliş · ${t.windowDays} gün`
}

export function termsTitle(t: AgreementTerms): string {
  return `${TERMS_MODE_LABEL[t.mode]} · ${termsSummary(t)}`
}

export function sameTerms(a: AgreementTerms, b: AgreementTerms): boolean {
  return (
    a.mode === b.mode &&
    a.revisionRounds === b.revisionRounds &&
    a.windowDays === b.windowDays &&
    (a.extra ?? '').trim() === (b.extra ?? '').trim()
  )
}

/** Freelancerin təsdiq mətni (xidmət/müraciət dərc edilərkən) */
export function freelancerConsentText(t: AgreementTerms): string {
  if (t.mode === 'none' || t.revisionRounds === 0)
    return 'Bu işdə düzəliş mərhələsi daxil olmadığını, işin razılaşdırılmış həcmdə təhvil veriləcəyini təsdiqləyirəm.'
  return `Bu sifariş üçün razılaşdırılmış iş həcminə uyğun olaraq təhvil tarixindən sonra ${t.windowDays} gün ərzində ${isUnlimited(t) ? 'limitsiz sayda' : t.revisionRounds} düzəliş mərhələsi təqdim etməyi qəbul edirəm.`
}

export const CLIENT_CONSENT_TEXT =
  'Sifarişin əhatə dairəsini, təhvil müddətini və razılaşma (düzəliş) şərtlərini oxudum və qəbul edirəm.'
