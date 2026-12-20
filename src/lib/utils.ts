import { getLang } from '@/i18n/lang'
import type { DeliveryType } from '@/types'

export function cn(...parts: unknown[]): string {
  return parts.filter((p): p is string => typeof p === 'string' && p.length > 0).join(' ')
}

let idCounter = 0
export function uid(prefix = 'id'): string {
  idCounter = (idCounter + 1) % 1_000_000
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}${idCounter.toString(36)}`
}

export function slugify(s: string): string {
  const map: Record<string, string> = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ğ: 'g', ş: 's', ç: 'c', İ: 'i', Ə: 'e' }
  return s
    .toLowerCase()
    .replace(/[əıöüğşçİƏ]/g, (ch) => map[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/** Azərbaycan dili üçün sadə normallaşdırma (axtarış) */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('az')
    .replace(/i̇/g, 'i')
    .replace(/ə/g, 'e')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
}

export function formatMoney(v: number, opts: { decimals?: boolean } = {}): string {
  const rounded = opts.decimals ? Math.round(v * 100) / 100 : Math.round(v)
  const str = opts.decimals && !Number.isInteger(rounded) ? rounded.toFixed(2) : String(rounded)
  return `${str.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} AZN`
}


const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']
const MONTHS_LONG = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']

export function formatDate(iso?: string, long = false): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const en = getLang() === 'en'
  const m = long ? (en ? MONTHS_LONG_EN : MONTHS_LONG)[d.getMonth()] : (en ? MONTHS_EN : MONTHS)[d.getMonth()]
  return `${d.getDate()} ${m} ${d.getFullYear()}`
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${formatDate(iso)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function formatTime(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function timeAgo(iso?: string): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60000)
  const en = getLang() === 'en'
  if (min < 1) return en ? 'just now' : 'indicə'
  if (min < 60) return en ? `${min} min ago` : `${min} dəq əvvəl`
  const h = Math.round(min / 60)
  if (h < 24) return en ? `${h} h ago` : `${h} saat əvvəl`
  const d = Math.round(h / 24)
  if (d < 30) return en ? `${d} ${d === 1 ? 'day' : 'days'} ago` : `${d} gün əvvəl`
  const mo = Math.round(d / 30)
  if (mo < 12) return en ? `${mo} ${mo === 1 ? 'month' : 'months'} ago` : `${mo} ay əvvəl`
  const y = Math.round(mo / 12)
  return en ? `${y} ${y === 1 ? 'year' : 'years'} ago` : `${y} il əvvəl`
}

export function daysFromNow(days: number, base = new Date()): string {
  return new Date(base.getTime() + days * 86400000).toISOString()
}

export function daysAgo(days: number, base = new Date()): string {
  return new Date(base.getTime() - days * 86400000).toISOString()
}

export function daysBetween(a: string | Date, b: string | Date): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)
}

export function pct(v: number): string {
  return `${Math.round(v * 100)}%`
}

export function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v))
}

export function initials(first?: string, last?: string): string {
  return `${(first ?? '').charAt(0)}${(last ?? '').charAt(0)}`.toLocaleUpperCase('az') || '?'
}

export function fullName(u?: { firstName: string; lastName: string } | null): string {
  return u ? `${u.firstName} ${u.lastName}`.trim() : 'Naməlum istifadəçi'
}

/** Sabit (deterministik) hash — rəng və seed seçimi üçün */
export function hashStr(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function seeded(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}

export const DELIVERY_LABELS: Record<DeliveryType, string> = {
  online: 'Onlayn / məsafədən',
  pickup: 'Yerində götürmə',
  inperson: 'Əyani xidmət',
  localdelivery: 'Satıcının çatdırması',
}

export const DELIVERY_SHORT: Record<DeliveryType, string> = {
  online: 'Onlayn',
  pickup: 'Götürmə',
  inperson: 'Əyani',
  localdelivery: 'Çatdırma',
}

export function isLocalType(t: DeliveryType): boolean {
  return t !== 'online'
}

export function plural(n: number, word: string): string {
  // Azərbaycan dilində say ilə isim tək halda işlənir: "3 gün", "5 sifariş"
  return `${n} ${word}`
}

export function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

export function demoRef(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString(36).slice(-4).toUpperCase()}`
}
