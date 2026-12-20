import { useState } from 'react'
import { LocateFixed, MapPin, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Form'
import { Modal } from '@/components/ui/Overlay'
import { toast } from '@/components/ui/Toast'
import { approxCoords, CITIES, findCity, RADIUS_OPTIONS } from '@/config/locations'
import { haversineKm, requestBrowserLocation } from '@/lib/geo'
import { setLocationPrefs } from '@/store/session'
import { useLocationPrefs } from '@/store/hooks'
import type { Coords } from '@/types'

export function nearestPlace(c: Coords): { city: string; district: string } {
  let best = { city: CITIES[0].name, district: CITIES[0].districts[0].name, d: Infinity }
  for (const city of CITIES)
    for (const d of city.districts) {
      const km = haversineKm(c, d)
      if (km < best.d) best = { city: city.name, district: d.name, d: km }
    }
  return best
}

/** Məkan seçimi: brauzer icazəsi (məcburi deyil) və ya əl ilə şəhər/rayon + radius */
export function LocationPicker({ compact, showRadius = true }: { compact?: boolean; showRadius?: boolean }) {
  const loc = useLocationPrefs()
  const [consentOpen, setConsentOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const city = findCity(loc.city)

  const useGps = async () => {
    setConsentOpen(false)
    setBusy(true)
    try {
      const coords = await requestBrowserLocation()
      const place = nearestPlace(coords)
      setLocationPrefs({ ...loc, coords, city: place.city, district: place.district, source: 'gps', consent: true, radiusKm: loc.radiusKm ?? 10 })
      toast.success('Təxmini məkan müəyyən edildi', `${place.city}, ${place.district} — koordinat ~1 km dəqiqliyə yuvarlaqlaşdırıldı.`)
    } catch (e) {
      toast.error('Məkan alınmadı', e instanceof Error ? e.message : undefined)
    } finally {
      setBusy(false)
    }
  }

  const setManual = (cityName?: string, district?: string) => {
    if (!cityName) {
      setLocationPrefs({ consent: false, radiusKm: loc.radiusKm })
      return
    }
    setLocationPrefs({ ...loc, city: cityName, district, coords: approxCoords(cityName, district), source: 'manual', consent: loc.consent && loc.source === 'gps' ? loc.consent : false })
  }

  const withdraw = () => {
    setLocationPrefs({ consent: false, radiusKm: undefined })
    toast.info('Məkan məlumatı silindi', 'Brauzer icazəsini brauzer ayarlarından da ləğv edə bilərsiniz.')
  }

  return (
    <div className="space-y-3">
      <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid gap-3 sm:grid-cols-2'}>
        <div>
          <label htmlFor="loc-city" className="label">
            Şəhər
          </label>
          <Select id="loc-city" value={loc.city ?? ''} onChange={(e) => setManual(e.target.value || undefined, undefined)}>
            <option value="">Hamısı</option>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="loc-district" className="label">
            Rayon
          </label>
          <Select id="loc-district" value={loc.district ?? ''} disabled={!city} onChange={(e) => setManual(loc.city, e.target.value || undefined)}>
            <option value="">{city ? 'Bütün rayonlar' : 'Əvvəl şəhər seçin'}</option>
            {city?.districts.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {showRadius && (
        <div>
          <label htmlFor="loc-radius" className="label">
            Axtarış radiusu
          </label>
          <Select id="loc-radius" value={loc.radiusKm ?? ''} disabled={!loc.coords} onChange={(e) => setLocationPrefs({ ...loc, radiusKm: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">{loc.coords ? 'Məhdudiyyətsiz' : 'Əvvəl məkan seçin'}</option>
            {RADIUS_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r} km
              </option>
            ))}
          </Select>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="soft" size="sm" icon={<LocateFixed className="size-4" />} loading={busy} onClick={() => setConsentOpen(true)}>
          Məkanımı müəyyən et
        </Button>
        {(loc.coords || loc.city) && (
          <button type="button" onClick={withdraw} className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline">
            {loc.source === 'gps' ? 'Məkan icazəsini geri götür' : 'Məkanı təmizlə'}
          </button>
        )}
      </div>
      {loc.coords && (
        <p className="inline-flex items-center gap-1.5 text-xs text-muted">
          <MapPin className="size-3.5 text-brand-600" />
          {loc.source === 'gps' ? 'Brauzer məkanı (təxmini)' : 'Seçilmiş rayon mərkəzi'}: {loc.city}
          {loc.district ? `, ${loc.district}` : ''}
        </p>
      )}
      <Modal
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        title="Məkan icazəsi"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConsentOpen(false)}>
              İmtina et
            </Button>
            <Button onClick={useGps} data-autofocus>
              Razıyam, davam et
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm leading-relaxed text-ink-soft">
          <p className="flex gap-2">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent-600" />
            Məkanınız yalnız yaxınlıqdakı xidmətləri göstərmək üçün istifadə olunur.
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Koordinat ~1 km dəqiqliyə yuvarlaqlaşdırılır, dəqiq ünvan saxlanılmır.</li>
            <li>Məlumat yalnız bu brauzerdə saxlanılır və heç kimə göstərilmir.</li>
            <li>İstənilən vaxt geri götürə və ya əl ilə şəhər/rayon seçə bilərsiniz.</li>
          </ul>
          <p className="text-xs text-muted">Növbəti addımda brauzer özü də icazə soruşacaq. İmtina etsəniz, şəhər və rayonu əl ilə seçə bilərsiniz.</p>
        </div>
      </Modal>
    </div>
  )
}
