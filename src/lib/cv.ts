/**
 * CV idxalı — fayl BRAUZERDƏ emal olunur, heç bir xarici serverə/API-yə göndərilmir.
 * PDF: pdf.js (pulsuz), DOCX: mammoth (pulsuz). Skan edilmiş (şəkil) PDF üçün OCR MVP-də yoxdur —
 * bu halda mətni əl ilə yapışdırmaq variantı təklif olunur.
 * Çıxarılan məlumat heç vaxt avtomatik dərc edilmir: istifadəçi yoxlayır, düzəldir və seçir.
 */
import { LANGUAGES } from '@/config/locations'
import { uid } from './utils'

export interface ParsedCv {
  fullName?: string
  headline?: string
  email?: string
  phone?: string
  linkedin?: string
  github?: string
  website?: string
  skills: string[]
  languages: string[]
  certificates: string[]
  experience: Array<{ id: string; title: string; company: string; period: string; description?: string }>
  education: Array<{ id: string; school: string; degree: string; period: string }>
  summary?: string
}

export async function extractText(file: File): Promise<{ text: string; source: 'pdf' | 'docx' | 'manual'; nameHint?: string }> {
  const name = file.name.toLowerCase()
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    const pdfjs = await import('pdfjs-dist')
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
    const pages: string[] = []
    // 1-ci səhifədə ən böyük şriftli sətir — adətən ad (LinkedIn PDF-də 26pt)
    let biggest = { size: 0, text: '' }
    for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      let line = ''
      let lineSize = 0
      const lines: string[] = []
      const flush = () => {
        if (i === 1 && line.trim() && lineSize > biggest.size) biggest = { size: lineSize, text: line.trim() }
        lines.push(line)
        line = ''
        lineSize = 0
      }
      for (const item of content.items) {
        if (!('str' in item)) continue
        line += item.str
        const size = Math.abs(item.transform?.[3] ?? item.height ?? 0)
        if (item.str.trim() && size > lineSize) lineSize = size
        if (item.hasEOL) flush()
        else if (item.str && !item.str.endsWith(' ')) line += ' '
      }
      if (line.trim()) flush()
      pages.push(lines.join('\n'))
    }
    const nameHint = biggest.text && biggest.text.length < 60 && !/\d|@/.test(biggest.text) ? biggest.text.replace(/\s{2,}/g, ' ') : undefined
    return { text: pages.join('\n').replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' '), source: 'pdf', nameHint }
  }
  if (name.endsWith('.docx') || file.type.includes('wordprocessingml')) {
    const mammoth = (await import('mammoth/mammoth.browser.js')).default
    const res = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
    return { text: res.value, source: 'docx' }
  }
  if (file.type.startsWith('text/') || name.endsWith('.txt')) return { text: await file.text(), source: 'manual' }
  throw new Error('Yalnız PDF və DOCX faylları dəstəklənir.')
}

type SectionKey = 'experience' | 'education' | 'skills' | 'languages' | 'certificates' | 'summary' | 'projects' | 'contact'

const sec = (alts: string[]) => new RegExp(`^(${alts.join('|')})(?!\\p{L})`, 'iu')

/** Bölmə başlıqları (AZ / EN / RU / TR). Sətir əvvəlcə Azərbaycan lokalı ilə kiçik hərfə çevrilir (İ → i). */
const SECTIONS: Array<[SectionKey, RegExp]> = [
  ['experience', sec(['iş təcrübəsi', 'təcrübə', 'work experience', 'professional experience', 'experience', 'employment', 'опыт работы', 'опыт', 'iş deneyimi', 'deneyim'])],
  ['education', sec(['təhsil', 'education', 'образование', 'eğitim'])],
  ['skills', sec(['peşəkar bacarıqlar', 'bacarıqlar', 'top skills', 'key skills', 'technical skills', 'skills', 'основные навыки', 'навыки', 'en önemli yetenekler', 'yetenekler', 'beceriler'])],
  ['languages', sec(['dil bilikləri', 'dillər', 'languages', 'языки', 'diller'])],
  ['certificates', sec(['sertifikatlar', 'certifications', 'certificates', 'licenses & certifications', 'honors-awards', 'honors & awards', 'сертификаты', 'sertifikalar', 'kurslar'])],
  ['summary', sec(['haqqımda', 'haqqında', 'xülasə', 'profil', 'summary', 'about me', 'about', 'profile', 'общие сведения', 'о себе', 'hakkımda', 'hakkında', 'özet'])],
  ['projects', sec(['layihələr', 'projects', 'проекты', 'projeler'])],
  ['contact', sec(['contact', 'əlaqə', 'контактная информация', 'контакты', 'iletişim', 'iletişim bilgileri'])],
]

function sectionOf(line: string): { key: SectionKey; rest: string } | null {
  const clean = line.replace(/[:：]\s*$/, '')
  if (clean.length >= 40) return null
  // "About" kimi qısa başlıqlar yalnız tək sətir olanda bölmə sayılır
  if (/^(about|profil|profile|contact)\b/i.test(clean) && clean.split(/\s+/).length > 2) return null
  const low = clean.toLocaleLowerCase('az')
  for (const [key, re] of SECTIONS) {
    const m = low.match(re)
    if (m) return { key, rest: clean.slice(m[0].length).replace(/^[:：\s]+/, '') }
  }
  return null
}

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|yanvar|fevral|mart|aprel|iyun|iyul|avqust|sentyabr|oktyabr|noyabr|dekabr|ocak|şubat|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık|январ[ья]|феврал[ья]|марта?|апрел[ья]|ма[йя]|июн[ья]|июл[ья]|августа?|сентябр[ья]|октябр[ья]|ноябр[ья]|декабр[ья])\.?'
const NOW = '(?:indi|hal-hazırda|hazırda|present|current|now|halen|günümüz|н\\.в\\.|настоящее время)'
/** "Jan 2023 - Present (2 years)", "2021 – 2023", "03.2022 - indi" */
const PERIOD = new RegExp(`(?:${MONTH}\\s+)?((?:\\d{1,2}[./])?\\d{4})\\s*[-–—]\\s*(?:${MONTH}\\s+)?((?:\\d{1,2}[./])?\\d{4}|${NOW})(?:\\s*\\([^)]*\\))?`, 'iu')
const DURATION_ONLY = /^(\d+\s*(years?|yrs?|months?|mos?|il|ay|yıl|года?|лет|месяц(ев|а)?)\s*)+$/i
const fmtPeriod = (m: RegExpMatchArray) => `${m[1]} – ${/\d/.test(m[2]) ? m[2] : 'indi'}`

const LANG_MAP: Record<string, string> = {
  azerbaijani: 'Azərbaycan', azərbaycan: 'Azərbaycan', azerbaycan: 'Azərbaycan', азербайджанский: 'Azərbaycan',
  english: 'İngilis', ingilis: 'İngilis', ingilizce: 'İngilis', английский: 'İngilis',
  russian: 'Rus', rus: 'Rus', rusça: 'Rus', русский: 'Rus',
  turkish: 'Türk', türk: 'Türk', türkçe: 'Türk', турецкий: 'Türk',
  german: 'Alman', alman: 'Alman', немецкий: 'Alman',
  french: 'Fransız', fransız: 'Fransız', французский: 'Fransız',
  arabic: 'Ərəb', ərəb: 'Ərəb', арабский: 'Ərəb',
}

function splitList(lines: string[]): string[] {
  return lines
    .flatMap((l) => l.split(/[,;•·|]|\s-\s/))
    .map((s) => s.replace(/^[\s\-–*•]+/, '').replace(/\(.*?\)/g, '').trim())
    .filter((s) => s.length > 1 && s.length < 40)
}

/** LinkedIn "PDF kimi saxla" faylı və ya LinkedIn profil mətni */
export function looksLikeLinkedIn(raw: string): boolean {
  return /linkedin\.com\/in\//i.test(raw) && /^(top skills|contact|summary|experience|основные навыки|en önemli yetenekler)\s*$/im.test(raw)
}

export function parseCv(raw: string, opts: { linkedin?: boolean; nameHint?: string } = {}): ParsedCv {
  const text = raw.replace(/\r/g, '').replace(/^\s*(page|səhifə|страница|sayfa)\s+\d+\s+(of|из|\/)\s+\d+\s*$/gim, '')
  if (opts.linkedin || looksLikeLinkedIn(text)) {
    try {
      const li = parseLinkedIn(text, opts.nameHint)
      if (li.experience.length || li.skills.length || li.fullName) return li
    } catch {
      /* ümumi parserə qayıt */
    }
  }
  const lines = text.split('\n').map((l) => l.trim())
  const out: ParsedCv = { skills: [], languages: [], certificates: [], experience: [], education: [] }

  out.email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0]
  out.phone = text.match(/(\+994[\s-]?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\b0\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b)/)?.[0]
  const li = text.match(/(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[\w%-]+\/?/i)?.[0]
  out.linkedin = li ? (li.startsWith('http') ? li : `https://${li}`) : undefined
  const gh = text.match(/(https?:\/\/)?github\.com\/[\w-]+/i)?.[0]
  out.github = gh ? (gh.startsWith('http') ? gh : `https://${gh}`) : undefined
  const site = text.match(/https?:\/\/(?!(www\.)?(linkedin|github)\.com)[\w.-]+\.[a-z]{2,}[\w/.-]*/i)?.[0]
  out.website = site

  // Ad və başlıq: ilk mənalı sətirlər
  const meaningful = lines.filter((l) => l && !/@|https?:|www\.|\+?\d{3}/.test(l))
  const nameLine = meaningful.find((l) => /^[\p{L}'’-]+(\s[\p{L}'’-]+){1,2}$/u.test(l) && l.length < 40 && !sectionOf(l))
  out.fullName = opts.nameHint && lines.includes(opts.nameHint.trim()) ? opts.nameHint.trim() : nameLine
  if (out.fullName) {
    const nameLine = out.fullName
    const idx = meaningful.indexOf(nameLine)
    const next = meaningful.slice(idx + 1).find((l) => l.length > 3 && l.length < 90 && !sectionOf(l))
    out.headline = next
  }

  // Bölmələr
  const buckets: Record<string, string[]> = {}
  let current: string | null = null
  for (const l of lines) {
    const hit = l ? sectionOf(l) : null
    if (hit) {
      current = hit.key
      buckets[current] = buckets[current] ?? []
      if (hit.rest) buckets[current].push(hit.rest)
      continue
    }
    if (current && l) buckets[current].push(l)
  }

  out.skills = [...new Set(splitList(buckets.skills ?? []))].slice(0, 15)
  out.languages = [
    ...new Set(
      splitList(buckets.languages ?? [])
        .map((s) => LANG_MAP[s.toLowerCase().split(/\s/)[0]] ?? (LANGUAGES as readonly string[]).find((L) => s.toLowerCase().startsWith(L.toLowerCase())))
        .filter((x): x is string => Boolean(x)),
    ),
  ]
  out.certificates = (buckets.certificates ?? []).map((s) => s.replace(/^[\s\-–*•]+/, '')).filter((s) => s.length > 3).slice(0, 8)
  out.summary = (buckets.summary ?? []).join(' ').slice(0, 600) || undefined

  const entries = (section: string[]) => {
    const res: Array<{ head: string; period: string; body: string[] }> = []
    for (const l of section) {
      const m = l.match(PERIOD)
      if (m) {
        const head = l.replace(m[0], '').replace(/[|,–—·-]\s*$/, '').replace(/^\s*[|,–—·-]\s*/, '').trim()
        const last = res[res.length - 1]
        // Dövr ayrıca sətirdədirsə, dövrü olmayan əvvəlki yazıya aiddir
        if (!head && last && !last.period) last.period = fmtPeriod(m)
        else if (!head && last) {
          // "Vəzifə / Şirkət / Dövr" ardıcıllığı: əvvəlki yazının sonundakı qısa sətirlər yeni yazının başlığıdır
          const tail: string[] = []
          while (last.body.length && tail.length < 2 && /^[^.!?]{2,70}$/.test(last.body[last.body.length - 1])) tail.unshift(last.body.pop()!)
          res.push({ head: tail.join(' — '), period: fmtPeriod(m), body: [] })
        } else res.push({ head, period: fmtPeriod(m), body: [] })
      } else if (DURATION_ONLY.test(l)) {
        continue
      } else if (res.length) {
        const cur = res[res.length - 1]
        if (!cur.head) cur.head = l
        else cur.body.push(l.replace(/^[\s\-–*•]+/, ''))
      } else if (l.length > 3) {
        res.push({ head: l, period: '', body: [] })
      }
    }
    return res.slice(0, 8)
  }

  out.experience = entries(buckets.experience ?? []).map((e) => {
    const [title, company] = e.head.split(/\s+(?:—|–|-|\||at|@|,)\s+/)
    return { id: uid('ex'), title: (title ?? e.head).trim(), company: (company ?? e.body[0] ?? '').trim(), period: e.period, description: e.body.slice(company ? 0 : 1, 3).join(' ') || undefined }
  })
  out.education = entries(buckets.education ?? []).map((e) => {
    const [school, degree] = e.head.split(/\s+(?:—|–|-|\||,)\s+/)
    return { id: uid('ed'), school: (school ?? e.head).trim(), degree: (degree ?? e.body[0] ?? '').trim(), period: e.period }
  })
  return out
}

/** Ümumi sahələr: e-poçt, telefon, linklər */
function contacts(text: string, out: ParsedCv) {
  out.email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0]
  out.phone = text.match(/(\+994[\s-]?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\b0\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b)/)?.[0]
  const li = text.match(/(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[\w%-]+\/?/i)?.[0]
  out.linkedin = li ? (li.startsWith('http') ? li : `https://${li}`) : undefined
  const gh = text.match(/(https?:\/\/)?github\.com\/[\w-]+/i)?.[0]
  out.github = gh ? (gh.startsWith('http') ? gh : `https://${gh}`) : undefined
}

const LOCATION_HINT = /(azerbaijan|azərbaycan|baku|bakı|ganja|gəncə|sumgait|sumqayıt|turkey|türkiye|istanbul|russia|россия|georgia|area|region|,\s*\p{Lu})/iu
const NAME_LINE = /^\p{Lu}[\p{L}'’-]+(\s\p{Lu}[\p{L}'’.-]*){1,3}$/u

/**
 * LinkedIn profil PDF-i: sol sütun (Contact, Top Skills, Languages, Certifications), sonra
 * Ad, Başlıq, Məkan, Summary, Experience (Şirkət → [ümumi müddət] → Vəzifə → Tarix → [Məkan] → təsvir), Education.
 */
function parseLinkedIn(text: string, nameHint?: string): ParsedCv {
  const out: ParsedCv = { skills: [], languages: [], certificates: [], experience: [], education: [] }
  contacts(text, out)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const heads = lines.map((l) => sectionOf(l))

  // Ad / başlıq: ilk əsas bölmədən (Summary / Experience) əvvəlki blok — [Ad, Başlıq (1-2 sətir), Məkan]
  const mainIdx = heads.findIndex((h) => h && (h.key === 'summary' || h.key === 'experience' || h.key === 'education'))
  let locLine: string | undefined
  const hintIdx = nameHint ? lines.findIndex((l) => l === nameHint.trim()) : -1
  if (hintIdx !== -1 && (mainIdx === -1 || hintIdx < mainIdx)) {
    out.fullName = lines[hintIdx]
    const rest = lines.slice(hintIdx + 1, mainIdx === -1 ? hintIdx + 3 : mainIdx).filter((l) => !sectionOf(l))
    if (rest.length > 1 && LOCATION_HINT.test(rest[rest.length - 1])) locLine = rest.pop()
    out.headline = rest.join(' ').slice(0, 120) || undefined
  } else if (mainIdx > 0) {
    let lastSide = -1
    for (let i = mainIdx - 1; i >= 0; i--) if (heads[i]) { lastSide = i; break }
    const block = lines.slice(Math.max(lastSide + 1, mainIdx - 5), mainIdx)
    if (block.length > 1 && LOCATION_HINT.test(block[block.length - 1]) && block[block.length - 1].length < 60) locLine = block.pop()
    if (block.length >= 2) {
      // başlıq 2 sətrə bölünübsə: ad-a bənzəyən sətri yuxarıda axtarırıq
      let n = block.length - 2
      if (!NAME_LINE.test(block[n]) && n > 0 && NAME_LINE.test(block[n - 1])) n -= 1
      out.fullName = NAME_LINE.test(block[n]) ? block[n] : undefined
      out.headline = block.slice(n + 1).join(' ').slice(0, 120) || undefined
    } else if (block.length === 1) {
      if (NAME_LINE.test(block[0])) out.fullName = block[0]
      else out.headline = block[0]
    }
  }

  // Bölmələrə ayır
  const buckets: Record<string, string[]> = {}
  let current: string | null = null
  lines.forEach((l, i) => {
    const h = heads[i]
    if (h) {
      current = h.key
      buckets[current] = buckets[current] ?? []
      if (h.rest) buckets[current].push(h.rest)
      return
    }
    if (current) buckets[current].push(l)
  })
  // Sol sütunun bölmələri adla bitir — ad/başlıq sətirlərini çıxarırıq
  const stripHeader = (arr?: string[]) => (arr ?? []).filter((l) => l !== out.fullName && l !== out.headline && l !== locLine && !(out.headline ?? '').includes(l) && !/^www\.|linkedin\.com|@/.test(l))

  out.skills = [...new Set(stripHeader(buckets.skills).filter((l) => l.length < 50 && !LOCATION_HINT.test(l)))].slice(0, 15)
  out.languages = [
    ...new Set(
      stripHeader(buckets.languages)
        .map((s) => s.replace(/\(.*?\)/g, '').trim())
        .map((s) => LANG_MAP[s.toLowerCase().split(/\s/)[0]] ?? (LANGUAGES as readonly string[]).find((L) => s.toLowerCase().startsWith(L.toLowerCase())))
        .filter((x): x is string => Boolean(x)),
    ),
  ]
  out.certificates = stripHeader(buckets.certificates).filter((s) => s.length > 3 && s.length < 120).slice(0, 8)
  const summaryLines = stripHeader(buckets.summary)
  out.summary = summaryLines.join(' ').replace(/\s+/g, ' ').slice(0, 600) || undefined

  // Təcrübə. PDF: Şirkət → [ümumi müddət] → Vəzifə → Tarix. Veb mətni: Vəzifə → "Şirkət · Tam ştat" → Tarix.
  const exp = buckets.experience ?? []
  const isShort = (l?: string) => Boolean(l && l.length < 70 && !/[.!?]$/.test(l))
  let pending: string[] = []
  let lastCompany = ''
  let cur: ParsedCv['experience'][number] | null = null
  let afterDate = false
  for (const l of exp) {
    const m = l.match(PERIOD)
    const leftover = m ? l.replace(m[0], '').replace(/^\s*[·•|-]\s*.*$/, '').trim() : ''
    if (m && leftover.length < 3) {
      const p = pending.filter((x) => !DURATION_ONLY.test(x))
      const hadDuration = pending.some((x) => DURATION_ONLY.test(x))
      let title = ''
      let company = lastCompany
      const lastLine = p[p.length - 1]
      if (lastLine && / · /.test(lastLine) && p.length >= 2) {
        // veb formatı: "Şirkət · Tam ştat"
        company = lastLine.split(' · ')[0].trim()
        p.pop()
        title = p.pop() ?? ''
      } else {
        title = p.pop() ?? ''
        if (hadDuration && p.length) company = p.pop()!
        else if (p.length && isShort(p[p.length - 1]) && (!cur || isShort(title))) company = p.pop()!
      }
      if (cur && p.length) cur.description = [cur.description, ...p].filter(Boolean).join(' ').slice(0, 300)
      cur = { id: uid('ex'), title, company, period: fmtPeriod(m) }
      out.experience.push(cur)
      lastCompany = company
      pending = []
      afterDate = true
      continue
    }
    if (afterDate && cur && LOCATION_HINT.test(l) && l.length < 60) {
      afterDate = false
      continue
    }
    afterDate = false
    pending.push(l)
  }
  if (cur && pending.length) cur.description = [cur.description, ...pending].filter(Boolean).join(' ').slice(0, 300)
  out.experience = out.experience.slice(0, 8)

  // Təhsil: Məktəb → "Dərəcə, sahə · (2016 - 2020)"
  const edu = buckets.education ?? []
  let school: string | null = null
  for (const l of edu) {
    const m = l.match(PERIOD) ?? l.match(/\((\d{4})\s*[-–]\s*(\d{4})\)/)
    if (m && school) {
      const degree = l.replace(m[0], '').replace(/\(\s*\)/, '').trim().replace(/[,·•]\s*$/, '').trim()
      out.education.push({ id: uid('ed'), school, degree, period: fmtPeriod(m) })
      school = null
    } else if (!m) {
      if (school && !out.education.some((e) => e.school === school)) out.education.push({ id: uid('ed'), school, degree: l, period: '' })
      school = school && out.education.some((e) => e.school === school && e.degree === l) ? null : l
    }
  }
  if (school && !out.education.some((e) => e.school === school)) out.education.push({ id: uid('ed'), school, degree: '', period: '' })
  out.education = out.education.filter((e, i, a) => a.findIndex((x) => x.school === e.school && x.degree === e.degree) === i).slice(0, 6)
  return out
}

/** Sınaq üçün: LinkedIn "PDF kimi saxla" faylının tipik mətn quruluşu (uydurma şəxs) */
export const SAMPLE_LINKEDIN = `Contact
aynur.demo@example.com
www.linkedin.com/in/aynur-demo (LinkedIn)
Top Skills
Canva
Social Media Marketing
Figma
Languages
Azerbaijani (Native or Bilingual)
English (Professional Working)
Russian (Limited Working)
Certifications
Digital Marketing Fundamentals
Aynur Mammadova
Graphic Designer | SMM Specialist
Shaki, Azerbaijan
Summary
I design social media visuals and brand assets for small businesses in the regions.
Experience
Demo Cafe Chain
2 years 1 month
SMM Designer
January 2024 - Present (1 year)
Baku, Azerbaijan
Monthly 40+ posts and stories, campaign visuals.
Design Intern
December 2022 - December 2023 (1 year 1 month)
Logo sketches and presentation templates.
Education
Azerbaijan State Academy of Fine Arts
Bachelor's degree, Graphic Design · (2018 - 2022)
Page 1 of 1`

export const SAMPLE_CV = `Aynur Məmmədova
Qrafik dizayner və SMM mütəxəssisi
aynur.demo@example.com | +994 50 123 45 67 | linkedin.com/in/aynur-demo

Haqqımda
Kiçik bizneslər üçün sosial media dizaynı və brend vizualları hazırlayıram.

İş təcrübəsi
SMM dizayner — Uydurma Kafe Şəbəkəsi (demo) 2023 – indi
Aylıq 40+ post və story dizaynı, kampaniya vizualları.
Dizayn təcrübəçisi — Demo Agentlik 2022 – 2023
Loqo eskizləri və təqdimat şablonları.

Təhsil
Azərbaycan Dövlət Rəssamlıq Akademiyası (demo) — Qrafika, bakalavr 2018 – 2022

Bacarıqlar
Canva, Figma, Adobe Illustrator, Kontent planı, Tipoqrafiya

Dillər
Azərbaycan, İngilis, Rus

Sertifikatlar
Rəqəmsal marketinq əsasları (onlayn kurs, demo)`
