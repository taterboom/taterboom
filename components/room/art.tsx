// The furniture. Flat colour and a thick outline, the same hand as 44san.com, with the lights off.
const INK = "#0b0c1e"
const P = "/assets/projects"
const box = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }

// One stroke for each letter, like a bent glass tube. The two o's of Boom are the goggles.
const TATER = ["M4 8H64M34 8V104", "M120 48V104M120 76a26 28 0 1 1-52 0a26 28 0 1 1 52 0", "M146 22V86q0 18 18 18h4M132 48h34", "M180 76H232A26 28 0 1 0 224 97", "M250 48V104M250 74q2-26 28-25"]
const BOOM = ["M4 8V104H36a26 24.5 0 0 0 0-49H4M32 55a22 23.5 0 0 0 0-47H4", "M126 76a27 28 0 1 1-54 0a27 28 0 1 1 54 0M194 76a27 28 0 1 1-54 0a27 28 0 1 1 54 0M126 71q7-7 14 0", "M212 48V104M212 72a18 23 0 0 1 36 0V104M248 72a18 23 0 0 1 36 0V104"]

export function Neon() {
  const tube = (d: string[], cls: string) => <g className={`tube ${cls}`}><g className="back">{d.map((p) => <path key={p} d={p} />)}</g><g className="glow">{d.map((p) => <path key={p} d={p} />)}</g><g className="gas">{d.map((p) => <path key={p} d={p} />)}</g><g className="core">{d.map((p) => <path key={p} d={p} />)}</g></g>
  return (
    <svg className="neon-art" viewBox="-14 -12 412 252" aria-hidden="true">
      {tube(TATER, "tater")}
      <g transform="translate(92 122)">{tube(BOOM, "boom")}<path className="star" d="M202 34q2 13 15 15q-13 2-15 15q-2-13-15-15q13-2 15-15Z" /></g>
    </svg>
  )
}

export function Frame() {
  return (
    <svg className="frame-art" viewBox="0 0 800 470" preserveAspectRatio="none" aria-hidden="true">
      <path fillRule="evenodd" d="M4 4H796V446H4ZM26 26V424H774V26Z" fill="#7a5a86" {...box} />
      <path d="M12 12H788" stroke="#a582b0" strokeWidth="4" />
      <path d="M26 26V424H774V26Z" fill="none" {...box} />
      <path d="M-8 440H808V464H-8Z" fill="#94709f" {...box} />
    </svg>
  )
}
export function Curtain({ flip }: { flip?: boolean }) {
  return (
    <svg className={`curtain ${flip ? "right" : "left"}`} viewBox="0 0 120 440" preserveAspectRatio="none" aria-hidden="true">
      <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
        <path d="M0 0H112Q108 120 70 214Q52 258 58 300Q66 372 52 436Q26 444 0 436Z" fill="#c9527e" {...box} />
        <path d="M30 8Q34 130 22 214M66 8Q66 120 42 214M20 262Q26 350 18 430M38 262Q44 350 36 432" fill="none" stroke="#8f2f5b" strokeWidth="5" strokeLinecap="round" />
        <path d="M0 216Q40 226 74 208L68 252Q34 266 0 256Z" fill="#ffd95a" {...box} />
      </g>
    </svg>
  )
}

export function Shelf() {
  return (
    <svg className="shelf-art" viewBox="0 0 440 48" aria-hidden="true">
      <path d="M46 16V40L66 16M394 16V40L374 16" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M4 4H436V20H4Z" fill="#a9708a" {...box} /><path d="M12 9H428" stroke="#cf95ab" strokeWidth="3" />
    </svg>
  )
}
export const Things: Record<string, () => React.JSX.Element> = {
  BabyRun: () => (
    <svg viewBox="0 0 84 112" aria-hidden="true"><path d="M8 4H76V94Q76 108 60 108H8Z" fill="#78dca9" {...box} /><rect x="17" y="13" width="50" height="46" rx="4" fill="#23264f" stroke={INK} strokeWidth="3" /><image href={`${P}/babyrun-logo.png`} x="21" y="16" width="42" height="40" preserveAspectRatio="xMidYMid slice" />
      <path d="M26 70v18M17 79h18" stroke={INK} strokeWidth="8" /><circle cx="56" cy="84" r="5.5" fill="#ff8fb8" stroke={INK} strokeWidth="3" /><circle cx="67" cy="75" r="5.5" fill="#ff8fb8" stroke={INK} strokeWidth="3" /></svg>
  ),
  AwesomeExport: () => (
    <svg viewBox="0 0 84 112" aria-hidden="true"><path d="M14 96H70V108H14Z" fill="#fe6c31" {...box} /><path d="M36 84h12v12H36Z" fill="#c9c4dc" {...box} /><image href={`${P}/awesome-export-logo.png`} x="0" y="0" width="84" height="88" /></svg>
  ),
  "tab-controller": () => (
    <svg viewBox="0 0 92 112" aria-hidden="true"><path d="M6 38L20 26H88V94L74 108Z" fill="#a62a66" {...box} /><path d="M6 38H74V108H6Z" fill="#ff4f78" {...box} /><image href={`${P}/tab-controller-logo-128.png`} x="9" y="41" width="62" height="64" preserveAspectRatio="none" /></svg>
  ),
  CompositeX: () => (
    <svg viewBox="0 0 92 112" aria-hidden="true"><path d="M20 100L10 108M72 100L82 108" stroke={INK} strokeWidth="8" /><rect x="5" y="18" width="82" height="84" rx="4" fill="#ffd95a" {...box} /><rect x="14" y="27" width="64" height="66" fill="#131313" stroke={INK} strokeWidth="3" /><image href={`${P}/compositex-logo-128.png`} x="17" y="31" width="58" height="58" /></svg>
  ),
}

export function Monitor({ text }: { text: string }) {
  const shown = text.length > 25 ? "…" + text.slice(-24) : text
  return (
    <svg viewBox="0 0 330 260" aria-hidden="true">
      <path d="M134 190H196L206 226H124Z" fill="#8f8ab0" {...box} /><path d="M96 224H234V238H96Z" fill="#a8a3c6" {...box} />
      <rect x="14" y="6" width="302" height="190" rx="18" fill="#c9c4e0" {...box} /><path d="M30 16H300" stroke="#eeebfa" strokeWidth="5" strokeLinecap="round" />
      <rect className="screen" x="32" y="24" width="266" height="146" rx="9" {...box} />
      <image href={`${P}/prompt-snippets-logo-128.png`} x="136" y="36" width="58" height="58" />
      <rect x="48" y="112" width="234" height="40" rx="8" fill="#0b0c1e" stroke="#4752fd" strokeWidth="3" />
      <text className="typed" x="60" y="138">{shown || "/"}<tspan className="caret">▍</tspan></text>
      <circle cx="286" cy="183" r="4.5" fill="#55dfcc" stroke={INK} strokeWidth="2.5" />
      <path d="M30 236H272L286 256H16Z" fill="#a8a3c6" {...box} /><path d="M44 243H262M40 250H270" stroke={INK} strokeWidth="3" strokeDasharray="10 6" strokeLinecap="butt" />
    </svg>
  )
}

export function Boombox() {
  const speaker = (x: number) => <g key={x}><circle cx={x} cy="122" r="43" fill="#4b2f5e" {...box} /><g className="cone" style={{ transformOrigin: `${x}px 122px` }}><circle cx={x} cy="122" r="32" fill="#7d5a94" stroke={INK} strokeWidth="3" /><circle cx={x} cy="122" r="13" fill="#ffd95a" stroke={INK} strokeWidth="3.5" /></g></g>
  return (
    <svg viewBox="0 0 330 192" aria-hidden="true">
      <path d="M58 56V26Q58 12 72 12H258Q272 12 272 26V56" fill="none" stroke={INK} strokeWidth="20" /><path d="M58 56V26Q58 12 72 12H258Q272 12 272 26V56" fill="none" stroke="#c9c4e0" strokeWidth="11" />
      <path d="M286 52L318 4" stroke={INK} strokeWidth="6" strokeLinecap="round" /><circle cx="319" cy="5" r="5" fill="#ff8fb8" stroke={INK} strokeWidth="3" />
      <rect x="8" y="50" width="314" height="136" rx="20" fill="#ff8fb8" {...box} /><path d="M26 60H304" stroke="#ffd0e0" strokeWidth="5" strokeLinecap="round" />
      {speaker(64)}{speaker(266)}
      <rect x="116" y="70" width="98" height="24" rx="5" fill="#12142f" stroke={INK} strokeWidth="3.5" />
      <g className="bars" fill="#55dfcc">{Array.from({ length: 9 }, (_, i) => <rect key={i} x={122 + i * 10} y="75" width="6" height="14" style={{ animationDelay: `${(i * 137) % 400}ms` }} />)}</g>
      <rect x="116" y="100" width="98" height="58" rx="7" fill="#fff3f8" stroke={INK} strokeWidth="3.5" /><image href={`${P}/sing-along-nihongo-logo.png`} x="138" y="102" width="54" height="54" />
      <g stroke={INK} strokeWidth="3">{[118, 138, 158, 178, 198].map((x, i) => <rect key={x} x={x} y="164" width="15" height="13" rx="3" fill={i === 2 ? "#ffd95a" : "#fffdf7"} />)}</g>
    </svg>
  )
}

export function Lamp() {
  return (
    <svg viewBox="0 0 170 240" aria-hidden="true">
      <path d="M92 222L132 128L84 62" fill="none" stroke={INK} strokeWidth="15" strokeLinejoin="round" strokeLinecap="round" /><path d="M92 222L132 128L84 62" fill="none" stroke="#c9c4e0" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" /><circle cx="132" cy="128" r="9" fill="#ffd95a" stroke={INK} strokeWidth="4" />
      <path d="M50 234a42 18 0 0 1 84 0Z" fill="#55bfae" {...box} />
      <path className="bulb" d="M22 104a24 24 0 0 0 44-24Z" stroke={INK} strokeWidth="4" />
      <path d="M6 116Q8 48 66 34L100 56Q98 92 88 72Z" fill="#55dfcc" {...box} /><path d="M22 92Q30 58 64 46" fill="none" stroke="#c9fff6" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
