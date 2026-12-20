import { useRef, useState } from 'react'
import { FileText, ImagePlus, Paperclip, Trash2, Upload } from 'lucide-react'
import { Modal } from '@/components/ui/Overlay'
import { StoredImage } from '@/components/ui/StoredImage'
import { toast } from '@/components/ui/Toast'
import { resolveRef, storeFile, storeImageFile } from '@/lib/idb'
import { cn, uid } from '@/lib/utils'
import type { Attachment } from '@/types'

/** Şəkil yükləmə (IndexedDB-də saxlanılır, serverə göndərilmir) + önizləmə, sıralama, silmə */
export function ImageUploader({ value, onChange, max = 6, label = 'Şəkil əlavə et' }: { value: string[]; onChange: (v: string[]) => void; max?: number; label?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const add = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const next = [...value]
      for (const f of Array.from(files)) {
        if (next.length >= max) {
          toast.info(`Ən çox ${max} şəkil əlavə etmək olar`)
          break
        }
        if (!f.type.startsWith('image/')) {
          toast.error(`${f.name}: yalnız şəkil faylları (JPG, PNG, WEBP)`)
          continue
        }
        if (f.size > 8_000_000) {
          toast.error(`${f.name}: fayl 8 MB-dan böyükdür`)
          continue
        }
        next.push(await storeImageFile(f))
      }
      onChange(next)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((src, i) => (
          <div key={src + i} className="group relative overflow-hidden rounded-xl border border-line bg-canvas">
            <StoredImage src={src} alt={`Şəkil ${i + 1}`} className="aspect-[16/10] w-full object-cover" />
            {i === 0 && <span className="absolute left-2 top-2 rounded-md bg-ink/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">Örtük</span>}
            <div className="absolute right-2 top-2 flex gap-1">
              {i > 0 && (
                <button type="button" onClick={() => onChange([src, ...value.filter((_, k) => k !== i)])} className="rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-ink shadow-sm" aria-label="Örtük et">
                  Örtük et
                </button>
              )}
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded-md bg-white/90 p-1 text-danger shadow-sm" aria-label={`Şəkil ${i + 1} sil`}>
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex aspect-[16/10] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line bg-white text-sm font-medium text-muted transition hover:border-brand-300 hover:text-brand-700">
            <ImagePlus className="size-6" />
            {busy ? 'Yüklənir…' : label}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" aria-label={label} onChange={(e) => void add(e.target.files)} />
      <p className="help">JPG, PNG və ya WEBP, hər biri 8 MB-a qədər. Şəkillər yalnız bu brauzerdə saxlanılır (demo).</p>
    </div>
  )
}

const ACCEPT = ['image/png', 'image/jpeg', 'application/pdf']

/** Nümunə fayl əlavəsi (JPG, PNG, PDF) */
export function AttachmentUploader({ value, onChange, max = 3 }: { value: Attachment[]; onChange: (v: Attachment[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null)
  const add = async (files: FileList | null) => {
    if (!files?.length) return
    const next = [...value]
    for (const f of Array.from(files)) {
      if (next.length >= max) break
      if (!ACCEPT.includes(f.type)) {
        toast.error(`${f.name}: yalnız JPG, PNG və ya PDF`)
        continue
      }
      if (f.size > 10_000_000) {
        toast.error(`${f.name}: fayl 10 MB-dan böyükdür`)
        continue
      }
      const ref = f.type.startsWith('image/') ? await storeImageFile(f) : await storeFile(f)
      next.push({ id: uid('att'), name: f.name, type: f.type, size: f.size, ref })
    }
    onChange(next)
    if (input.current) input.current.value = ''
  }
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-3 space-y-2">
          {value.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2 pr-3">
              {a.type.startsWith('image/') ? <StoredImage src={a.ref} alt={a.name} className="h-10 w-14 rounded-lg object-cover" /> : <span className="flex h-10 w-14 items-center justify-center rounded-lg bg-danger-soft text-danger"><FileText className="size-5" /></span>}
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{a.name}</span>
              <span className="text-xs text-muted">{Math.max(1, Math.round(a.size / 1024))} KB</span>
              <button type="button" onClick={() => onChange(value.filter((x) => x.id !== a.id))} className="rounded-md p-1 text-muted hover:text-danger" aria-label={`${a.name} sil`}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {value.length < max && (
        <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-line bg-white px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
          <Upload className="size-4" /> Fayl əlavə et (JPG, PNG, PDF)
        </button>
      )}
      <input ref={input} type="file" accept=".png,.jpg,.jpeg,.pdf" multiple className="sr-only" aria-label="Nümunə fayl əlavə et" onChange={(e) => void add(e.target.files)} />
    </div>
  )
}

/** Əlavəni göstərmək/açmaq: şəkillər səhifədaxili önizləmədə, PDF yeni pəncərədə açılır */
export function AttachmentChip({ a, className }: { a: Attachment; className?: string }) {
  const [preview, setPreview] = useState(false)
  const isImage = a.type.startsWith('image/')
  const openFile = async () => {
    const url = await resolveRef(a.ref)
    if (!url) {
      toast.error('Fayl bu brauzerdə tapılmadı', 'Demo fayllar yalnız yükləndiyi brauzerdə saxlanılır.')
      return
    }
    const w = window.open(url, '_blank')
    if (w) w.opener = null
    else toast.info('Fayl yeni pəncərədə açılmadı', 'Brauzer yeni pəncərələri bloklayır. Faylı lokal versiyada açın.')
  }
  return (
    <>
      <button
        type="button"
        onClick={() => (isImage ? setPreview(true) : void openFile())}
        aria-label={`${a.name} — ${isImage ? 'önizləmə' : 'faylı aç'}`}
        className={cn('inline-flex max-w-full items-center gap-2 rounded-xl border border-line bg-white p-1.5 pr-3 text-left text-sm transition hover:border-brand-300', className)}
      >
        {isImage ? <StoredImage src={a.ref} alt="" className="h-9 w-12 rounded-lg object-cover" /> : <span className="flex h-9 w-12 items-center justify-center rounded-lg bg-danger-soft text-danger"><FileText className="size-4" /></span>}
        <span className="min-w-0 truncate font-medium">{a.name}</span>
        <Paperclip className="size-3.5 shrink-0 text-muted" />
      </button>
      {isImage && (
        <Modal open={preview} onClose={() => setPreview(false)} title={a.name} description={a.ref.startsWith('gen:') ? 'Demo nümunə təsviri' : `${Math.max(1, Math.round(a.size / 1024))} KB`} size="xl">
          <StoredImage src={a.ref} alt={a.name} className="w-full rounded-xl border border-line object-contain" />
        </Modal>
      )}
    </>
  )
}
