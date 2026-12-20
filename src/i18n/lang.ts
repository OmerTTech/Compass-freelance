/**
 * Dil seçimi: AZ (əsas) və EN.
 * Seçim localStorage-də saxlanılır; link ilə də açmaq olar: ?lang=en (və ya #/...?lang=en).
 * İngilis dili interfeysə DOM səviyyəsində tətbiq olunur (bax: i18n/dom.ts).
 */
export type Lang = 'az' | 'en'
const KEY = 'compass.lang'

function fromUrl(): Lang | null {
  try {
    const search = new URLSearchParams(window.location.search).get('lang')
    const hashQ = window.location.hash.includes('?') ? new URLSearchParams(window.location.hash.split('?')[1]).get('lang') : null
    const v = (search ?? hashQ ?? '').toLowerCase()
    return v === 'en' || v === 'az' ? v : null
  } catch {
    return null
  }
}

let current: Lang = 'az'

export function initLang(): Lang {
  let stored: string | null = null
  try {
    stored = window.localStorage.getItem(KEY)
  } catch {
    stored = null
  }
  const url = fromUrl()
  current = url ?? (stored === 'en' ? 'en' : 'az')
  if (url) {
    try {
      window.localStorage.setItem(KEY, url)
    } catch {
      /* yaddaş əlçatan deyil */
    }
  }
  document.documentElement.lang = current
  return current
}

export function getLang(): Lang {
  return current
}

export function setLang(next: Lang) {
  if (next === current) return
  try {
    window.localStorage.setItem(KEY, next)
  } catch {
    /* yaddaş əlçatan deyil */
  }
  // URL-dəki ?lang= parametri yeni seçimlə ziddiyyət təşkil etməsin
  const url = new URL(window.location.href)
  url.searchParams.delete('lang')
  let hash = url.hash
  if (hash.includes('?')) {
    const [h, q] = hash.split('?')
    const p = new URLSearchParams(q)
    p.delete('lang')
    hash = p.toString() ? `${h}?${p}` : h
  }
  window.location.replace(`${url.origin}${url.pathname}${url.search}${hash}`)
  window.location.reload()
}

/** Yeni yazılan interfeys mətnləri üçün: seçilmiş dildə birbaşa göstərir */
export const tr = (az: string, en: string): string => (current === 'en' ? en : az)
