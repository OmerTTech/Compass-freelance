/**
 * Demo sessiya: "Məni yadda saxla" seçilərsə localStorage, əks halda sessionStorage (yalnız bu tab).
 * Bu, real autentifikasiya deyil — gələcəkdə Supabase Auth və ya digər provayderlə əvəz olunacaq.
 */
import { STORAGE_KEYS } from '@/config/app'
import { readJSON, removeKey, writeJSON } from '@/lib/storage'
import type { LocationPrefs, Session } from '@/types'

function loadSession(): Session | null {
  return readJSON<Session | null>(STORAGE_KEYS.session, null, 'session') ?? readJSON<Session | null>(STORAGE_KEYS.session, null, 'local')
}

let session: Session | null = loadSession()
const listeners = new Set<() => void>()

export function getSession() {
  return session
}

export function subscribeSession(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setSession(next: Session | null) {
  session = next
  removeKey(STORAGE_KEYS.session, 'session')
  removeKey(STORAGE_KEYS.session, 'local')
  if (next) writeJSON(STORAGE_KEYS.session, next, next.remember ? 'local' : 'session')
  for (const l of listeners) l()
}

/* ---------------- Məkan seçimləri (qonaqlar üçün də) ---------------- */

let location: LocationPrefs = readJSON<LocationPrefs>(STORAGE_KEYS.location, { consent: false })
const locListeners = new Set<() => void>()

export function getLocationPrefs() {
  return location
}

export function subscribeLocation(fn: () => void) {
  locListeners.add(fn)
  return () => locListeners.delete(fn)
}

export function setLocationPrefs(next: LocationPrefs) {
  location = next
  writeJSON(STORAGE_KEYS.location, next)
  for (const l of locListeners) l()
}
