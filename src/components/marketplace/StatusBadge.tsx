import type { JobStatus, OrderStatus, ProposalStatus } from '@/types'
import { Badge, type BadgeTone } from '@/components/ui/Display'

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Gözləmədə', tone: 'warn' },
  accepted: { label: 'Qəbul edildi', tone: 'brand' },
  in_progress: { label: 'İcra olunur', tone: 'brand' },
  delivered: { label: 'Təhvil verildi', tone: 'success' },
  revision_requested: { label: 'Düzəliş istənildi', tone: 'warn' },
  completed: { label: 'Tamamlandı', tone: 'success' },
  cancelled: { label: 'Ləğv edildi', tone: 'neutral' },
}

export const PROPOSAL_STATUS: Record<ProposalStatus, { label: string; tone: BadgeTone }> = {
  submitted: { label: 'Göndərildi', tone: 'brand' },
  viewed: { label: 'Baxılıb', tone: 'neutral' },
  shortlisted: { label: 'Qısa siyahıda', tone: 'success' },
  accepted: { label: 'Seçildi', tone: 'success' },
  rejected: { label: 'Seçilmədi', tone: 'neutral' },
  withdrawn: { label: 'Geri götürülüb', tone: 'neutral' },
}

export const JOB_STATUS: Record<JobStatus, { label: string; tone: BadgeTone }> = {
  open: { label: 'Müraciət qəbul edir', tone: 'success' },
  hired: { label: 'Freelancer seçilib', tone: 'brand' },
  closed: { label: 'Bağlanıb', tone: 'neutral' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = ORDER_STATUS[status]
  return <Badge tone={s.tone}>{s.label}</Badge>
}

export function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  const s = PROPOSAL_STATUS[status]
  return <Badge tone={s.tone}>{s.label}</Badge>
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const s = JOB_STATUS[status]
  return <Badge tone={s.tone}>{s.label}</Badge>
}
