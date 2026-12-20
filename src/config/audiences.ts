import type { AudienceId, Service, ServicePackage } from '@/types'

/** Kimlər üçün — freelancer eyni xidməti fərqli müştəri qruplarına fərqli qiymətlə təklif edə bilər */
export const AUDIENCES: Array<{ id: AudienceId; label: string; short: string; hint: string }> = [
  { id: 'student', label: 'Tələbələr / universitet', short: 'Tələbələr', hint: 'Kurs işi, təqdimat, tapşırıq' },
  { id: 'individual', label: 'Fərdi şəxslər', short: 'Fərdi şəxslər', hint: 'Şəxsi ehtiyaclar' },
  { id: 'smallbiz', label: 'Kiçik biznes', short: 'Kiçik biznes', hint: 'Kafe, mağaza, salon' },
  { id: 'company', label: 'Şirkətlər', short: 'Şirkətlər', hint: 'Korporativ müştərilər' },
  { id: 'public', label: 'Dövlət qurumları / QHT', short: 'Qurumlar', hint: 'Layihə və tədbirlər' },
]

export const audienceLabel = (id: AudienceId) => AUDIENCES.find((a) => a.id === id)?.label ?? id
export const audienceShort = (id: AudienceId) => AUDIENCES.find((a) => a.id === id)?.short ?? id

/** Auditoriya qiymətinin əsas paketə nisbəti (auditoriya yoxdursa 1) */
export function audienceRatio(service: Pick<Service, 'packages' | 'audiences'>, aud?: AudienceId | null): number {
  if (!aud || !service.audiences?.length) return 1
  const a = service.audiences.find((x) => x.id === aud)
  const base = service.packages[0]?.price || 0
  if (!a || !(a.price > 0) || !(base > 0)) return 1
  return a.price / base
}

/** Paketin seçilmiş auditoriya üçün qiyməti (tam AZN) */
export function packagePriceFor(service: Pick<Service, 'packages' | 'audiences'>, pkg: Pick<ServicePackage, 'price'>, aud?: AudienceId | null): number {
  return Math.max(1, Math.round(pkg.price * audienceRatio(service, aud)))
}

export function isAudienceId(v: string | null | undefined): v is AudienceId {
  return Boolean(v && AUDIENCES.some((a) => a.id === v))
}
