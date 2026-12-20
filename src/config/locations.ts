/**
 * Azərbaycan şəhərləri və rayonları — təxmini mərkəz koordinatları (demo üçün).
 * Heç vaxt dəqiq ünvan saxlanılmır; yalnız rayon səviyyəsində təxmini mövqe istifadə olunur.
 */
export interface District {
  name: string
  lat: number
  lng: number
}

export interface City {
  name: string
  lat: number
  lng: number
  districts: District[]
}

export const CITIES: City[] = [
  {
    name: 'Bakı',
    lat: 40.4093,
    lng: 49.8671,
    districts: [
      { name: 'Yasamal', lat: 40.3876, lng: 49.8094 },
      { name: 'Nəsimi', lat: 40.3885, lng: 49.8355 },
      { name: 'Nərimanov', lat: 40.4071, lng: 49.8727 },
      { name: 'Səbail', lat: 40.3601, lng: 49.8317 },
      { name: 'Xətai', lat: 40.3822, lng: 49.9112 },
      { name: 'Nizami', lat: 40.4012, lng: 49.9478 },
      { name: 'Binəqədi', lat: 40.4598, lng: 49.8303 },
      { name: 'Sabunçu', lat: 40.4426, lng: 49.9495 },
      { name: 'Suraxanı', lat: 40.4196, lng: 50.0027 },
      { name: 'Xəzər', lat: 40.4706, lng: 50.1191 },
      { name: 'Qaradağ', lat: 40.3087, lng: 49.6639 },
      { name: 'Pirallahı', lat: 40.4703, lng: 50.3249 },
    ],
  },
  {
    name: 'Sumqayıt',
    lat: 40.5897,
    lng: 49.6686,
    districts: [
      { name: 'Mərkəz', lat: 40.5897, lng: 49.6686 },
      { name: 'Corat', lat: 40.5672, lng: 49.7058 },
      { name: 'H.Z. Tağıyev qəsəbəsi', lat: 40.5794, lng: 49.6216 },
    ],
  },
  {
    name: 'Gəncə',
    lat: 40.6828,
    lng: 46.3606,
    districts: [
      { name: 'Kəpəz', lat: 40.6995, lng: 46.3846 },
      { name: 'Nizami', lat: 40.6693, lng: 46.3462 },
    ],
  },
  { name: 'Qəbələ', lat: 40.9814, lng: 47.8458, districts: [{ name: 'Mərkəz', lat: 40.9814, lng: 47.8458 }] },
  { name: 'Qax', lat: 41.4228, lng: 46.9242, districts: [{ name: 'Mərkəz', lat: 41.4228, lng: 46.9242 }] },
  { name: 'Şəki', lat: 41.1919, lng: 47.1706, districts: [{ name: 'Mərkəz', lat: 41.1919, lng: 47.1706 }] },
  { name: 'Lənkəran', lat: 38.7529, lng: 48.8475, districts: [{ name: 'Mərkəz', lat: 38.7529, lng: 48.8475 }] },
  { name: 'Mingəçevir', lat: 40.7703, lng: 47.0496, districts: [{ name: 'Mərkəz', lat: 40.7703, lng: 47.0496 }] },
  { name: 'Quba', lat: 41.3611, lng: 48.5134, districts: [{ name: 'Mərkəz', lat: 41.3611, lng: 48.5134 }] },
  { name: 'Şamaxı', lat: 40.6303, lng: 48.6414, districts: [{ name: 'Mərkəz', lat: 40.6303, lng: 48.6414 }] },
  { name: 'Naxçıvan', lat: 39.2089, lng: 45.4122, districts: [{ name: 'Mərkəz', lat: 39.2089, lng: 45.4122 }] },
  { name: 'Şirvan', lat: 39.9317, lng: 48.9206, districts: [{ name: 'Mərkəz', lat: 39.9317, lng: 48.9206 }] },
  { name: 'Xaçmaz', lat: 41.4635, lng: 48.8059, districts: [{ name: 'Mərkəz', lat: 41.4635, lng: 48.8059 }] },
]

export function findCity(name?: string): City | undefined {
  return CITIES.find((c) => c.name === name)
}

export function findDistrict(city?: string, district?: string): District | undefined {
  return findCity(city)?.districts.find((d) => d.name === district)
}

/** Şəhər/rayon üçün təxmini koordinat (rayon yoxdursa şəhər mərkəzi) */
export function approxCoords(city?: string, district?: string): { lat: number; lng: number } | undefined {
  const d = findDistrict(city, district)
  if (d) return { lat: d.lat, lng: d.lng }
  const c = findCity(city)
  return c ? { lat: c.lat, lng: c.lng } : undefined
}

export const RADIUS_OPTIONS = [2, 5, 10, 25, 50] as const

export const LANGUAGES = ['Azərbaycan', 'İngilis', 'Rus', 'Türk', 'Alman', 'Fransız', 'Ərəb'] as const

/** Şəhərlərin ingilis adları — EN interfeys və ingiliscə yazılmış sorğular üçün */
export const CITY_EN: Record<string, string> = {
  Bakı: 'Baku',
  Sumqayıt: 'Sumgait',
  Gəncə: 'Ganja',
  Qəbələ: 'Gabala',
  Qax: 'Gakh',
  Şəki: 'Shaki',
  Lənkəran: 'Lankaran',
  Mingəçevir: 'Mingachevir',
  Quba: 'Guba',
  Şamaxı: 'Shamakhi',
  Naxçıvan: 'Nakhchivan',
  Şirvan: 'Shirvan',
  Xaçmaz: 'Khachmaz',
}

/** Şəhərin axtarışda tanınan adları: AZ adı + ingilis variantları */
export function cityNames(c: City): string[] {
  const en = CITY_EN[c.name]
  const extra: Record<string, string[]> = { Qəbələ: ['Qabala'], Qax: ['Qakh'] }
  return [c.name, ...(en ? [en] : []), ...(extra[c.name] ?? [])]
}
