/**
 * Mərkəzi brend konfiqurasiyası.
 * Məhsulun adını, şüarını və rənglərini yalnız buradan dəyişin — bütün interfeys buradan oxuyur.
 */
export const BRAND = {
  name: 'Compass',
  /** Qısa şüar (header/footer) */
  tagline: 'Bacarıqdan gəlirə doğru istiqamət',
  /** Ana səhifə başlığı */
  heroTitle: 'Bacarığını fürsətə çevir.',
  heroSubtitle:
    'Xidmətlərini paylaş, sənə uyğun müştəriləri tap və bacarıqlarından gəlir əldə et.',
  colors: {
    primary: '#3683FF',
    secondary: '#04D492',
    background: '#F8FAFC',
    text: '#182230',
    muted: '#667085',
    border: '#E5E7EB',
    lightBlue: '#EDF4FF',
    lightGreen: '#E8FBF5',
    warning: '#F5A623',
    danger: '#EF4444',
  },
  /** Demo/prototip olduğunu göstərən ümumi qeyd */
  demoNotice: 'Ideaton prototipi — bütün profillər, rəqəmlər və ödənişlər nümayiş məqsədlidir.',
  contactEmail: 'salam@compass.demo',
  year: 2026,
} as const

export type Brand = typeof BRAND
