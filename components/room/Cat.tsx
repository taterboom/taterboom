// The TaterBoom cat from the logo, given a body, a tail, a mouth for each vowel and a screen in its goggles.
// Everything that moves is a class or a custom property set from outside; see room.css.
const HEAD = "M116.11 66.21c0-.13-.06-.26-.1-.4l-10.2-33A7.59 7.59 0 0 0 93 29.85l-9.16 9.88A40.52 40.52 0 0 0 78 39.3H65.55a41.28 41.28 0 0 0-5.81.42l-8.93-9.63A7.6 7.6 0 0 0 38 33l-9.26 29.94a40.26 40.26 0 0 0-3.68 16.85A33.25 33.25 0 0 0 58.31 113H85.2a33.25 33.25 0 0 0 33.25-33.25 40.49 40.49 0 0 0-2.34-13.54Z"
const GLASS = "M90.58 96.68h-1.65c-3.78-.08-5.54-2.12-7.76-4.7S76.08 86 70.87 86s-8 3.29-10.28 5.94-3.88 4.54-7.48 4.65h-2.35a107.41 107.41 0 0 1-16.11-1.37l-1.34-.2c-8.31-1.8-18.12-6.75-18.12-19.64 0-6.33 4.66-11.53 10.4-11.59h.18c3.17-.23 31.43-2.21 45.1-2.21 15 0 43.87 2.12 45.09 2.21h.19c5.73.06 10.39 5.26 10.39 11.59 0 10.32-6.09 17-18.12 19.72-.28 0-.7.09-1.23.18a108.9 108.9 0 0 1-16.6 1.4Z"
const RIM = "M70.87 64.57c14.79 0 43.65 2.11 44.87 2.2h.38c4.09 0 7.42 3.9 7.42 8.59 0 3.25 0 13.1-15.65 16.76l-1.15.17a106.05 106.05 0 0 1-16.15 1.37h-1.6c-2.25 0-3.2-.93-5.54-3.65s-6-7-12.58-7-10.19 4.21-12.56 7-3.19 3.53-5.29 3.6h-2.26a104.44 104.44 0 0 1-15.66-1.29l-1.27-.19c-10.38-2.38-15.64-8-15.64-16.75 0-4.7 3.33-8.55 7.43-8.59H26c1.26-.09 31-2.2 44.89-2.2m0-6c-14 0-42.93 2-45.32 2.22-7.38.08-13.36 6.59-13.36 14.59 0 12.44 8.21 19.92 20.62 22.68a120.94 120.94 0 0 0 17.95 1.6h2.45C62.7 99.33 62.92 89 70.87 89s8.19 10.42 18 10.62h1.72A121.57 121.57 0 0 0 108.94 98c12.69-2.88 20.6-10.25 20.6-22.68 0-8-6-14.51-13.36-14.59-2.37-.18-30.51-2.22-45.31-2.22Z"
const OUTLINE = "M98.52 27.41a7.58 7.58 0 0 1 7.29 5.36l8.61 27.89 1.76.13c7.38.08 13.36 6.59 13.36 14.59 0 10.73-5.9 17.68-15.66 21.23A33.24 33.24 0 0 1 85.2 113H58.31a33.23 33.23 0 0 1-28.24-15.7c-10.86-3.21-17.88-10.46-17.88-22 0-8 6-14.51 13.36-14.59l3.94-.28L38 33a7.6 7.6 0 0 1 12.83-2.93l8.93 9.63a41.28 41.28 0 0 1 5.81-.42H78a40.52 40.52 0 0 1 5.86.43L93 29.85a7.5 7.5 0 0 1 5.54-2.44m0-6a13.41 13.41 0 0 0-9.94 4.36l-7.11 7.67c-1.18-.09-2.35-.14-3.51-.14H65.55c-1.14 0-2.3.05-3.46.13L55.21 26a13.6 13.6 0 0 0-23 5.23L25 54.8c-10.4.4-18.78 9.52-18.78 20.58 0 12.75 7.27 22.5 20 27A39 39 0 0 0 58.31 119H85.2a39.41 39.41 0 0 0 32.71-17.58c11.39-4.85 17.63-14 17.63-26.08 0-10.27-7.22-18.86-16.58-20.36l-7.42-24a13.56 13.56 0 0 0-13-9.59Z"

// what the goggles show, one 7x6 picture for each eye
const EYES: Record<string, [string, string]> = {
  happy: ["...X...|..X.X..|.X...X.|X.....X|.......|.......", ""],
  sleep: [".......|.......|XXXXXXX|.......|.......|.......", ""],
  love: [".XX.XX.|XXXXXXX|XXXXXXX|.XXXXX.|..XXX..|...X...", ""],
  what: ["..XXX..|.X...X.|....X..|...X...|.......|...X...", ""],
  note: ["...XXXX|...X..X|...X..X|.XXX.XX|.XX..XX|.......", ""],
  wide: ["..XXX..|.X...X.|.X.X.X.|.X...X.|..XXX..|.......", ""],
  bang: ["X..X..X|.X.X.X.|..XXX..|.X.X.X.|X..X..X|.......", ""],
}
export type Face = keyof typeof EYES | ""

export function Eyes({ face }: { face: Face }) {
  if (!face) return null
  const rows = EYES[face][0].split("|")
  return (
    <g className="eyes" key={face}>
      {[42.5, 99.5].map((cx) => rows.map((row, y) => [...row].map((c, x) => c === "X" && <circle key={`${cx}-${x}-${y}`} cx={cx + (x - 3) * 3.7} cy={69.6 + y * 3.7 + Math.abs(cx - 71) * 0.02} r={1.62} />)))}
    </g>
  )
}

export default function Cat({ face, mic = false }: { face: Face; mic?: boolean }) {
  return (
    <svg className="cat-art" viewBox="-14 8 186 214" aria-hidden="true">
      <defs>
        <clipPath id="tb-head"><path d={HEAD} /></clipPath>
        <clipPath id="tb-glass"><path d={GLASS} /></clipPath>
        <clipPath id="tb-body"><path d="M46 100C34 128 22 158 24 188Q26 212 50 212H92Q116 212 118 188C120 158 108 128 96 100Z" /></clipPath>
        <linearGradient id="tb-lens" x1="27.6" y1="68" x2="124.2" y2="91.2" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#01a8df" /><stop offset=".12" stopColor="#02bcc7" /><stop offset=".34" stopColor="#03c8b8" /><stop offset="1" stopColor="#00a3e5" /></linearGradient>
      </defs>
      <g className="tail"><path d="M108 198C140 208 158 190 148 160" fill="none" stroke="#3e3a39" strokeWidth="21" strokeLinecap="round" /><path d="M108 198C140 208 158 190 148 160" fill="none" stroke="#c4c4c6" strokeWidth="10" strokeLinecap="round" /><path d="M150.5 173L149 163" stroke="#727171" strokeWidth="10" strokeLinecap="round" /></g>
      <g className="torso">
        <g clipPath="url(#tb-body)">
          <rect x="14" y="94" width="116" height="124" fill="#d3d3d3" />
          <path d="M14 94H46Q30 140 34 218H14Z" fill="#b5b5b6" />
          <ellipse cx="71" cy="172" rx="27" ry="42" fill="#fff" />
          <path d="M22 160h13M20 176h15M120 160h-13M122 176h-15" stroke="#727171" strokeWidth="7" strokeLinecap="round" />
        </g>
        <path d="M46 100C34 128 22 158 24 188Q26 212 50 212H92Q116 212 118 188C120 158 108 128 96 100" fill="none" stroke="#3e3a39" strokeWidth="6" strokeLinejoin="round" />
        {[53, 89].map((x) => <g key={x}><path d={`M${x - 14} 211a14 12 0 0 1 28 0Z`} fill="#fff" stroke="#3e3a39" strokeWidth="5.5" strokeLinejoin="round" /><path d={`M${x - 4} 209v-4M${x + 4} 209v-4`} stroke="#3e3a39" strokeWidth="2.6" strokeLinecap="round" /></g>)}
      </g>
      <g className="arm arm-l"><path d="M44 134Q36 152 46 168" fill="none" stroke="#3e3a39" strokeWidth="21" strokeLinecap="round" /><path d="M44 134Q36 152 46 168" fill="none" stroke="#d3d3d3" strokeWidth="10" strokeLinecap="round" /><circle cx="46" cy="168" r="5" fill="#fff" /></g>
      <g className="head">
        <path d={HEAD} fill="#d3d3d3" />
        <ellipse cx="71.76" cy="101.24" rx="45.25" ry="31.02" fill="#fff" clipPath="url(#tb-head)" />
        <path d="m41.86 34.44-2.15 7.66a1.27 1.27 0 0 0 1.54 1.58l10.81-2.75a1.27 1.27 0 0 0 .6-2.13l-5.55-5.69a3.12 3.12 0 0 0-5.25 1.33ZM101.46 34.45l2.15 7.65a1.28 1.28 0 0 1-1.54 1.59l-10.81-2.75a1.28 1.28 0 0 1-.6-2.13l5.55-5.7a3.13 3.13 0 0 1 5.25 1.34Z" fill="#3e3a39" />
        <path d={GLASS} fill="url(#tb-lens)" />
        <g clipPath="url(#tb-glass)">
          <rect className="lens-tint" x="8" y="58" width="126" height="44" />
          <g className="glint"><path d="M22 100L44 56H58L36 100ZM66 100L88 56H93L71 100Z" fill="#fff" opacity=".28" /></g>
          <Eyes face={face} />
        </g>
        <path d={RIM} fill="#fff" />
        <path d="M68.55 87.83h4.62a2.44 2.44 0 0 1 2.44 2.44A4.58 4.58 0 0 1 71 94.85h-.3a4.58 4.58 0 0 1-4.58-4.58 2.44 2.44 0 0 1 2.44-2.44Z" fill="#3e3a39" />
        <g className="lips" fill="none" stroke="#3e3a39" strokeWidth="4" strokeLinecap="round"><path d="M70.37 92.75a3.94 3.94 0 0 1-6.88 3.83" /><path d="M71.36 92.75a3.94 3.94 0 0 0 6.88 3.83" /></g>
        <g className="mouth"><ellipse cx="70.9" cy="103" rx="9" ry="8" fill="#7a2b3c" stroke="#3e3a39" strokeWidth="3" vectorEffect="non-scaling-stroke" /><ellipse cx="70.9" cy="107.5" rx="5" ry="3" fill="#ff8fb0" /></g>
        <path className="spark" d="M117.46 68.75h.1a12 12 0 0 1-12-12 12 12 0 0 1-12 12 12 12 0 0 1 11.86 12 12 12 0 0 1 12.04-12Z" fill="#ffe000" />
        <g clipPath="url(#tb-head)"><rect x="61.33" y="30.31" width="8.18" height="22.58" rx="4.09" fill="#727171" /><rect x="74.01" y="30.31" width="8.18" height="22.58" rx="4.09" fill="#727171" /></g>
        <path d={OUTLINE} fill="#3e3a39" />
      </g>
      <g className="arm arm-r">
        {mic && <g className="mic"><path d="M91 118L104 146" stroke="#3e3a39" strokeWidth="13" strokeLinecap="round" /><path d="M92 120L104 146" stroke="#ff8fb8" strokeWidth="6" strokeLinecap="round" /><circle cx="89" cy="113" r="9.5" fill="#e9e6f5" stroke="#3e3a39" strokeWidth="4.5" /><path d="M83 110l11 7M84 116l9-8" stroke="#8d88a5" strokeWidth="1.8" /></g>}
        <path d="M100 134Q112 150 100 146" fill="none" stroke="#3e3a39" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" /><path d="M100 134Q112 150 100 146" fill="none" stroke="#d3d3d3" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /><circle cx="100" cy="146" r="5" fill="#fff" />
      </g>
      <g className="zzz" fill="#bfe4ff" fontSize="20"><text x="122" y="42">z</text><text x="136" y="30">z</text></g>
    </svg>
  )
}
