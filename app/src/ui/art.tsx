import type { Badge } from '../engine/achievements'

const HUE = { blue: ['#3B82F6', '#1E3A8A'], violet: ['#A855F7', '#581C87'], emerald: ['#10B981', '#065F46'], amber: ['#FBBF24', '#92400E'], cyan: ['#22D3EE', '#155E75'], coral: ['#F87171', '#991B1B'] }
/** Badge berbentuk gerbang, seperti logo */
export function BadgeArt({ b, on, size = 84 }: { b: Badge; on: boolean; size?: number }) {
  const [a, z] = on ? HUE[b.hue] : ['var(--line)', 'var(--sunk)'], ink = on ? '#fff' : 'var(--mute)'
  return (
    <svg width={size} height={size} viewBox="0 0 84 84" fill="none" aria-hidden="true">
      <path d="M12 76V38a30 30 0 0 1 60 0v38Z" fill={z} stroke={a} strokeWidth="5" strokeLinejoin="round" />
      <path d="M22 76V40a20 20 0 0 1 40 0v36" stroke={a} strokeWidth="2.5" opacity=".6" />
      <path d="M6 76h72" stroke={a} strokeWidth="5" strokeLinecap="round" />
      {b.mark === 'step' ? <path d="M30 62h8v-8h8v-8h8" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        : <text x="42" y="58" textAnchor="middle" fill={ink} fontWeight="800" fontSize={b.mark.length > 2 ? 17 : 24}>{b.mark}</text>}
      {on && <path d="m42 22 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8Z" fill={ink} />}
    </svg>
  )
}

const AV: [string, string, string][] = [['#1E3A8A', '#60A5FA', 'M0 48a24 24 0 0 1 48 0Z'], ['#065F46', '#34D399', 'M0 48V24l24-24 24 24v24Z'], ['#581C87', '#C084FC', 'M24 0a24 24 0 0 0 0 48Z'], ['#92400E', '#FBBF24', 'M0 0h48L0 48Z'], ['#155E75', '#22D3EE', 'M0 16h48v16H0Z'], ['#991B1B', '#F87171', 'M48 0a48 48 0 0 1-48 48V0Z']]
export const AVATARS = AV.length
export function Avatar({ i, name, size = 48 }: { i: number; name: string; size?: number }) {
  const [bg, fg, d] = AV[i % AV.length]
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ borderRadius: '30%' }} aria-hidden="true">
      <path d="M0 0h48v48H0Z" fill={bg} /><path d={d} fill={fg} opacity=".45" />
      <text x="24" y="32" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">{(name.trim()[0] ?? 'S').toUpperCase()}</text>
    </svg>
  )
}

/** Ilustrasi onboarding: meja belajar di depan tiga gerbang */
export const StudyArt = () => (
  <svg viewBox="0 0 440 340" width="100%" style={{ maxWidth: 460, maxHeight: '58vh' }} fill="none" aria-hidden="true">
    <path d="M70 300V170a150 150 0 0 1 300 0v130" stroke="#3B82F6" strokeWidth="18" />
    <path d="M112 300V172a108 108 0 0 1 216 0v128" stroke="#A855F7" strokeWidth="18" />
    <path d="M154 300V174a66 66 0 0 1 132 0v126Z" fill="#12324A" stroke="#10B981" strokeWidth="18" />
    <circle cx="220" cy="172" r="26" fill="#FBBF24" />
    <path d="M168 226h104v74H168z" fill="#0F172A" opacity=".55" />
    <path d="M20 300h400" stroke="#334766" strokeWidth="8" strokeLinecap="round" />
    <path d="M150 262q35-16 70 0 35-16 70 0v32q-35-14-70 2-35-16-70-2Z" fill="#fff" /><path d="M220 262v34" stroke="#94A7C6" strokeWidth="3" />
    <path d="M164 268q24-8 44 1M164 278q24-8 44 1M232 269q22-9 44-1M232 279q22-9 44-1" stroke="#94A7C6" strokeWidth="3" strokeLinecap="round" />
    <g transform="translate(300 206) scale(1.18)"><path d="M14 80V40a26 26 0 0 1 52 0v40Z" fill="#3B82F6" /><path d="M22 80V44a18 18 0 0 1 36 0v36Z" fill="#EAF6FF" /><circle cx="32" cy="44" r="4.4" fill="#0F172A" /><circle cx="48" cy="44" r="4.4" fill="#0F172A" /><path d="M35 54q5 4 10 0" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" /><path d="M12 22 40 10l28 12-28 12Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" /><path d="M62 25v13" stroke="#FBBF24" strokeWidth="3" /><circle cx="62" cy="41" r="3.4" fill="#FBBF24" /></g>
    <path d="M36 296v-44h40v44Z" fill="#22D3EE" /><path d="M44 252l-6-34M56 252v-44M68 252l8-36" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
    <path d="M84 296v-14h62v14ZM92 282v-14h50v14Z" fill="#F87171" /><path d="M92 268h50v14H92z" fill="#3B82F6" />
  </svg>
)
