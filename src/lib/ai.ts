/**
 * AI qatı. Canlı demo (claude.ai artifact) daxilində sayt real AI modelinə (Claude) müraciət edə bilir.
 * Lokal versiyada və ya AI əlçatan olmadıqda funksiyalar null qaytarır və çağıran tərəf
 * qaydalara əsaslanan rejimə keçir. İnterfeys bunu həmişə açıq göstərir — AI olmadan "AI" yazılmır.
 */

interface Sampler {
  (input: string, opts?: Record<string, unknown>): Promise<{ text: string; truncated?: boolean }>
  json: (input: string, opts?: Record<string, unknown>) => Promise<unknown>
}

type ClaudeHost = { use: (name: string) => Promise<unknown> }

function host(): ClaudeHost | undefined {
  if (typeof window === 'undefined') return undefined
  const c = (window as unknown as { claude?: ClaudeHost }).claude
  return c && typeof c.use === 'function' ? c : undefined
}

/** Sayt AI dəstəkləyən mühitdə açılıbmı (cavab gələcəyinə zəmanət deyil) */
export function aiHostPresent(): boolean {
  return Boolean(host())
}

let samplerPromise: Promise<Sampler | null> | null = null

function getSampler(timeoutMs = 7000): Promise<Sampler | null> {
  const h = host()
  if (!h) return Promise.resolve(null)
  if (!samplerPromise) {
    samplerPromise = Promise.race([
      h.use('sample').then((s) => (s ? (s as Sampler) : null)).catch(() => null),
      new Promise<null>((r) => setTimeout(() => r(null), timeoutMs)),
    ]).then((s) => {
      if (!s) samplerPromise = null // növbəti cəhddə yenidən yoxla
      return s
    })
  }
  return samplerPromise
}

/** AI-dan JSON cavab alır. Uğursuz olduqda null — çağıran qaydalar rejiminə keçməlidir. */
export async function aiJSON<T>(prompt: string, tier: 'quick' | 'default' = 'quick'): Promise<T | null> {
  const s = await getSampler()
  if (!s) return null
  try {
    const value = await Promise.race([
      s.json(prompt, { modelTier: tier }),
      new Promise<null>((r) => setTimeout(() => r(null), 45000)),
    ])
    return (value ?? null) as T | null
  } catch {
    return null
  }
}

/** AI-dan mətn cavab alır (tərcümə, mətnin yaxşılaşdırılması) */
export async function aiText(prompt: string): Promise<string | null> {
  const s = await getSampler()
  if (!s) return null
  try {
    const r = await s(prompt, { modelTier: 'quick' })
    return r?.text?.trim() || null
  } catch {
    return null
  }
}
