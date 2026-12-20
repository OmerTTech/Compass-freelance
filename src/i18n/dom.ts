/**
 * İngilis dili rejimi: interfeys mətnlərini DOM-da tərcümə edir.
 * React komponentlərinə toxunmur — mətn qovşaqlarını və bəzi atributları (placeholder, title, aria-label, alt)
 * lüğətə görə dəyişir. React mətni yeniləyəndə MutationObserver onu yenidən tərcümə edir.
 */
import { SEED_EN } from '@/data/seedMore'
import { EN, EN_TEMPLATES } from './en'

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'] as const
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT'])

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

const exact = new Map<string, string>()
for (const [k, v] of Object.entries(EN)) exact.set(norm(k), v)
// Demo məlumatının (seedMore) öz tərcümələri — demo yaradılanda doldurulur, ona görə tələb olunanda yoxlanılır
const ex = (k: string): string | undefined => exact.get(k) ?? SEED_EN.get(k)

const templates = EN_TEMPLATES.map(([parts, out]) => {
  // Boşluqları sıxışdır, amma hissələr arasındakı boşluqları saxla (yalnız ən baş və ən sondakı kəsilir)
  const ps = parts.map((p) => p.replace(/\s+/g, ' '))
  ps[0] = ps[0].trimStart()
  ps[ps.length - 1] = ps[ps.length - 1].trimEnd()
  const lit = parts.join('')
  return {
    re: new RegExp(`^${ps.map(esc).join('([\\s\\S]*?)')}$`),
    out,
    literal: lit.replace(/[\s\d]/g, '').length,
    // Siyahı elementlərini bir-birinə qarışdırmasın: qrup şablonun öz ayırıcısını və ya "; " daşıya bilməz
    // (uzun, spesifik şablonlara aid deyil — onların qrupu bütöv siyahı ola bilər)
    block:
      lit.replace(/[\s\d]/g, '').length >= 20 ? [] : ['; ', ' · ', ' — '].filter((sep) => sep === '; ' || lit.includes(sep)),
  }
}).sort((a, b) => b.literal - a.literal)

const cache = new Map<string, string | null>()
// Ayırıcılar prioritet sırası ilə: əvvəl ən "güclü" ayırıcıya görə bölünür, hissələr rekursiv tərcümə olunur
const SEPARATORS = ['; ', ' · ', ' — ', ' – ', ' → ', ' / ', ': ', ', ']
const LETTER = 'A-Za-zƏəİıĞğÖöÜüŞşÇç'
const EDGE = new RegExp(`^([^${LETTER}]*)([\\s\\S]*?)([^${LETTER}]*)$`)
// Kəsilmiş mətnlər ("…" ilə bitən) üçün prefiks axtarışı
const sortedKeys = [...exact.keys()].sort()

function byPrefix(prefix: string): string | undefined {
  let lo = 0
  let hi = sortedKeys.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (sortedKeys[mid] < prefix) lo = mid + 1
    else hi = mid
  }
  const k = sortedKeys[lo]
  return k !== undefined && k.startsWith(prefix) ? k : undefined
}

function truncated(key: string): string | null {
  const m = /^([\s\S]{12,}?)\s*(…|\.\.\.)$/.exec(key)
  if (!m) return null
  const full = byPrefix(m[1])
  if (!full) return null
  const en = exact.get(full)!
  const ratio = m[1].length / full.length
  let cut = Math.max(12, Math.round(en.length * ratio))
  const sp = en.lastIndexOf(' ', cut)
  if (sp > cut * 0.6) cut = sp
  return en.slice(0, cut).trimEnd() + m[2]
}

function splitBy(key: string, depth: number): string | null {
  for (const sep of SEPARATORS) {
    if (!key.includes(sep)) continue
    const pieces = key.split(sep)
    const out: string[] = []
    let changed = false
    let i = 0
    while (i < pieces.length) {
      let took = false
      // Ən uzun birləşməni seç: "A — B" lüğətdə varsa, onu bütöv tərcümə et
      for (let j = pieces.length; j > i + 1; j--) {
        const hit = ex(pieces.slice(i, j).join(sep))
        if (hit !== undefined) {
          out.push(hit)
          changed = true
          i = j
          took = true
          break
        }
      }
      if (took) continue
      const r = lookup(pieces[i], depth + 1)
      if (r !== null) changed = true
      // Tərcüməsiz qalan hissədə adi (kiçik hərfli) Azərbaycan sözü varsa, yarımçıq qarışıq mətn yaratma
      else if (/(^|\s)[a-zəıöüşçğ]{3,}/.test(pieces[i]) && /[əıöüşçğ]/i.test(pieces[i])) return null
      out.push(r ?? pieces[i])
      i++
    }
    return changed ? out.join(sep) : null
  }
  return null
}

// "1 reviews" → "1 review": şablonda say 1 olanda ingilis tək forması
const PLURALS = /(^|[^\d.,])1 ((?:[\w-]+ )?)(reviews|projects|days|years|hours|services|applications|orders|photos|posts|jobs|credits|samples|tools|months|minutes|courses|groups|vacancies|job posts|words|pages|questions|slides|pieces|profiles|CVs|templates|designs|concepts|languages|lessons|sheets|revisions|files|people)\b/g
function singular(s: string): string {
  return s.replace(PLURALS, (_, a: string, b: string, c: string) => `${a}1 ${b}${c === 'vacancies' ? 'vacancy' : c === 'people' ? 'person' : c.replace(/s$/, '')}`)
}

function lookup(text: string, depth = 0): string | null {
  const key = norm(text)
  if (!key) return null
  const hit = ex(key)
  if (hit !== undefined) return hit
  if (cache.has(key)) return cache.get(key)!
  let out: string | null = null
  for (const t of templates) {
    const m = t.re.exec(key)
    if (!m) continue
    if (t.block.length && m.slice(1).some((g) => g && t.block.some((b) => g.includes(b)))) continue
    out = t.out.replace(/\{(\d+)\}/g, (_, i) => {
      const raw = m[Number(i) + 1] ?? ''
      const core = raw.trim()
      const r = depth < 3 ? lookup(core, depth + 1) ?? core : core
      return /^\s*/.exec(raw)![0] + r + /\s*$/.exec(raw)![0]
    })
    out = singular(out)
    break
  }
  // Kiçik hərflə başlayan variant (məs. etiketin toLowerCase() forması)
  if (out === null && /^[a-zəıöüşçğ]/.test(key)) {
    const up = ex(key[0].toLocaleUpperCase('az') + key.slice(1))
    if (up !== undefined) out = /^[A-Z][A-Z]/.test(up) ? up : up[0].toLowerCase() + up.slice(1)
  }
  if (out === null) out = truncated(key)
  if (out === null && depth < 6) out = splitBy(key, depth)
  if (out === null) {
    // Baş/sonda durğu işarələri, nöqtələr, mötərizələr
    const m = EDGE.exec(key)
    if (m && m[2] && (m[1] || m[3])) {
      const r = ex(m[2]) ?? (depth < 6 ? lookup(m[2], depth + 1) : null)
      if (r !== null && r !== undefined) out = m[1] + (m[3] && /^[.:!?…]/.test(m[3]) ? r.replace(/[.:!?…]+$/, '') : r) + m[3]
    }
  }
  if (cache.size > 20000) cache.clear()
  cache.set(key, out)
  return out
}

export function translateText(text: string): string {
  return lookup(text) ?? text
}

const doneText = new WeakMap<Node, string>()
const doneAttr = new WeakMap<Element, Record<string, string>>()

function skip(el: Element | null): boolean {
  for (let e = el; e; e = e.parentElement) {
    if (SKIP_TAGS.has(e.tagName)) return true
    if (e.getAttribute('translate') === 'no' || e.classList.contains('notranslate') || (e as HTMLElement).isContentEditable) return true
  }
  return false
}

function textNode(n: Text) {
  const v = n.nodeValue ?? ''
  if (doneText.get(n) === v) return
  if (!/[A-Za-zƏəİıĞğÖöÜüŞşÇç]/.test(v)) return
  if (skip(n.parentElement)) return
  const r = lookup(v)
  if (r === null) return
  const lead = /^\s*/.exec(v)![0]
  const trail = /\s*$/.exec(v)![0]
  const next = lead + r + trail
  doneText.set(n, next)
  if (next !== v) n.nodeValue = next
}

/** Atributlar üçün: translate="no" zonalarına toxunma, amma textarea/kod öz placeholder-i tərcümə olunsun */
function skipAttrs(el: Element): boolean {
  for (let e: Element | null = el; e; e = e.parentElement) {
    if (e !== el && SKIP_TAGS.has(e.tagName)) return true
    if (e.getAttribute('translate') === 'no' || e.classList.contains('notranslate')) return true
  }
  return false
}

function attrs(el: Element) {
  if (skipAttrs(el)) return
  const rec = doneAttr.get(el) ?? {}
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (!v || rec[a] === v) continue
    const r = lookup(v)
    if (r !== null && r !== v) {
      rec[a] = r
      el.setAttribute(a, r)
    } else rec[a] = v
  }
  doneAttr.set(el, rec)
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return textNode(root as Text)
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return
  if (root.nodeType === Node.ELEMENT_NODE) {
    attrs(root as Element)
    if (skip(root as Element)) return
  }
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  let n = tw.nextNode()
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) textNode(n as Text)
    else attrs(n as Element)
    n = tw.nextNode()
  }
}

function title() {
  const t = document.title
  const r = lookup(t)
  if (r !== null && r !== t) document.title = r
}

let started = false
export function startDomTranslation() {
  if (started || typeof document === 'undefined') return
  started = true
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') textNode(m.target as Text)
      else if (m.type === 'attributes') attrs(m.target as Element)
      else m.addedNodes.forEach(walk)
    }
  })
  const start = () => {
    walk(document.body)
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] })
    title()
    new MutationObserver(title).observe(document.head, { subtree: true, childList: true, characterData: true })
  }
  if (document.body) start()
  else document.addEventListener('DOMContentLoaded', start)
}
