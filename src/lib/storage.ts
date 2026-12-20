/**
 * Təhlükəsiz localStorage/sessionStorage sarğısı.
 * Bəzi mühitlərdə (gizli rejim, iframe, statik hostinq) storage xəta ata bilər —
 * bu halda yaddaşda (in-memory) saxlanılır ki, tətbiq işləməyə davam etsin.
 */
const memory = new Map<string, string>()

function backend(kind: 'local' | 'session'): Storage | null {
  try {
    const s = kind === 'local' ? window.localStorage : window.sessionStorage
    const probe = '__compass_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

export function readJSON<T>(key: string, fallback: T, kind: 'local' | 'session' = 'local'): T {
  try {
    const raw = backend(kind)?.getItem(key) ?? memory.get(`${kind}:${key}`) ?? null
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown, kind: 'local' | 'session' = 'local'): boolean {
  const raw = JSON.stringify(value)
  try {
    const s = backend(kind)
    if (s) {
      s.setItem(key, raw)
      return true
    }
  } catch {
    // kvota dolub və ya storage əlçatmazdır
  }
  memory.set(`${kind}:${key}`, raw)
  return false
}

export function removeKey(key: string, kind: 'local' | 'session' = 'local') {
  try {
    backend(kind)?.removeItem(key)
  } catch {
    /* ignore */
  }
  memory.delete(`${kind}:${key}`)
}

export function storageAvailable(): boolean {
  return backend('local') !== null
}
