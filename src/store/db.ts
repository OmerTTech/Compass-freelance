/**
 * Mərkəzi demo verilənlər bazası (frontend-first).
 * - Hər dəyişiklik localStorage-a yazılır və səhifə yenilənəndə qalır.
 * - Digər tablarda edilən dəyişikliklər "storage" hadisəsi ilə avtomatik sinxronlaşır
 *   (məs. bir tabda müştəri, digərində freelancer kimi demo etmək mümkündür).
 * - Real backend-ə keçid zamanı yalnız bu fayl və actions.ts dəyişdiriləcək.
 */
import { STORAGE_KEYS } from '@/config/app'
import { createSeed, SEED_VERSION } from '@/data/seed'
import { readJSON, writeJSON } from '@/lib/storage'
import type { DB } from '@/types'

/**
 * Demo məlumatı yenilənəndə (yeni SEED_VERSION) istifadəçilərin özlərinin yaratdığı hesablar və
 * onlara aid məlumat itmir: demo olmayan yazılar yeni seed-ə köçürülür, istinadları qırılanlar atılır.
 */
const CARRY_ORDER: Array<keyof DB> = ['users', 'services', 'jobs', 'portfolio', 'vacancies', 'teams', 'proposals', 'orders', 'applications', 'campaigns', 'favorites', 'invitations', 'conversations', 'messages', 'reviews', 'notifications', 'requests']

function carryOver(saved: Partial<DB>, fresh: DB): DB {
  const known = new Set<string>()
  for (const k of CARRY_ORDER) for (const x of (fresh[k] as Array<{ id: string }> | undefined) ?? []) known.add(x.id)
  for (const k of CARRY_ORDER) {
    const old = saved[k] as Array<Record<string, unknown> & { id: string }> | undefined
    if (!Array.isArray(old)) continue
    const target = fresh[k] as unknown as Array<Record<string, unknown> & { id: string }>
    const ids = new Set(target.map((x) => x.id))
    for (const item of old) {
      if (!item || typeof item.id !== 'string' || ids.has(item.id)) continue
      if ((item as { isDemo?: boolean }).isDemo) continue
      const refs = Object.entries(item).filter(([key, v]) => key !== 'id' && /Id$/.test(key) && typeof v === 'string') as Array<[string, string]>
      if (refs.some(([, v]) => !known.has(v))) continue
      target.push(item)
      ids.add(item.id)
      known.add(item.id)
    }
  }
  return fresh
}

function load(): DB {
  const saved = readJSON<DB | null>(STORAGE_KEYS.db, null) ?? readJSON<DB | null>('compass.db.v3', null)
  if (saved && saved.version === SEED_VERSION && Array.isArray(saved.users)) return saved
  let fresh = createSeed()
  if (saved && Array.isArray(saved.users)) {
    try {
      fresh = carryOver(saved, fresh)
    } catch {
      fresh = createSeed()
    }
  }
  writeJSON(STORAGE_KEYS.db, fresh)
  return fresh
}

let db: DB = load()
const listeners = new Set<() => void>()

export function getDB(): DB {
  return db
}

export function subscribeDB(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function emit() {
  for (const l of listeners) l()
}

/** Dəyişiklik tətbiq edir: dərin surət üzərində işləyir ki, React yeni istinadı görsün */
export function commit(mutator: (draft: DB) => void): DB {
  const draft: DB = structuredClone(db)
  mutator(draft)
  db = draft
  writeJSON(STORAGE_KEYS.db, db)
  emit()
  return db
}

export function replaceDB(next: DB) {
  db = next
  writeJSON(STORAGE_KEYS.db, db)
  emit()
}

export function freshSeed(): DB {
  return createSeed()
}

// Tablar arası sinxronizasiya
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEYS.db || !e.newValue) return
    try {
      const next = JSON.parse(e.newValue) as DB
      if (next.version === SEED_VERSION) {
        db = next
        emit()
      }
    } catch {
      /* ignore */
    }
  })
}
