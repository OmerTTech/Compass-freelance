/**
 * Orijinal, generasiya olunan örtük təsvirləri ("gen:<mövzu>:<seed>").
 * Xarici şəkil xidmətindən asılı deyil, oflayn işləyir, müəllif hüququ problemi yaratmır.
 * Hər mövzu kateqoriyaya uyğun minimalist "mockup" səhnəsi çəkir; seed rəng və düzülüşü dəyişir.
 */
import { useId, type ReactNode } from 'react'
import type { ArtTheme } from '@/config/categories'
import { seeded } from '@/lib/utils'

interface Palette {
  bg1: string
  bg2: string
  p: string
  s: string
  a: string
  ink: string
  paper: string
  dark?: boolean
}

const PALETTES: Palette[] = [
  { bg1: '#EDF4FF', bg2: '#E8FBF5', p: '#3683FF', s: '#04D492', a: '#F5A623', ink: '#182230', paper: '#FFFFFF' },
  { bg1: '#FFF1E6', bg2: '#FFE4EC', p: '#F97066', s: '#F5A623', a: '#3683FF', ink: '#3D2C2E', paper: '#FFFFFF' },
  { bg1: '#F1EEFF', bg2: '#E3EEFF', p: '#7C5CFF', s: '#3683FF', a: '#04D492', ink: '#1E1B4B', paper: '#FFFFFF' },
  { bg1: '#E3F8F3', bg2: '#E6F1FF', p: '#0E9F8E', s: '#04D492', a: '#3683FF', ink: '#0F2A2A', paper: '#FFFFFF' },
  { bg1: '#182230', bg2: '#22344F', p: '#5B9BFF', s: '#04D492', a: '#F5A623', ink: '#E8EEF8', paper: '#243650', dark: true },
  { bg1: '#FBF5EC', bg2: '#F1E8DC', p: '#C98A4B', s: '#6B8F71', a: '#E06C4E', ink: '#3A2E22', paper: '#FFFDF9' },
  { bg1: '#FFEFF3', bg2: '#FFF6EA', p: '#E04F8A', s: '#F5A623', a: '#7C5CFF', ink: '#3B1F2B', paper: '#FFFFFF' },
  { bg1: '#E8FBF5', bg2: '#DCE9FF', p: '#1F6BEB', s: '#04D492', a: '#7C5CFF', ink: '#182230', paper: '#FFFFFF' },
]

type Rand = () => number
type Draw = (c: Palette, r: Rand, id: string) => ReactNode

const W = 480
const H = 320

/* ---------- köməkçilər ---------- */
const lines = (x: number, y: number, n: number, w: number, gap: number, color: string, r: Rand, h = 6) =>
  Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={w * (0.55 + r() * 0.45)} height={h} rx={h / 2} fill={color} />)

const card = (x: number, y: number, w: number, h: number, fill: string, id: string, rx = 14, extra?: string) => (
  <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} filter={`url(#${id}-sh)`} transform={extra} />
)

/* ---------- mövzular ---------- */
const THEMES: Record<ArtTheme, Draw> = {
  slides: (c, r, id) => {
    const chart = Math.floor(r() * 3)
    return (
      <g>
        {card(150, 52, 250, 160, c.paper, id, 12, 'rotate(6 275 132)')}
        {card(120, 64, 250, 160, c.paper, id, 12, 'rotate(-4 245 144)')}
        {card(88, 78, 300, 186, c.paper, id, 14)}
        <rect x={88} y={78} width={300} height={34} rx={14} fill={c.p} />
        <rect x={88} y={98} width={300} height={14} fill={c.p} />
        <rect x={106} y={90} width={120} height={9} rx={4.5} fill="#fff" opacity={0.9} />
        {lines(108, 130, 4, 110, 20, c.ink + '33', r)}
        {chart === 0 &&
          [0, 1, 2, 3, 4].map((i) => {
            const h = 30 + r() * 70
            return <rect key={i} x={250 + i * 24} y={246 - h} width={16} height={h} rx={4} fill={i % 2 ? c.s : c.p} />
          })}
        {chart === 1 && (
          <g transform="translate(305 186)">
            <circle r={44} fill="none" stroke={c.ink + '14'} strokeWidth={16} />
            <circle r={44} fill="none" stroke={c.p} strokeWidth={16} strokeDasharray={`${150 + r() * 60} 400`} transform="rotate(-90)" strokeLinecap="round" />
            <circle r={44} fill="none" stroke={c.s} strokeWidth={16} strokeDasharray="50 400" strokeDashoffset={-230} transform="rotate(-90)" strokeLinecap="round" />
          </g>
        )}
        {chart === 2 && (
          <path d={`M248 236 C 270 ${200 - r() * 30}, 290 ${220 - r() * 40}, 312 ${190 - r() * 30} S 350 ${150 - r() * 30}, 370 ${140 - r() * 20}`} fill="none" stroke={c.p} strokeWidth={5} strokeLinecap="round" />
        )}
        <circle cx={400} cy={250} r={20} fill={c.s} />
        <path d="M393 250 l5 5 l10 -11" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )
  },
  logo: (c, r, id) => {
    const marks = [
      (x: number, y: number, col: string) => (
        <g transform={`translate(${x} ${y})`}>
          <circle r={26} fill={col} />
          <path d="M-14 12 L0 -16 L14 12 Z" fill="#fff" />
        </g>
      ),
      (x: number, y: number, col: string) => (
        <g transform={`translate(${x} ${y})`}>
          <circle cx={-10} r={20} fill={col} opacity={0.9} />
          <circle cx={10} r={20} fill={c.s} opacity={0.85} style={{ mixBlendMode: 'multiply' }} />
        </g>
      ),
      (x: number, y: number, col: string) => (
        <g transform={`translate(${x} ${y})`}>
          <path d="M0 -28 L24 -14 L24 14 L0 28 L-24 14 L-24 -14 Z" fill={col} />
          <path d="M0 -12 L10 -6 L10 6 L0 12 L-10 6 L-10 -6 Z" fill="#fff" />
        </g>
      ),
      (x: number, y: number, col: string) => (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-24} y={-24} width={48} height={48} rx={14} fill={col} />
          <path d="M-10 10 V-10 H6 a8 8 0 0 1 0 16 H-10" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </g>
      ),
      (x: number, y: number, col: string) => (
        <g transform={`translate(${x} ${y})`}>
          <path d="M-26 0 a26 26 0 0 1 52 0" fill={col} />
          <path d="M-26 6 a26 26 0 0 0 52 0" fill={c.s} />
        </g>
      ),
    ]
    const start = Math.floor(r() * marks.length)
    const tiles = [
      [96, 60],
      [250, 60],
      [96, 172],
      [250, 172],
    ]
    return (
      <g>
        {tiles.map(([x, y], i) => (
          <g key={i}>
            {card(x, y, 136, 96, i === 3 ? c.ink : c.paper, id, 16)}
            {marks[(start + i) % marks.length](x + 68, y + 48, i === 3 ? c.s : i % 2 ? c.p : c.a)}
          </g>
        ))}
        <g transform="translate(404 92)">
          {[c.p, c.s, c.a, c.ink].map((col, i) => (
            <circle key={i} cy={i * 30} r={11} fill={col} stroke="#fff" strokeWidth={3} />
          ))}
        </g>
      </g>
    )
  },
  social: (c, r, id) => (
    <g>
      {card(250, 34, 150, 262, c.ink, id, 26)}
      <rect x={258} y={46} width={134} height={238} rx={20} fill={c.paper} />
      <circle cx={276} cy={66} r={9} fill={c.p} />
      <rect x={292} y={61} width={60} height={9} rx={4.5} fill={c.ink + '30'} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 264 + (i % 3) * 42
        const y = 86 + Math.floor(i / 3) * 42
        const col = [c.p, c.s, c.a, c.bg2, c.p + 'aa', c.ink][Math.floor(r() * 6)]
        return (
          <g key={i}>
            <rect x={x} y={y} width={38} height={38} rx={6} fill={col} />
            {r() > 0.5 && <circle cx={x + 19} cy={y + 19} r={8} fill="#fff" opacity={0.85} />}
          </g>
        )
      })}
      {lines(266, 220, 3, 110, 14, c.ink + '22', r, 5)}
      {card(72, 92, 160, 176, c.paper, id, 18, 'rotate(-5 152 180)')}
      <g transform="rotate(-5 152 180)">
        <rect x={84} y={104} width={136} height={96} rx={12} fill={c.p} />
        <circle cx={152} cy={152} r={24} fill={c.s} />
        <path d="M95 228 c0 -8 12 -8 12 0 c0 -8 12 -8 12 0 c0 8 -12 14 -12 14 c0 0 -12 -6 -12 -14 Z" fill="#F04438" />
        <rect x={132} y={226} width={70} height={8} rx={4} fill={c.ink + '30'} />
        <rect x={86} y={246} width={110} height={8} rx={4} fill={c.ink + '1f'} />
      </g>
    </g>
  ),
  print: (c, r, id) => (
    <g>
      {card(96, 40, 170, 236, c.paper, id, 10, 'rotate(-4 181 158)')}
      <g transform="rotate(-4 181 158)">
        <rect x={110} y={54} width={142} height={120} rx={6} fill={c.p} />
        <circle cx={181} cy={114} r={38} fill={c.s} />
        <circle cx={204} cy={94} r={16} fill={c.a} />
        <rect x={110} y={188} width={120} height={14} rx={4} fill={c.ink} />
        {lines(110, 212, 3, 120, 13, c.ink + '33', r, 6)}
      </g>
      {card(280, 110, 150, 88, c.ink, id, 10, 'rotate(8 355 154)')}
      <g transform="rotate(8 355 154)">
        <circle cx={306} cy={136} r={10} fill={c.s} />
        <rect x={296} y={162} width={80} height={8} rx={4} fill="#fff" opacity={0.8} />
        <rect x={296} y={176} width={54} height={6} rx={3} fill="#fff" opacity={0.45} />
      </g>
      {card(268, 196, 150, 88, c.paper, id, 10, 'rotate(-6 343 240)')}
      <g transform="rotate(-6 343 240)">
        <rect x={284} y={214} width={26} height={26} rx={7} fill={c.p} />
        <rect x={284} y={252} width={96} height={8} rx={4} fill={c.ink + '40'} />
        <rect x={284} y={266} width={60} height={6} rx={3} fill={c.ink + '26'} />
      </g>
    </g>
  ),
  web: (c, r, id) => (
    <g>
      {card(60, 36, 360, 252, c.paper, id, 16)}
      <rect x={60} y={36} width={360} height={30} rx={16} fill={c.dark ? '#1b2940' : '#F2F4F7'} />
      <rect x={60} y={52} width={360} height={14} fill={c.dark ? '#1b2940' : '#F2F4F7'} />
      {['#F97066', '#F5A623', '#04D492'].map((col, i) => (
        <circle key={i} cx={78 + i * 14} cy={51} r={4.5} fill={col} />
      ))}
      <rect x={130} y={44} width={200} height={14} rx={7} fill={c.dark ? '#24344f' : '#fff'} />
      <rect x={84} y={82} width={40} height={8} rx={4} fill={c.p} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={300 + i * 36} y={82} width={26} height={8} rx={4} fill={c.ink + '30'} />
      ))}
      <rect x={84} y={112} width={150} height={16} rx={8} fill={c.ink} opacity={c.dark ? 0.9 : 1} />
      <rect x={84} y={136} width={120} height={16} rx={8} fill={c.ink} opacity={c.dark ? 0.9 : 1} />
      {lines(84, 164, 2, 140, 14, c.ink + '30', r, 6)}
      <rect x={84} y={198} width={78} height={24} rx={12} fill={c.p} />
      <rect x={252} y={104} width={146} height={112} rx={12} fill={c.bg2} />
      <path d="M262 206 L300 160 L326 186 L346 168 L388 206 Z" fill={c.s} />
      <circle cx={364} cy={132} r={12} fill={c.a} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={84 + i * 108} y={236} width={96} height={38} rx={10} fill={c.bg1} stroke={c.ink + '14'} />
      ))}
    </g>
  ),
  code: (c, r, id) => {
    const cols = [c.p, c.s, c.a, '#F97066', '#C4B5FD', '#E8EEF8']
    return (
      <g>
        {card(56, 34, 368, 254, '#111a2a', id, 16)}
        <rect x={56} y={34} width={368} height={28} rx={16} fill="#0b1220" />
        <rect x={56} y={48} width={368} height={14} fill="#0b1220" />
        {['#F97066', '#F5A623', '#04D492'].map((col, i) => (
          <circle key={i} cx={74 + i * 14} cy={48} r={4.5} fill={col} />
        ))}
        {Array.from({ length: 10 }, (_, i) => {
          const indent = [0, 1, 2, 2, 1, 2, 3, 2, 1, 0][i] * 18
          let x = 104 + indent
          return (
            <g key={i}>
              <rect x={70} y={76 + i * 19} width={14} height={7} rx={3} fill="#ffffff22" />
              {Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => {
                const w = 26 + r() * 60
                const el = <rect key={k} x={x} y={76 + i * 19} width={w} height={8} rx={4} fill={cols[Math.floor(r() * cols.length)]} opacity={0.9} />
                x += w + 8
                return el
              })}
            </g>
          )
        })}
        {card(300, 196, 136, 76, c.paper, id, 12)}
        <rect x={314} y={212} width={18} height={18} rx={5} fill={c.s} />
        <path d="M318 221 l3 3 l7 -7" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <rect x={340} y={214} width={80} height={7} rx={3.5} fill={c.ink + '55'} />
        <rect x={314} y={242} width={104} height={7} rx={3.5} fill={c.ink + '26'} />
      </g>
    )
  },
  sheet: (c, r, id) => (
    <g>
      {card(60, 40, 300, 240, c.paper, id, 14)}
      <rect x={60} y={40} width={300} height={28} rx={14} fill={c.s} />
      <rect x={60} y={54} width={300} height={14} fill={c.s} />
      {Array.from({ length: 8 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const x = 72 + col * 56
          const y = 78 + row * 24
          const hl = (row === 2 && col > 1) || (row === 5 && col === 3)
          return <rect key={`${row}-${col}`} x={x} y={y} width={50} height={18} rx={4} fill={hl ? c.p + '33' : row === 0 ? c.ink + '1a' : c.ink + '0b'} stroke={hl ? c.p : 'none'} />
        }),
      )}
      {Array.from({ length: 8 }, (_, row) => (
        <rect key={row} x={78} y={84 + row * 24} width={20 + r() * 20} height={6} rx={3} fill={c.ink + '40'} />
      ))}
      {card(300, 150, 136, 118, c.paper, id, 14)}
      {[0, 1, 2, 3].map((i) => {
        const h = 24 + r() * 52
        return <rect key={i} x={318 + i * 26} y={250 - h} width={16} height={h} rx={4} fill={i === 2 ? c.s : c.p} />
      })}
      <rect x={316} y={164} width={64} height={7} rx={3.5} fill={c.ink + '40'} />
    </g>
  ),
  data: (c, r, id) => {
    const pts = Array.from({ length: 7 }, (_, i) => [92 + i * 40, 230 - (30 + r() * 70 + i * 6)])
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
    return (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {card(64 + i * 120, 36, 108, 62, c.paper, id, 12)}
            <rect x={76 + i * 120} y={50} width={44} height={7} rx={3.5} fill={c.ink + '40'} />
            <rect x={76 + i * 120} y={66} width={64} height={14} rx={5} fill={[c.p, c.s, c.ink][i]} />
          </g>
        ))}
        {card(64, 110, 300, 174, c.paper, id, 14)}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={82} x2={346} y1={140 + i * 32} y2={140 + i * 32} stroke={c.ink + '12'} />
        ))}
        <path d={`${d} L332 266 L92 266 Z`} fill={c.p} opacity={0.12} />
        <path d={d} fill="none" stroke={c.p} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4} fill="#fff" stroke={c.p} strokeWidth={3} />
        ))}
        {card(376, 110, 64, 174, c.paper, id, 14)}
        <g transform="translate(408 160)">
          <circle r={20} fill="none" stroke={c.ink + '14'} strokeWidth={9} />
          <circle r={20} fill="none" stroke={c.s} strokeWidth={9} strokeDasharray={`${60 + r() * 50} 200`} transform="rotate(-90)" />
        </g>
        {lines(390, 206, 4, 38, 16, c.ink + '30', r, 6)}
      </g>
    )
  },
  document: (c, r, id) => (
    <g>
      {card(180, 44, 190, 244, c.paper, id, 10, 'rotate(7 275 166)')}
      {card(110, 34, 190, 252, c.paper, id, 10, 'rotate(-3 205 160)')}
      <g transform="rotate(-3 205 160)">
        <rect x={130} y={58} width={110} height={12} rx={6} fill={c.ink} />
        <rect x={130} y={78} width={70} height={7} rx={3.5} fill={c.p} />
        {lines(130, 100, 5, 150, 13, c.ink + '2a', r, 6)}
        <rect x={130} y={172} width={150} height={52} rx={8} fill={c.bg1} />
        {lines(142, 184, 3, 120, 12, c.p + '66', r, 5)}
        {lines(130, 236, 3, 150, 13, c.ink + '2a', r, 6)}
      </g>
      <circle cx={338} cy={232} r={26} fill={c.s} />
      <path d="M326 232 l8 8 l16 -17" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  tutor: (c, r, id) => {
    const formulas = ['a² + b² = c²', 'x = (−b ± √D) / 2a', 'S = πr²', 'f(x) = 2x + 3', 'print("Salam")', 'sin²α + cos²α = 1']
    const f1 = formulas[Math.floor(r() * formulas.length)]
    const f2 = formulas[(formulas.indexOf(f1) + 2) % formulas.length]
    return (
      <g>
        {card(64, 42, 300, 196, '#1d3b35', id, 14)}
        <rect x={72} y={50} width={284} height={180} rx={10} fill="#234a42" />
        <text x={92} y={104} fontFamily="Inter, sans-serif" fontSize={24} fontWeight={600} fill="#F4F1E8">
          {f1}
        </text>
        <text x={92} y={150} fontFamily="Inter, sans-serif" fontSize={19} fill="#F4F1E8" opacity={0.8}>
          {f2}
        </text>
        <path d="M92 190 q40 -30 80 0 t80 0" fill="none" stroke={c.a} strokeWidth={3} strokeLinecap="round" />
        <rect x={120} y={238} width={190} height={10} rx={5} fill="#8b6b4a" />
        <g transform="translate(392 214)">
          <path d="M-48 -8 L0 -30 L48 -8 L0 14 Z" fill={c.ink} />
          <path d="M-28 2 V22 q28 16 56 0 V2 L0 14 Z" fill={c.ink} opacity={0.85} />
          <line x1={40} y1={-4} x2={40} y2={26} stroke={c.a} strokeWidth={3} />
          <circle cx={40} cy={28} r={5} fill={c.a} />
        </g>
        {card(330, 62, 104, 78, c.paper, id, 12)}
        <rect x={344} y={78} width={26} height={26} rx={8} fill={c.p} />
        <rect x={378} y={82} width={42} height={7} rx={3.5} fill={c.ink + '40'} />
        <rect x={378} y={96} width={30} height={6} rx={3} fill={c.ink + '26'} />
        <rect x={344} y={116} width={76} height={8} rx={4} fill={c.s} />
      </g>
    )
  },
  translate: (c, r, id) => (
    <g>
      {card(64, 58, 170, 200, c.paper, id, 16)}
      <rect x={82} y={76} width={42} height={24} rx={8} fill={c.p} />
      <text x={103} y={93} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={13} fontWeight={700} fill="#fff">
        AZ
      </text>
      {lines(82, 116, 7, 130, 17, c.ink + '2a', r, 7)}
      {card(250, 74, 170, 200, c.paper, id, 16)}
      <rect x={268} y={92} width={42} height={24} rx={8} fill={c.s} />
      <text x={289} y={109} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={13} fontWeight={700} fill={c.ink}>
        EN
      </text>
      {lines(268, 132, 7, 130, 17, c.ink + '2a', r, 7)}
      <circle cx={242} cy={58} r={26} fill={c.ink} />
      <path d="M230 58 h22 m-8 -8 l8 8 l-8 8" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  video: (c, r, id) => (
    <g>
      {card(64, 30, 352, 182, '#0f1626', id, 14)}
      <defs>
        <linearGradient id={`${id}-vg`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={c.p} />
          <stop offset="1" stopColor={c.s} />
        </linearGradient>
      </defs>
      <rect x={76} y={42} width={328} height={158} rx={8} fill={`url(#${id}-vg)`} />
      <path d="M76 200 L170 120 L230 170 L290 110 L404 200 Z" fill="#0f1626" opacity={0.35} />
      <circle cx={240} cy={121} r={24} fill="#fff" opacity={0.95} />
      <path d="M233 110 L252 121 L233 132 Z" fill={c.ink} />
      {card(64, 222, 352, 70, c.paper, id, 14)}
      {[0, 1, 2].map((track) => {
        let x = 84
        return (
          <g key={track}>
            {Array.from({ length: 3 + Math.floor(r() * 2) }, (_, k) => {
              const w = 40 + r() * 60
              const el = <rect key={k} x={x} y={234 + track * 17} width={Math.min(w, 396 - x)} height={12} rx={4} fill={[c.p, c.s, c.a][track]} opacity={0.85} />
              x += w + 6
              return x < 400 ? el : null
            })}
          </g>
        )
      })}
      <rect x={190 + r() * 80} y={228} width={3} height={60} rx={1.5} fill="#F04438" />
    </g>
  ),
  photo: (c, r, id) => {
    const product = r() > 0.5
    return (
      <g>
        {card(70, 36, 340, 248, c.paper, id, 18)}
        <rect x={84} y={50} width={312} height={220} rx={10} fill={product ? c.bg1 : c.bg2} />
        {product ? (
          <g>
            <ellipse cx={240} cy={236} rx={86} ry={14} fill={c.ink} opacity={0.08} />
            <rect x={196} y={140} width={88} height={96} rx={12} fill={c.p} />
            <rect x={218} y={116} width={44} height={30} rx={8} fill={c.ink} />
            <rect x={206} y={170} width={68} height={30} rx={6} fill="#fff" opacity={0.9} />
            <rect x={216} y={180} width={48} height={5} rx={2.5} fill={c.ink + '55'} />
            <rect x={222} y={190} width={36} height={4} rx={2} fill={c.ink + '33'} />
          </g>
        ) : (
          <g>
            <circle cx={320} cy={100} r={22} fill={c.a} />
            <path d="M84 250 L170 150 L222 205 L270 160 L396 262 L396 270 L84 270 Z" fill={c.p} />
            <path d="M84 270 L150 214 L210 270 Z" fill={c.s} />
          </g>
        )}
        {[
          [98, 64, 1, 1],
          [382, 64, -1, 1],
          [98, 256, 1, -1],
          [382, 256, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M${x} ${y + 18 * sy} V${y} H${x + 18 * sx}`} stroke={c.dark ? '#fff' : c.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
        <rect x={220} y={140} width={40} height={40} rx={4} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="6 5" opacity={0.9} />
      </g>
    )
  },
  cake: (c, r) => {
    const tiers = 2 + Math.floor(r() * 2)
    const cream = ['#FFF8EE', '#FFE4EC', '#FDF2D8'][Math.floor(r() * 3)]
    const base = 250
    return (
      <g>
        <ellipse cx={240} cy={base + 14} rx={150} ry={18} fill={c.ink} opacity={0.08} />
        <ellipse cx={240} cy={base + 6} rx={130} ry={14} fill="#fff" stroke={c.ink + '1a'} />
        {Array.from({ length: tiers }, (_, i) => {
          const w = 210 - i * 56
          const h = 62 - i * 6
          const y = base - (i + 1) * 58
          const x = 240 - w / 2
          const col = i % 2 ? c.p : c.s
          const drips = Array.from({ length: 7 }, (_, k) => {
            const dx = x + 8 + (k * (w - 16)) / 6
            const dh = 8 + r() * 14
            return `L${dx - 6} ${y + 10} Q${dx} ${y + 10 + dh} ${dx + 6} ${y + 10}`
          }).join(' ')
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx={10} fill={col} />
              <path d={`M${x} ${y + 10} ${drips} L${x + w} ${y + 10} L${x + w} ${y + 4} Q${x + w} ${y} ${x + w - 8} ${y} L${x + 8} ${y} Q${x} ${y} ${x} ${y + 4} Z`} fill={cream} />
              {Array.from({ length: 6 }, (_, k) => (
                <circle key={k} cx={x + 14 + r() * (w - 28)} cy={y + 26 + r() * (h - 34)} r={2.6} fill={['#fff', c.a, c.ink][k % 3]} opacity={0.8} />
              ))}
            </g>
          )
        })}
        {[-24, 0, 24].map((dx, i) => {
          const topY = base - tiers * 58
          return (
            <g key={i}>
              <rect x={236 + dx} y={topY - 30} width={8} height={30} rx={3} fill={[c.a, '#fff', c.p][i]} stroke={c.ink + '22'} />
              <path d={`M${240 + dx} ${topY - 44} q7 8 0 13 q-7 -5 0 -13 Z`} fill="#F5A623" />
            </g>
          )
        })}
      </g>
    )
  },
  gift: (c, r, id) => (
    <g>
      <ellipse cx={210} cy={276} rx={120} ry={12} fill={c.ink} opacity={0.08} />
      {card(110, 140, 200, 130, c.p, id, 12)}
      <rect x={100} y={112} width={220} height={40} rx={10} fill={c.p} filter={`url(#${id}-sh)`} />
      <rect x={196} y={112} width={28} height={158} fill={c.s} />
      <path d="M210 112 C 170 60, 130 100, 206 112 Z" fill={c.s} />
      <path d="M210 112 C 250 60, 290 100, 214 112 Z" fill={c.s} />
      <circle cx={210} cy={112} r={10} fill={c.a} />
      <g transform="translate(360 190)">
        {card(-36, -10, 72, 90, c.paper, id, 14)}
        <rect x={-26} y={10} width={52} height={22} rx={5} fill={c.bg2} />
        <rect x={-3} y={-40} width={6} height={30} rx={3} fill={c.ink} />
        <path d="M0 -62 q10 12 0 20 q-10 -8 0 -20 Z" fill={c.a} />
        {lines(-22, 46, 2, 44, 10, c.ink + '30', r, 5)}
      </g>
    </g>
  ),
  event: (c, r) => {
    const flags = Array.from({ length: 9 }, (_, i) => {
      const x = 40 + i * 50
      const y = 48 + Math.sin(i / 1.4) * 14
      return <path key={i} d={`M${x} ${y} L${x + 40} ${y + 4} L${x + 20} ${y + 36} Z`} fill={[c.p, c.s, c.a][i % 3]} />
    })
    return (
      <g>
        <path d="M30 44 Q 240 100 450 44" fill="none" stroke={c.ink + '55'} strokeWidth={2} />
        {flags}
        {[
          [150, 170, c.p],
          [200, 150, c.s],
          [250, 176, c.a],
          [310, 156, c.p],
        ].map(([x, y, col], i) => (
          <g key={i}>
            <path d={`M${x} ${Number(y) + 46} q ${8 - i * 4} 40 0 80`} stroke={c.ink + '44'} fill="none" strokeWidth={1.5} />
            <ellipse cx={x as number} cy={y as number} rx={30} ry={38} fill={col as string} />
            <ellipse cx={(x as number) - 10} cy={(y as number) - 14} rx={7} ry={11} fill="#fff" opacity={0.45} />
          </g>
        ))}
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={30 + r() * 420} y={100 + r() * 200} width={6} height={10} rx={2} fill={[c.p, c.s, c.a, c.ink][i % 4]} transform={`rotate(${r() * 90} ${30 + r() * 420} ${100 + r() * 200})`} opacity={0.75} />
        ))}
      </g>
    )
  },
  marketing: (c, r, id) => (
    <g>
      {card(70, 60, 220, 200, c.paper, id, 16)}
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 30 + i * 22 + r() * 18
        return <rect key={i} x={94 + i * 36} y={236 - h} width={24} height={h} rx={6} fill={i === 4 ? c.s : c.p} opacity={0.4 + i * 0.15} />
      })}
      <path d="M96 200 L140 176 L180 186 L220 140 L262 110" fill="none" stroke={c.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M248 106 L264 108 L260 124" fill="none" stroke={c.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(350 160) rotate(-18)">
        <path d="M-60 -18 L20 -52 L20 52 L-60 18 Z" fill={c.p} />
        <rect x={-78} y={-20} width={24} height={40} rx={8} fill={c.ink} />
        <rect x={20} y={-56} width={12} height={112} rx={6} fill={c.s} />
        <path d="M-66 18 L-54 56 L-38 56 L-46 20 Z" fill={c.ink} />
      </g>
      <circle cx={400} cy={82} r={28} fill={c.s} />
      <text x={400} y={88} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={16} fill={c.ink}>
        +{20 + Math.floor(r() * 60)}%
      </text>
    </g>
  ),
}

export function parseGen(spec: string): { theme: ArtTheme; seed: number } | null {
  if (!spec.startsWith('gen:')) return null
  const [, theme, seed] = spec.split(':')
  if (!(theme in THEMES)) return { theme: 'marketing', seed: Number(seed) || 1 }
  return { theme: theme as ArtTheme, seed: Number(seed) || 1 }
}

export function CoverArt({ spec, className, label }: { spec: string; className?: string; label?: string }) {
  const id = useId().replace(/:/g, '')
  const parsed = parseGen(spec) ?? { theme: 'marketing' as ArtTheme, seed: 1 }
  const rand = seeded(parsed.seed * 9301 + 49297)
  const palette = PALETTES[parsed.seed % PALETTES.length]
  const blobX = 60 + rand() * 360
  const blobY = 40 + rand() * 240
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={label ?? 'Nümunə təsvir'}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.bg1} />
          <stop offset="1" stopColor={palette.bg2} />
        </linearGradient>
        <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#101828" floodOpacity={palette.dark ? 0.35 : 0.12} />
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <circle cx={blobX} cy={blobY} r={140} fill={palette.p} opacity={palette.dark ? 0.12 : 0.07} />
      <circle cx={W - blobX * 0.6} cy={H - blobY * 0.5} r={110} fill={palette.s} opacity={palette.dark ? 0.1 : 0.08} />
      {THEMES[parsed.theme](palette, rand, id)}
    </svg>
  )
}
