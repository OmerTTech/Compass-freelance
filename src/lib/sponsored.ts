import { RULES } from '@/config/app'
import type { DB } from '@/types'
import type { RankedService } from './ranking'

/** Aktiv sponsorlu kampaniyalar: serviceId → campaignId */
export function activeCampaignMap(db: DB, now = Date.now()): Map<string, string> {
  const m = new Map<string, string>()
  for (const c of db.campaigns) {
    if (new Date(c.startAt).getTime() <= now && new Date(c.endAt).getTime() > now) m.set(c.serviceId, c.id)
  }
  return m
}

/**
 * Sponsorlu yerləşdirmə qaydaları:
 *  - yalnız cari filtrlərə/axtarışa uyğun gələn xidmətlər (uyğunluğu keçə bilməz),
 *  - maksimum N yer, açıq "Sponsorlu" nişanı ilə,
 *  - orqanik nəticələr ayrıca qalır və dəyişmir.
 */
export function pickSponsored(filtered: RankedService[], campaigns: Map<string, string>, hasQuery: boolean): Array<{ item: RankedService; campaignId: string }> {
  return filtered
    .filter((r) => campaigns.has(r.service.id) && (!hasQuery || r.relevance >= 0.45))
    .sort((a, b) => b.score - a.score)
    .slice(0, RULES.promotion.maxSponsoredSlots)
    .map((item) => ({ item, campaignId: campaigns.get(item.service.id)! }))
}
