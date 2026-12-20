import { RULES } from '@/config/app'
import type { DB, ID } from '@/types'

/**
 * "İlk 20 sifarişində 0% komissiya" kampaniyası.
 * Yalnız TAMAMLANMIŞ sifarişlər sayılır; ləğv edilmiş və ödənilməmiş sifarişlər sayılmır.
 */
export function completedOrderCount(db: DB, freelancerId: ID): number {
  const user = db.users.find((u) => u.id === freelancerId)
  const baseline = user?.demo?.completedBaseline ?? 0
  const real = db.orders.filter(
    (o) => o.freelancerId === freelancerId && o.status === 'completed' && o.payment.status !== 'refunded',
  ).length
  return baseline + real
}

export interface CampaignStatus {
  completed: number
  limit: number
  usedFree: number
  remainingFree: number
  active: boolean
  standardRate: number
}

export function campaignStatus(db: DB, freelancerId: ID): CampaignStatus {
  const limit = RULES.commission.freeOrderLimit
  const completed = completedOrderCount(db, freelancerId)
  const usedFree = Math.min(completed, limit)
  return {
    completed,
    limit,
    usedFree,
    remainingFree: Math.max(0, limit - completed),
    active: completed < limit,
    standardRate: RULES.commission.standardRate,
  }
}

export interface CommissionBreakdown {
  amount: number
  rate: number
  commission: number
  freelancerPayout: number
  clientTotal: number
  campaignApplied: boolean
}

/** Təkrar istifadə olunan komissiya hesablaması */
export function calculateCommission(amount: number, completedBefore: number): CommissionBreakdown {
  const campaignApplied = completedBefore < RULES.commission.freeOrderLimit
  const rate = campaignApplied ? 0 : RULES.commission.standardRate
  const commission = Math.round(amount * rate * 100) / 100
  return {
    amount,
    rate,
    commission,
    freelancerPayout: Math.round((amount - commission) * 100) / 100,
    // Komissiya freelancerin qazancından tutulur — müştəri yalnız xidmət məbləğini ödəyir
    clientTotal: amount,
    campaignApplied,
  }
}

/**
 * Ödənişdən əvvəl göstərilən proqnoz: freelancerin tamamlanmış + hazırda aktiv sifarişləri nəzərə alınır,
 * ki, standart dərəcə sürpriz olmasın.
 */
export function projectedCommission(db: DB, freelancerId: ID, amount: number): CommissionBreakdown & { position: number } {
  const completed = completedOrderCount(db, freelancerId)
  const active = db.orders.filter(
    (o) => o.freelancerId === freelancerId && !['completed', 'cancelled'].includes(o.status),
  ).length
  const position = completed + active + 1
  return { ...calculateCommission(amount, position - 1), position }
}
