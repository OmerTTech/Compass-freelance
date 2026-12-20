import { useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { toast } from '@/components/ui/Toast'
import { startDictation, voiceSupported } from '@/lib/voice'
import { cn } from '@/lib/utils'

/** Səslə yazma düyməsi — regionlarda və yazmağı çətin olanlar üçün əlçatanlıq */
export function VoiceButton({ onText, className }: { onText: (t: string) => void; className?: string }) {
  const [on, setOn] = useState(false)
  const stop = useRef<() => void>(() => {})
  if (!voiceSupported()) return null
  const toggle = () => {
    if (on) {
      stop.current()
      return
    }
    setOn(true)
    stop.current = startDictation({
      onText,
      onError: (m) => toast.info(m),
      onEnd: () => setOn(false),
    })
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Səsli yazmanı dayandır' : 'Səslə de'}
      title={on ? 'Dayandır' : 'Səslə de (Azərbaycan dili)'}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-xl border transition',
        on ? 'animate-pulse border-danger/40 bg-danger-soft text-danger' : 'border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700',
        className,
      )}
    >
      {on ? <Square className="size-4" aria-hidden /> : <Mic className="size-5" aria-hidden />}
    </button>
  )
}
