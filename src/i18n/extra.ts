/**
 * Kodla yaradılan mətnlərin (demo məlumatı, əlavə kurslar) ingilis tərcümələri.
 * T(az, en) mətni Azərbaycanca qaytarır və cütü yadda saxlayır; DOM tərcüməçisi EN rejimində buna baxır.
 */
export const EXTRA_EN = new Map<string, string>()

export function T(az: string, en: string): string {
  EXTRA_EN.set(az, en)
  return az
}
