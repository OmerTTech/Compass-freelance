import type { Coords } from '@/types'

/** Haversine düsturu ilə iki nöqtə arasında məsafə (km) */
export function haversineKm(a: Coords, b: Coords): number {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

/** Məxfilik: koordinatı ~1 km dəqiqliyə yuvarlaqlaşdırır */
export function roundCoords(c: Coords): Coords {
  return { lat: Math.round(c.lat * 100) / 100, lng: Math.round(c.lng * 100) / 100 }
}

export function formatKm(km: number): string {
  if (km < 1) return '< 1 km'
  if (km < 10) return `≈ ${km.toFixed(1).replace('.', ',')} km`
  return `≈ ${Math.round(km)} km`
}

/** Brauzer geolokasiyası — yalnız istifadəçi açıq razılıq verdikdən sonra çağırılır */
export function requestBrowserLocation(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Bu brauzer məkan xidmətini dəstəkləmir.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(roundCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })),
      (err) =>
        reject(
          new Error(
            err.code === err.PERMISSION_DENIED
              ? 'Məkan icazəsi verilmədi. Şəhər və rayonu əl ilə seçə bilərsiniz.'
              : 'Məkanı müəyyən etmək mümkün olmadı. Şəhər və rayonu əl ilə seçin.',
          ),
        ),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  })
}
