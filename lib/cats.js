// @ts-nocheck
// Copied from 44san.com (home/cats.mjs there): the same three cats change the language on both sites. Do not edit here,
// copy it again when they change.
// The language switch: three cats on the wall at the top right, each says "meow" in its own language.
// English is an American Shorthair (silver tabby), 日本語 a 三毛猫 (calico), 中文 a 狸花猫 (Li Hua, the Chinese tabby).
// The cat of this page is awake and speaks; the others sleep until pointed at (langs.css, ui.js).
// The words are drawings (Mochiy Pop One, Resource Han Rounded; both SIL OFL), so no page has to load another language's font.
const INK = '#141414';
const HEAD = '<ellipse cx="32" cy="33" rx="25" ry="20.5"/>';
const POINTED = ['M11 29L10.5 7.5Q10.6 4.6 13 6L29 15.5Z', 'M53 29L53.5 7.5Q53.4 4.6 51 6L35 15.5Z'];
const WIDE = ['M9.5 29L9.5 11Q9.8 7.4 13 8.6L28 15.5Z', 'M54.5 29L54.5 11Q54.2 7.4 51 8.6L36 15.5Z'];      // a little lower and rounder
const cats = {
  en: { ears: WIDE, coat: '#d3d9e2', inner: '#f6c3cd', eye: '#ffb92e', nose: '#d9705f', paw: '#f7f8fa',
    marks: '<ellipse cx="32" cy="49" rx="16" ry="11" fill="#f7f8fa"/><path fill="none" stroke="#33353f" stroke-width="3.6" d="M20.5 23.5L24 14.5L32 21L40 14.5L43.5 23.5M32 10V14M5 31Q11 30.5 14.5 33M6 39.5Q9 36.5 13 38Q17 40 14 43.50M59 31Q53 30.5 49.5 33M58 39.5Q55 36.5 51 38Q47 40 50 43.5"/>' },
  ja: { ears: POINTED, coat: '#fffdf7', inner: '#ffb7d5', eye: '#ffe066', nose: '#ff6fb5', paw: '#fffdf7', left: '#f5953d', right: '#4a4350',
    marks: '<path fill="#f5953d" d="M0 0H31Q32 20 24 25Q14 31 0 27Z"/><path fill="#4a4350" d="M64 0H37Q36 17 43 22Q52 29 64 25Z"/>' },
  zh: { ears: POINTED, coat: '#d3a468', inner: '#f3c9b0', eye: '#b9dc5a', nose: '#b4523c', paw: '#f1d9ae',
    marks: '<ellipse cx="32" cy="49" rx="16" ry="11" fill="#f1d9ae"/><path fill="none" stroke="#4a3322" stroke-width="3" d="M32 11V22M25.5 12Q24 17 26.5 21.5M38.5 12Q40 17 37.5 21.5M6 33Q12 32 15 34.5M7 40Q12 38 16 39.5M58 33Q52 32 49 34.5M57 40Q52 38 48 39.5"/>' },
};
const cries = {      // [box, outline]
  en: ['4 23 313 65', 'M5 88Q5 86 5 83Q4 79 4 75Q4 70 4 64Q4 59 4 53Q4 47 4 41Q4 36 4 32Q4 28 4 26L21 25Q21 28 21 32Q24 29 27 27Q30 25 35 25Q40 25 44 28Q47 31 49 36Q56 25 67 25Q73 25 77 27Q81 30 83 34Q85 38 86 44Q87 49 87 55Q88 61 88 66Q88 72 88 77Q87 83 87 87H70Q70 85 70 81Q70 78 70 74Q70 70 70 67Q70 65 70 64Q70 58 70 53Q70 48 68 44Q67 41 64 41Q62 41 60 43Q58 46 56 50Q55 54 54 58Q54 62 54 66Q54 70 54 74Q54 78 54 81Q54 84 54 87H37Q37 79 37 73Q37 67 37 61Q36 51 35 46Q33 41 30 41Q27 41 25 45Q22 49 21 54Q21 62 21 71Q22 80 22 88ZM127 88Q117 88 110 84Q103 80 98 74Q94 67 94 58Q94 53 96 47Q98 41 102 36Q106 31 113 28Q119 25 128 25Q135 25 140 26Q145 28 148 30Q150 32 152 35Q154 38 154 40Q155 43 155 44Q155 54 147 59Q138 65 124 65Q120 65 117 64Q114 64 111 64Q113 69 118 71Q122 73 127 73Q134 73 139 71Q144 68 149 63L158 76Q154 79 150 82Q146 84 141 86Q135 88 127 88ZM129 40Q123 40 118 43Q114 46 112 51Q114 51 117 51Q119 52 122 52Q124 52 127 51Q130 51 132 50Q135 49 137 48Q139 47 139 45Q139 44 138 43Q137 42 135 41Q133 40 129 40ZM195 88Q187 88 181 86Q175 83 171 78Q167 74 165 68Q163 62 163 56Q163 49 166 43Q168 38 172 34Q176 29 182 27Q188 25 194 25Q201 25 207 27Q213 29 217 34Q222 38 224 44Q227 50 227 56Q227 72 218 80Q210 88 195 88ZM195 72Q202 72 206 68Q210 64 210 56Q210 49 206 45Q201 41 195 41Q190 41 187 43Q184 45 182 49Q180 52 180 56Q180 60 181 64Q183 68 186 70Q190 72 195 72ZM257 88Q248 88 243 75Q241 71 239 65Q238 60 236 54Q235 48 235 43Q234 38 234 34Q233 30 233 28L250 24Q251 46 253 58Q256 70 257 70Q258 70 259 67Q260 64 261 60Q262 55 264 50Q265 44 266 38Q264 31 264 27L281 26V27Q281 31 282 37Q282 42 283 48Q284 54 285 59Q286 64 287 67Q288 70 289 70Q289 70 290 68Q292 65 293 60Q294 56 296 49Q297 43 298 37Q300 30 300 23L317 27Q315 36 313 46Q311 55 308 63Q305 71 303 76Q297 88 289 88Q286 88 283 86Q279 85 276 80Q276 78 274 75Q274 72 273 69Q271 73 270 76Q265 88 257 88Z'],
  ja: ['7 6 259 82', 'M18 29 15 12Q19 11 24 10Q29 9 36 8Q42 7 49 7Q55 6 61 6Q68 6 74 7Q79 7 83 8L82 25Q78 24 73 24Q68 24 62 24Q54 24 46 24Q38 25 30 26Q23 27 18 29ZM7 75 7 58Q14 59 24 60Q33 61 43 61Q52 61 61 60Q70 60 78 58Q86 56 93 54L94 72Q84 75 71 77Q59 78 45 78Q35 78 25 78Q15 77 7 75ZM136 88Q132 83 128 77Q124 70 121 63Q117 56 114 49Q112 50 109 51Q106 53 104 54L96 41Q99 39 102 38Q106 36 109 34Q107 30 106 26Q105 22 105 19L119 14Q120 17 120 21Q121 24 122 28Q132 24 140 22Q148 20 153 19L158 19Q165 19 169 22Q173 26 173 32Q173 34 172 39Q170 44 166 50Q163 57 156 64L143 55Q147 52 150 48Q153 44 155 41Q156 38 156 36Q156 34 154 34Q153 34 151 35Q148 35 144 36Q141 37 137 39Q132 40 128 42Q131 50 134 57Q138 65 142 71Q146 77 150 81ZM182 55 178 38Q183 36 191 35Q198 34 206 33Q214 32 223 32Q232 32 240 32Q248 32 254 32Q261 32 266 33L264 51Q260 50 254 50Q248 49 241 49Q233 49 225 50Q216 50 208 51Q200 52 193 53Q186 54 182 55Z'],
  zh: ['5 -4 91 94', 'M47 90Q40 90 40 81V42Q40 34 49 34H86Q94 34 94 42V80Q94 89 87 89Q80 89 80 86L80 86H54L54 86Q54 90 47 90ZM54 72L54 73H60Q60 73 60 72V66L60 66H54L54 66ZM74 72L74 73H80Q80 73 80 72V66L80 66H74L74 66ZM11 72Q5 72 5 64V11Q5 3 13 3H28Q36 3 36 11V56Q36 64 28 64H18L18 64Q18 72 11 72ZM54 53L54 54H60Q60 54 60 53V47L60 47H54L54 47ZM74 53L74 54H80Q80 54 80 53V47L80 47H74L74 47ZM18 49L18 50H22Q23 50 23 49V17Q23 17 22 17H18L18 17ZM56 30Q49 30 49 22V20Q49 19 48 19H46Q38 19 38 12Q38 6 46 6H48Q49 6 49 5V4Q49 -4 56 -4Q62 -4 62 4V5Q62 6 63 6H72Q73 6 73 5V4Q73 -4 80 -4Q87 -4 87 4V5L87 6H88Q96 6 96 12Q96 19 88 19H87Q87 19 87 20V22Q87 30 80 30Q73 30 73 22V20Q73 19 72 19H63Q62 19 62 20V22Q62 30 56 30Z'],
};

export function catOn(k) {
  const c = cats[k], [left, right] = c.ears, id = 'wall-' + k;
  const eye = (x) => `<ellipse cx="${x}" cy="32" rx="5" ry="5.4" fill="${c.eye}" stroke-width="2"/><ellipse cx="${x}" cy="32" rx="2.2" ry="3.8" fill="${INK}" stroke="none"/><circle cx="${x + 1.2}" cy="30" r="1.2" fill="#fff" stroke="none"/>`;
  const inner = (x, d) => `<path transform="translate(${x} 15) scale(.55) translate(${-x} -15)" fill="${c.inner}" stroke="none" d="${d}"/>`;
  return `<svg class="cat" viewBox="0 0 64 60" aria-hidden="true"><defs><clipPath id="${id}"><path d="M-9-9H73V50H-9Z"/></clipPath><clipPath id="${id}-head">${HEAD}</clipPath></defs>`
    + `<g clip-path="url(#${id})"><g class="hd" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g class="edge" stroke-width="8"><path d="${left}${right}"/>${HEAD}</g>`
    + `<path fill="${c.left ?? c.coat}" d="${left}"/><path fill="${c.right ?? c.coat}" d="${right}"/>${inner(15, left)}${inner(49, right)}`
    + `<g fill="${c.coat}">${HEAD}</g><g clip-path="url(#${id}-head)" stroke="none">${c.marks}</g><g fill="none">${HEAD}</g>`
    + `<g class="up">${eye(21.5)}${eye(42.5)}</g><path class="shut" fill="none" stroke-width="2.6" d="M16.5 33Q21.5 37.5 26.5 33M37.5 33Q42.5 37.5 47.5 33"/>`
    + `<path class="mouth" fill="#e8455a" stroke-width="2.2" d="M27 41.5Q32 43.5 37 41.5Q37 49 32 49Q27 49 27 41.5Z"/><path class="lips" fill="none" stroke-width="2.2" d="M26.5 41Q29.5 44 32 40.5Q34.5 44 37.5 41"/><path fill="${c.nose}" stroke="none" d="M29.3 37.2H34.7L32 40.8Z"/></g></g>`
    + `<g class="paws" fill="${c.paw}" stroke="${INK}" stroke-width="2.6"><rect x="9" y="45" width="13" height="11" rx="5.5"/><rect x="42" y="45" width="13" height="11" rx="5.5"/></g></svg>`
    + `<svg class="cry" viewBox="${cries[k][0]}" aria-hidden="true"><path d="${cries[k][1]}"/></svg>`;
}
