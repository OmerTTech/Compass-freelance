/**
 * Kurs tövsiyələri: istifadəçinin CV, LinkedIn, portfolio postları, rəyləri və sifarişlərindəki sübutlara görə.
 * Qaydalara əsaslanır (AI modeli çağırılmır): mövcud bacarığın "növbəti addımı" + açıq iş tələbi + boşluqlar.
 */
import { COURSES, type Course } from '@/data/courses'
import { SKILLS } from './skills'
import { talentFacts, termsOf, type EvidenceSource } from './smartmatch'
import type { DB, User } from '@/types'

/** Bacarıq → onu tamamlayan növbəti bacarıqlar */
const NEXT: Record<string, string[]> = {
  excel: ['data-analysis', 'accounting', 'python'],
  'data-entry': ['excel', 'data-analysis'],
  'data-analysis': ['python', 'excel'],
  accounting: ['excel', 'data-analysis'],
  powerpoint: ['canva', 'graphic-design', 'logo'],
  canva: ['smm', 'logo', 'powerpoint', 'figma'],
  'graphic-design': ['logo', 'figma', 'canva'],
  logo: ['figma', 'canva', 'graphic-design'],
  figma: ['web', 'javascript', 'logo'],
  web: ['javascript', 'figma', 'copywriting'],
  javascript: ['web', 'figma', 'python'],
  python: ['data-analysis', 'javascript', 'data-labeling'],
  smm: ['copywriting', 'video-editing', 'photography', 'canva'],
  copywriting: ['smm', 'translation', 'web'],
  'video-editing': ['photography', 'smm'],
  photography: ['video-editing', 'smm', 'handmade'],
  translation: ['english-lessons', 'copywriting', 'transcription'],
  english: ['translation', 'english-lessons', 'customer-support'],
  russian: ['translation', 'russian-lessons', 'customer-support'],
  'english-lessons': ['translation', 'tutoring'],
  'russian-lessons': ['translation', 'tutoring'],
  tutoring: ['english-lessons', 'python'],
  transcription: ['data-labeling', 'translation'],
  'data-labeling': ['transcription', 'python'],
  'customer-support': ['excel', 'translation', 'data-entry'],
  baking: ['home-cooking', 'photography', 'handmade'],
  'home-cooking': ['baking', 'photography'],
  handmade: ['photography', 'smm'],
}

export interface CourseRec {
  course: Course
  /** 0–100 uyğunluq */
  score: number
  /** Profilinizdə olan və bu kursa səbəb olan bacarıq */
  fromSkill?: string
  /** Həmin bacarığın sübut mənbələri */
  sources: EvidenceSource[]
  /** Bu bacarığı istəyən açıq elan və vakansiya sayı */
  demand: number
  kind: 'next' | 'deepen' | 'start' | 'demand'
}

/** İstifadəçinin sübutla təsdiqlənən bacarıqları və mənbələri */
export function provenSkills(db: DB, user: User): Map<string, Set<EvidenceSource>> {
  const f = talentFacts(db, user)
  const out = new Map<string, Set<EvidenceSource>>()
  for (const e of f.evidence)
    for (const t of e.terms) {
      const id = t.startsWith('sk:') ? t.slice(3) : t === 'website' || t === 'wordpress' ? 'web' : t === 'react' || t === 'nextjs' ? 'javascript' : undefined
      if (!id) continue
      if (!out.has(id)) out.set(id, new Set())
      out.get(id)!.add(e.source)
    }
  return out
}

/** Açıq iş elanları və vakansiyalarda bacarığa tələb */
function demandOf(db: DB): Map<string, number> {
  const d = new Map<string, number>()
  const add = (id: string) => d.set(id, (d.get(id) ?? 0) + 1)
  for (const j of db.jobs) {
    if (j.status !== 'open') continue
    for (const t of termsOf(`${j.title}. ${j.description}`)) if (t.startsWith('sk:')) add(t.slice(3))
  }
  for (const v of db.vacancies ?? []) for (const s of v.skills) if (SKILLS.some((k) => k.id === s)) add(s)
  return d
}

export function recommendCourses(db: DB, user: User, limit = 6): CourseRec[] {
  const proven = provenSkills(db, user)
  const demand = demandOf(db)
  const done = user.extras?.academy ?? {}
  const knowsEnglish = user.languages.some((l) => /ingilis|english/i.test(l)) || proven.has('english')
  const isNew = talentFacts(db, user).completed === 0
  const recs: CourseRec[] = []
  for (const c of COURSES) {
    if (done[c.id]?.completedAt) continue
    if (c.lang === 'en' && !knowsEnglish) continue
    const skill = c.skillId
    const dem = skill ? demand.get(skill) ?? 0 : 0
    let raw = 0
    let kind: CourseRec['kind'] = 'demand'
    let fromSkill: string | undefined
    let sources: EvidenceSource[] = []
    if (!skill) {
      if (!isNew) continue
      raw = 0.75
      kind = 'start'
    } else if (proven.has(skill)) {
      // Artıq sübutu olan bacarıq — dərinləşdirmə (əsasən pullu/orta səviyyə kurslar)
      raw = 0.35 + (c.level === 'Orta səviyyə' ? 0.15 : 0) + Math.min(0.2, (proven.get(skill)!.size - 1) * 0.05)
      kind = 'deepen'
      fromSkill = skill
      sources = [...proven.get(skill)!]
    } else {
      const parent = [...proven.keys()].find((s) => NEXT[s]?.includes(skill))
      if (parent) {
        raw = 0.6
        kind = 'next'
        fromSkill = parent
        sources = [...proven.get(parent)!]
      } else if (dem >= 3) raw = 0.2
      else continue
    }
    raw += Math.min(0.3, dem * 0.04)
    if (c.lang === 'en' && !user.languages.length) raw -= 0.05
    const score = Math.round((62 + 37 * Math.min(1, raw)) * 10) / 10
    recs.push({ course: c, score, fromSkill, sources, demand: dem, kind })
  }
  return recs.sort((a, b) => b.score - a.score).slice(0, limit)
}
