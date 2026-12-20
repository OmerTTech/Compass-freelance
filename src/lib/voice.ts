/**
 * Səslə daxil etmə (Web Speech API). Dəstəklənməyən və ya mikrofonu bağlı olan mühitlərdə
 * səliqəli xəta mesajı qaytarır — istifadəçi həmişə mətnlə davam edə bilər.
 */
import { getLang } from '@/i18n/lang'

interface RecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function ctor(): (new () => RecognitionLike) | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function voiceSupported(): boolean {
  return Boolean(ctor())
}

/** Diktəni başladır; dayandırmaq üçün funksiya qaytarır */
export function startDictation(handlers: { onText: (text: string) => void; onError: (message: string) => void; onEnd: () => void }, lang = getLang() === 'en' ? 'en-US' : 'az-AZ'): () => void {
  const C = ctor()
  if (!C) {
    handlers.onError('Bu brauzer səslə yazmanı dəstəkləmir. Mətni yaza bilərsiniz.')
    handlers.onEnd()
    return () => {}
  }
  const r = new C()
  r.lang = lang
  r.interimResults = true
  r.continuous = false
  r.onresult = (e) => {
    let text = ''
    for (let i = 0; i < e.results.length; i++) text += e.results[i][0]?.transcript ?? ''
    handlers.onText(text)
  }
  r.onerror = (e) => {
    handlers.onError(
      e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Mikrofona icazə verilmədi (bu görünüşdə bağlı ola bilər). Mətni yaza bilərsiniz.'
        : 'Səsi tanımaq mümkün olmadı. Yenidən cəhd edin və ya mətni yazın.',
    )
  }
  r.onend = () => handlers.onEnd()
  try {
    r.start()
  } catch {
    handlers.onError('Mikrofonu işə salmaq mümkün olmadı.')
    handlers.onEnd()
  }
  return () => {
    try {
      r.stop()
    } catch {
      /* ignore */
    }
  }
}
