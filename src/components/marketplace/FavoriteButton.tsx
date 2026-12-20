import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { toast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'
import { toggleFavorite } from '@/store/actions'
import { useAuth, useDB } from '@/store/hooks'

export function FavoriteButton({ kind, targetId, className, tone = 'light' }: { kind: 'service' | 'freelancer'; targetId: string; className?: string; tone?: 'light' | 'plain' }) {
  const { user } = useAuth()
  const db = useDB()
  const nav = useNavigate()
  const active = Boolean(user && db.favorites.some((f) => f.userId === user.id && f.kind === kind && f.targetId === targetId))
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}
      title={active ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!user) {
          toast.info('Seçilmişlərə əlavə etmək üçün daxil olun')
          nav('/login')
          return
        }
        const added = toggleFavorite(user.id, kind, targetId)
        toast.success(added ? 'Seçilmişlərə əlavə edildi' : 'Seçilmişlərdən çıxarıldı')
      }}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-full transition',
        tone === 'light' ? 'bg-white/90 shadow-sm backdrop-blur hover:bg-white' : 'border border-line bg-white hover:border-brand-300',
        className,
      )}
    >
      <Heart className={cn('size-[18px]', active ? 'fill-danger text-danger' : 'text-ink-soft')} />
    </button>
  )
}
