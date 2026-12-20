import { useMemo, useState } from 'react'
import { MessageSquareQuote } from 'lucide-react'
import { Avatar, DemoBadge, EmptyState, Stars } from '@/components/ui/Display'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Form'
import { formatDate } from '@/lib/utils'
import { useDB } from '@/store/hooks'
import type { Review } from '@/types'

type Sort = 'recent' | 'high' | 'low'

export function ReviewList({ reviews, pageSize = 5, emptyText }: { reviews: Review[]; pageSize?: number; emptyText?: string }) {
  const db = useDB()
  const [sort, setSort] = useState<Sort>('recent')
  const [shown, setShown] = useState(pageSize)
  const sorted = useMemo(() => {
    const arr = [...reviews]
    if (sort === 'high') arr.sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt))
    else if (sort === 'low') arr.sort((a, b) => a.rating - b.rating || b.createdAt.localeCompare(a.createdAt))
    else arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return arr
  }, [reviews, sort])

  if (!reviews.length) {
    return <EmptyState icon={<MessageSquareQuote className="size-6" />} title="Yeni freelancer — hələ rəy yoxdur." description={emptyText ?? 'Rəylər yalnız tamamlanmış sifarişlərdən sonra müştərilər tərəfindən yazılır.'} />
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{reviews.length} rəy · yalnız tamamlanmış sifarişlərdən</p>
        <div className="w-44">
          <label htmlFor="review-sort" className="sr-only">
            Rəyləri sırala
          </label>
          <Select id="review-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 py-1 text-sm">
            <option value="recent">Ən yeni</option>
            <option value="high">Ən yüksək reytinq</option>
            <option value="low">Ən aşağı reytinq</option>
          </Select>
        </div>
      </div>
      <ul className="space-y-3">
        {sorted.slice(0, shown).map((r) => {
          const reviewer = db.users.find((u) => u.id === r.reviewerId)
          const name = reviewer ? `${reviewer.firstName} ${reviewer.lastName.charAt(0)}.` : r.reviewerName ?? 'Müştəri'
          const [first, last] = name.split(' ')
          return (
            <li key={r.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <Avatar user={reviewer ?? { id: r.reviewerId, firstName: first ?? 'M', lastName: last ?? '' }} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-ink">{name}</span>
                    <Stars value={r.rating} size={14} />
                    <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                    {r.isDemo && <DemoBadge label="Demo nümunə" />}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{r.comment}</p>
                  <p className="mt-2 text-xs text-muted">Xidmət: {r.serviceTitle}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {shown < sorted.length && (
        <div className="mt-4 text-center">
          <Button variant="secondary" onClick={() => setShown((s) => s + pageSize)}>
            Daha çox göstər ({sorted.length - shown})
          </Button>
        </div>
      )}
    </div>
  )
}
