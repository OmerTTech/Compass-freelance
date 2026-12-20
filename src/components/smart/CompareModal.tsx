import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { LinkedInMark } from '@/components/smart/SmartBits'
import { Button } from '@/components/ui/Button'
import { Avatar, Badge } from '@/components/ui/Display'
import { Modal } from '@/components/ui/Overlay'
import { PART_LABEL, compareNarrative, termById, type ScoreParts, type TalentMatch } from '@/lib/smartmatch'
import { cn, fullName } from '@/lib/utils'

const ROWS: Array<keyof ScoreParts> = ['coverage', 'domain', 'depth', 'stack', 'quality', 'seniority', 'trust']

export function CompareModal({ open, onClose, list, onOpenProfile }: { open: boolean; onClose: () => void; list: TalentMatch[]; onOpenProfile: (id: string) => void }) {
  if (!open) return null
  const best = (get: (m: TalentMatch) => number) => {
    const max = Math.max(...list.map(get))
    return (m: TalentMatch) => list.length > 1 && get(m) === max && max > 0
  }
  const narrative = compareNarrative(list)
  const top = [...list].sort((a, b) => b.score - a.score)[0]
  const cell = 'px-3 py-2.5 align-top'
  return (
    <Modal open={open} onClose={onClose} title="Yan-yana müqayisə" description="Hər sətirdə ən güclü namizəd yaşıl göstərilir." size="xl">
      {list.length < 2 ? (
        <p className="text-sm text-muted">Müqayisə üçün ən azı 2 namizəd seçin.</p>
      ) : (
        <>
          {narrative.length > 0 && (
            <ul className="mb-4 grid gap-2 sm:grid-cols-2">
              {narrative.map((n) => (
                <li key={n.userId} className="rounded-xl bg-canvas px-3 py-2 text-sm">
                  <span className="font-semibold">{fullName(list.find((m) => m.user.id === n.userId)?.user)}:</span> {n.text}
                </li>
              ))}
            </ul>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th className={cn(cell, 'w-44 text-left text-xs font-semibold uppercase tracking-wider text-muted')} />
                  {list.map((m) => (
                    <th key={m.user.id} className={cn(cell, 'text-left')}>
                      <div className="flex items-center gap-2">
                        <Avatar user={m.user} size={36} />
                        <div className="min-w-0">
                          <button type="button" onClick={() => onOpenProfile(m.user.id)} className="block truncate font-semibold text-ink hover:text-brand-700">
                            {fullName(m.user)}
                          </button>
                          {m.facts.isNew && <span className="text-xs font-medium text-brand-700">Yeni hesab</span>}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Ümumi bal" list={list} isBest={best((m) => m.score)} render={(m) => <span className="text-lg font-extrabold tabular-nums">{m.score.toFixed(1)}%</span>} />
                {ROWS.map((k) => (
                  <Row key={k} label={PART_LABEL[k]} list={list} isBest={best((m) => m.parts[k])} render={(m) => <span className="tabular-nums">{Math.round(m.parts[k] * 100)}%</span>} />
                ))}
                <Row label="Uyğun layihələr" list={list} isBest={best((m) => m.domainProjects)} render={(m) => m.domainProjects} />
                <Row label="Alət və kitabxanalar" list={list} isBest={best((m) => m.stackTools.length)} render={(m) => <span title={m.stackTools.map((t) => termById(t)?.label).join(', ')}>{m.stackTools.length ? `${m.stackTools.length}: ${m.stackTools.slice(0, 5).map((t) => termById(t)?.label).join(', ')}${m.stackTools.length > 5 ? '…' : ''}` : '—'}</span>} />
                <Row label="Təcrübə" list={list} isBest={best((m) => m.facts.years)} render={(m) => (m.facts.years ? `${m.facts.years} il` : '—')} />
                <Row label="Rəylər" list={list} isBest={best((m) => (m.facts.reviewCount ? m.facts.ratingAvg ?? 0 : 0))} render={(m) => (m.facts.reviewCount ? `${m.facts.ratingAvg?.toFixed(1)}★ · ${m.facts.reviewCount}` : 'Hələ yoxdur')} />
                <Row
                  label="Sübut mənbələri"
                  list={list}
                  isBest={() => false}
                  render={(m) => (
                    <span className="flex flex-wrap gap-1.5">
                      {m.facts.hasCv && <Badge tone="outline">CV</Badge>}
                      {m.facts.hasLinkedIn && (
                        <Badge tone="outline" icon={<LinkedInMark />}>
                          LinkedIn
                        </Badge>
                      )}
                      <Badge tone="outline">{m.facts.portfolioCount} portfolio</Badge>
                    </span>
                  )}
                />
                <Row label="Çatışmayan tələblər" list={list} isBest={() => false} render={(m) => (m.missing.length ? m.missing.map((r) => r.label).join(', ') : <span className="font-medium text-accent-700">Yoxdur</span>)} />
              </tbody>
            </table>
          </div>
          {top && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand-50 to-accent-50 p-4">
              <p className="text-sm">
                <span className="font-semibold">Vaxtınız yoxdursa:</span> {fullName(top.user)} — {top.score.toFixed(1)}%. Detallara baxmaq istəsəniz, digər namizədin güclü tərəfləri yuxarıda göstərilib.
              </p>
              <Button size="sm" onClick={() => onOpenProfile(top.user.id)} iconRight={<ArrowRight className="size-4" />}>
                Tövsiyə olunan profilə keç
              </Button>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}

function Row({ label, list, isBest, render }: { label: string; list: TalentMatch[]; isBest: (m: TalentMatch) => boolean; render: (m: TalentMatch) => ReactNode }) {
  return (
    <tr>
      <th scope="row" className="border-t border-line px-3 py-2.5 text-left align-top text-xs font-semibold text-muted">
        {label}
      </th>
      {list.map((m) => (
        <td key={m.user.id} className={cn('border-t border-line px-3 py-2.5 align-top', isBest(m) && 'bg-accent-50 font-semibold text-accent-900')}>
          {render(m)}
        </td>
      ))}
    </tr>
  )
}

