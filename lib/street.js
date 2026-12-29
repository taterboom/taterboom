// @ts-nocheck
// Copied from 44san.com (home/street.js there), so the window shows the real street. Do not edit here:
// copy it again when the street changes, and keep the lines marked with `hour`.
// The street: what is drawn where. World units; the ground the cat walks on is y = 448, buildings stand on y = 436.
// Everything that never moves is baked into chunks by game.js, already tinted for its time of day,
// because time passes with distance. Moving parts are in `alive`, drawn each frame.
export const Street = (() => {
const INK = '#141414', BASE = 436, GY = 448, W = 7900;
let c = null, seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jit = (a) => (rnd() - .5) * 2 * a;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ---------- colour and time ---------- */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cache = new Map();
const rgb = (h) => { let v = cache.get(h); if (!v) cache.set(h, v = hex(h)); return v; };
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join()})`; };
//       at    sky top    sky low    far hill   near hill  roofs a    roofs b    tint      amount light
const TIMES = [
  [0,    '#a9dcec', '#ffe6bf', '#c5e0c4', '#a3d0a9', '#f6dcc0', '#eec6a6', '#ffb070', .10, 0],
  [.2,   '#86d0ef', '#def3ee', '#b2deaf', '#8fce96', '#f7e6d3', '#ecd0b9', '#ffd9a0', .03, 0],
  [.42,  '#74c8ef', '#d6f1f3', '#a9dba6', '#85c88c', '#f6e6d6', '#e9cfbd', '#ffe0b0', .02, 0],
  [.5,   '#a3bfe6', '#ffe3b4', '#bfc797', '#9fb283', '#f3cfb0', '#e2b19b', '#ffa860', .12, .05],
  [.57,  '#ee9a88', '#ffdf9c', '#d9a58d', '#bd8583', '#e9a98a', '#d58c7c', '#ff7a3c', .22, .25],
  [.70,  '#6a5aa6', '#f7a184', '#9a739f', '#77588f', '#8d6594', '#744f84', '#6a3a86', .34, .8],
  [.82,  '#262e66', '#6b62a4', '#454681', '#363970', '#3f417a', '#333567', '#2b2c78', .4, 1],
  [1,    '#161d48', '#35437f', '#2b3468', '#222a59', '#2a3264', '#212852', '#1d2566', .44, 1],
];
function time(t) {
  let i = 0;
  while (i < TIMES.length - 2 && t > TIMES[i + 1][0]) i++;
  const a = TIMES[i], b = TIMES[i + 1], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  return { col: [1, 2, 3, 4, 5, 6, 7].map((n) => mix(a[n], b[n], k)), tint: [a[7], b[7], k], amount: lerp(a[8], b[8], k), light: lerp(a[9], b[9], k) };
}
let hour = null;            // taterboom.com: one time of day for the whole street, instead of time passing with distance
const at = (x) => time(hour ?? clamp(x / W, 0, 1));
// A colour as it looks at x: what baking does to the scenery, for the things that move.
const seen = new Map(), FRONT = .46;   // hour: .8 on 44san.com. Seen from a dark room, the shops keep more of their colour
function tc(h, x) {
  const key = h + (x / 60 | 0);
  let v = seen.get(key);
  if (!v) {
    const m = at(x), p = rgb(h), a = rgb(m.tint[0]), b = rgb(m.tint[1]);
    v = `rgb(${p.map((q, i) => Math.round(lerp(q, lerp(a[i], b[i], m.tint[2]), m.amount * FRONT))).join()})`;
    if (seen.size > 6000) seen.clear();
    seen.set(key, v);
  }
  return v;
}

/* ---------- a slightly unsteady pen ---------- */
function trace(pts, closed = true, wob = .9) {
  c.beginPath();
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n], len = Math.hypot(x1 - x0, y1 - y0) || 1, k = Math.max(1, Math.round(len / 44));
    if (!i) c.moveTo(x0, y0);
    for (let s = 1; s <= k; s++) {
      const e = s === k && (closed || i === n - 2) && !(i < n - 1) ? 0 : wob, u = s / k;
      const o = s === k ? 0 : jit(e);
      c.lineTo(lerp(x0, x1, u) - (y1 - y0) / len * o, lerp(y0, y1, u) + (x1 - x0) / len * o);
    }
  }
  if (closed) c.closePath();
}
let ink = INK, pen = 3.8;
function put(fill, w = pen, col = ink) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (w) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
}
const poly = (fill, pts, w, col) => { trace(pts); put(fill, w, col); };
const rect = (fill, x, y, w, h, lw, col) => poly(fill, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lw, col);
function rr(fill, x, y, w, h, r, lw, col) { c.beginPath(); c.roundRect(x, y, w, h, r); put(fill, lw, col); }
function oval(fill, x, y, rx, ry = rx, lw, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); put(fill, lw, col); }
const line = (pts, w = pen, col = ink) => { trace(pts, false); put(null, w, col); };
function curve(d, fill, w = pen, col = ink) { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); } }
const shade = (x, y, w, h, a = .13) => { c.fillStyle = `rgba(20,20,40,${a})`; c.fillRect(x, y, w, h); };
function text(s, x, y, size, fill = ink, align = 'center', rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.font = `${size}px "Yusei Magic", sans-serif`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, 0, 0);
  c.restore();
}
const move = (x, y, f, rot = 0, s = 1) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1) c.scale(s, s); f(); c.restore(); };

/* ---------- pieces used by several places ---------- */
function awning(x, y, w, h, a, b, n = 8) {
  const s = w / n;
  for (let i = 0; i < n; i++) {
    c.beginPath();
    const X = x + i * s, k = 8;
    c.moveTo(X + (i ? 0 : k), y); c.lineTo(X + s - (i === n - 1 ? k : 0), y); c.lineTo(X + s, y + h);
    c.arc(X + s / 2, y + h, s / 2, 0, Math.PI); c.closePath();
    put(i % 2 ? b : a, 3.2);
  }
  line([[x + 8, y], [x + w - 8, y]], 4.4);
}
function pot(x, y, col = '#d98255', leaf = '#6cbf74', s = 1) {
  move(x, y, () => {
    for (const [a, b, r] of [[-9, -34, 11], [9, -36, 12], [0, -46, 12]]) oval(leaf, a, b, r, r, 3);
    poly(col, [[-15, -26], [15, -26], [11, 0], [-11, 0]], 3.2);
    line([[-17, -26], [17, -26]], 4);
  }, 0, s);
}
function plate(x, y, words, col, fg = '#fffdf7') {     // the little board a shop hangs on its door
  line([[x - 13, y], [x, y - 13], [x + 13, y]], 2.2);
  rect(col, x - 25, y, 50, 21, 2.8);
  text(words, x, y + 15.5, 14, fg);
}
const closed = (x, y) => plate(x, y, '準備中', '#fffdf7', INK);
const open = (x, y) => plate(x, y, '営業中', '#e8455a');
function windowPane(x, y, w, h, fill = '#cdeaf4', bars = 1) {
  rect(fill, x, y, w, h, 3.4);
  c.save(); c.beginPath(); c.rect(x + 2, y + 2, w - 4, h - 4); c.clip();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x + w * .12, y + h); c.lineTo(x + w * .5, y); c.lineTo(x + w * .68, y); c.lineTo(x + w * .3, y + h); c.fill();
  c.restore();
  for (let i = 1; i <= bars; i++) line([[x + w * i / (bars + 1), y], [x + w * i / (bars + 1), y + h]], 3);
}
function tree(x, h, r, leaf, dark, trunk = '#a9714f') {
  poly(trunk, [[x - 9, BASE + 4], [x - 6, BASE - h * .5], [x + 6, BASE - h * .5], [x + 10, BASE + 4]], 3.4);
  line([[x, BASE - h * .42], [x + r * .34, BASE - h * .62]], 5);
  const blobs = [[-r * .55, -h * .62, r * .62], [r * .55, -h * .6, r * .62], [0, -h * .9, r * .72], [-r * .1, -h * .6, r * .6]];
  c.beginPath(); for (const [a, b, q] of blobs) { c.moveTo(x + a + q, BASE + b); c.arc(x + a, BASE + b, q, 0, 7); }
  c.lineWidth = 7.4; c.strokeStyle = ink; c.stroke(); c.fillStyle = leaf; c.fill();
  c.save(); c.clip();
  c.fillStyle = dark; for (const [a, b, q] of blobs.slice(0, 2)) { c.beginPath(); c.ellipse(x + a + q * .1, BASE + b + q * .95, q * .95, q * .42, 0, 0, 7); c.fill(); }
  c.restore();
  for (let i = 0; i < 6; i++) { const [a, b, q] = blobs[i % 4], X = x + a + jit(q * .55), Y = BASE + b + jit(q * .5) - q * .1; c.beginPath(); c.arc(X, Y, 6, .3, 2.6); put(null, 2.4); }
}
function lamp(x) {
  line([[x, BASE + 6], [x, BASE - 172]], 6.5); line([[x, BASE - 172], [x + 22, BASE - 186], [x + 38, BASE - 184]], 5);
  rect('#6d7a8c', x - 9, BASE - 16, 18, 22, 3.2);
  poly('#6d7a8c', [[x + 26, BASE - 188], [x + 52, BASE - 188], [x + 60, BASE - 172], [x + 18, BASE - 172]], 3.2);
}
function lampLit(x, k) {
  c.fillStyle = `rgba(255,226,120,${.24 * k})`; c.beginPath(); c.moveTo(x + 18, BASE - 170); c.lineTo(x + 60, BASE - 170); c.lineTo(x + 118, GY + 10); c.lineTo(x - 40, GY + 10); c.fill();
  c.globalAlpha = k; oval('#fff0a8', x + 39, BASE - 169, 17, 6, 3); c.globalAlpha = 1;
}

/* ---------- the eight places. x is the centre, the door is where the cat goes in ---------- */
const places = {
  asakafe: {
    x: 890, door: 84, w: 350, top: 300,
    draw() {
      rect('#fff3e2', -160, -196, 320, 196); shade(-158, -150, 316, 18, .1);
      rect('#e88fb4', -160, -32, 320, 32); for (let x = -140; x < 160; x += 40) line([[x, -30], [x, -3]], 2);
      windowPane(-144, -140, 176, 100, '#ffe9b8', 0);
      c.save(); c.beginPath(); c.rect(-142, -138, 172, 96); c.clip();
      line([[-144, -72], [40, -72]], 3); for (const [x, q] of [[-118, '#ffb7d5'], [-82, '#fffdf7'], [-46, '#c98a5a']]) { poly(q, [[x - 14, -73], [x - 11, -92], [x + 11, -92], [x + 14, -73]], 2.8); oval('#e8455a', x, -96, 4.5, 4.5, 2.4); }
      for (const x of [-104, -52, 2]) { line([[x, -140], [x, -124]], 2.4); poly('#e88fb4', [[x - 11, -114], [x - 5, -125], [x + 5, -125], [x + 11, -114]], 2.6); }
      curve('M-8-73v-22h26v22M18-90h8v12h-8', '#8fd0ee', 2.8);
      c.restore();
      rect('#b96a48', 48, -126, 74, 126); rect('#ffe9b8', 58, -114, 54, 58, 3); oval('#ffe066', 110, -44, 4.5, 4.5, 2.6);
      closed(85, -100);
      awning(-158, -176, 316, 26, '#ff9fc6', '#fffdf7', 11);
      rect('#e88fb4', -172, -212, 344, 20);
      poly('#ffb7d5', [[-154, -276], [44, -280], [44, -212], [-154, -212]]); text('asakafe', -55, -239, 40); text('朝カフェ', -55, -219, 16);
      // the cup on the roof has ears
      curve('M69-278l6-26 18 18m26 0 18-18 6 26', '#fffdf7'); curve('M144-262c34-14 38 30-4 30', null, 13); curve('M144-262c34-14 38 30-4 30', null, 6, '#fffdf7');
      curve('M62-280q2 68 44 68t44-68z', '#fffdf7'); oval('#b9784a', 106, -280, 44, 9);
      oval(INK, 93, -248, 3.4, 4.6, 0); oval(INK, 119, -248, 3.4, 4.6, 0); curve('M100-241q3 5 6 0q3 5 6 0', null, 2.8);
      pot(140, 4, '#e88fb4');
      // table and chair outside
      line([[-206, 4], [-206, -44]], 5); line([[-222, 5], [-190, 5]], 5); rect('#fffdf7', -238, -50, 64, 8); curve('M-216-51v-13h18v13', '#ffb7d5', 3);
      line([[-262, 6], [-258, -26], [-236, -26], [-238, 6]], 4); line([[-258, -26], [-264, -62]], 4);
    },
    lit(k) { c.globalAlpha = k; },
    alive(a, t, x) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const u = (t * .32 + i / n) % 1, X = 106 + (i - 1) * 16 + Math.sin(u * 7 + i) * 6, Y = -290 - u * (50 + a * 34);
        c.globalAlpha = Math.sin(u * Math.PI) * (.5 + a * .5);
        c.lineWidth = 6; c.strokeStyle = tc('#fffdf7', x); c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X - 9, Y - 8, X + 9, Y - 14, X, Y - 24); c.stroke();
      }
      c.globalAlpha = 1;
    },
  },

  naninani: {
    x: 1760, door: 96, w: 340, top: 330,
    draw() {
      rect('#f4f8d8', -150, -160, 300, 160); shade(-148, -158, 296, 14);
      poly('#a9c95a', [[-176, -154], [-106, -250], [112, -250], [178, -154]]); shade(-150, -166, 300, 9, .12);
      for (const [x, y] of [[-96, -212], [-40, -190], [22, -216], [76, -186], [-118, -176]]) line([[x, y], [x + 24, y]], 2.4);
      rect('#e88a66', -138, -272, 26, 44); rect('#e88a66', -143, -278, 36, 9);
      rect('#8b6bd0', 60, -118, 70, 118); rect('#e3f0a0', 72, -106, 46, 40, 3); oval('#ffe066', 118, -48, 4.5, 4.5, 2.6); closed(95, -98);
      // through the window: a screen with a class on it
      rect('#fffdf7', -134, -140, 172, 104, 3.8); rect('#5a8f76', -128, -134, 160, 92, 3);
      line([[-48, -140], [-48, -36]], 3.4); rect('#fffdf7', -142, -38, 188, 9, 3.4);
      poly('#e3f0a0', [[-26, -322], [122, -326], [122, -262], [62, -262], [46, -244], [40, -262], [-26, -262]]);
      text('naninani', 48, -291, 34); text('なになに', 48, -271, 16);
      pot(-168, 4, '#d98255'); pot(38, 4, '#8b6bd0', '#a9c95a', .8);
      rect('#e8455a', 146, -104, 20, 28, 3); line([[149, -92], [163, -92]], 2.4);
    },
    alive(a, t, x) {
      // the caption bar writes itself when somebody is listening
      const col = tc('#fffdf7', x), n = a > .3 ? (t * 5) % 11 : 4;
      c.fillStyle = col; c.strokeStyle = tc(INK, x);
      c.beginPath(); c.ellipse(-94, -104, 13, 13, 0, 0, 7); c.fill(); c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.moveTo(-116, -72); c.quadraticCurveTo(-94, -102, -72, -72); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = tc('#ffe066', x);
      for (let r = 0; r < 3; r++) { const w = clamp((n - r * 3) / 3, 0, 1) * [52, 40, 58][r]; if (w > 1) c.fillRect(-34, -118 + r * 20, w, 8); }
    },
  },

  pitch: {
    x: 2650, door: -6, w: 340, top: 340,
    draw() {
      // the lab: a dome with a dish, and a front that is one big screen
      line([[-88, -210], [-88, -262]], 5); curve('M-128-282q8 40 52 34l-34-54q-12 4-18 20z', '#fffdf7'); line([[-100, -276], [-122, -306]], 3.6); oval('#e8455a', -124, -309, 6, 6, 3);
      curve('M-60-206a96 92 0 0 1 192 0z', '#7cc0ef'); curve('M-18-206q2-60 40-90M88-206q-4-60-44-90', null, 2.6); curve('M-40-226q20-52 60-60', null, 5, '#fffdf7');
      rect('#dff1fb', -160, -208, 320, 208); shade(-158, -206, 316, 12);
      rect('#4f9edb', -160, -26, 320, 26);
      rect('#fffdf7', -172, -222, 344, 18);
      rect('#21456b', -142, -190, 284, 62, 4.4);
      rect('#1f6fae', -40, -112, 68, 112); rect('#a8d8f8', -30, -102, 48, 50, 3); oval('#ffe066', 18, -46, 4.5, 4.5, 2.6); open(-6, -94);
      windowPane(-140, -112, 76, 62); windowPane(54, -112, 84, 62);
      poly('#a8d8f8', [[-18, -296], [152, -300], [152, -230], [-18, -230]]); text('Pitch Lab', 67, -262, 35); text('音調ラボ', 67, -239, 17);
      pot(-150, 4, '#1f6fae');
      line([[176, 6], [176, -120]], 5); line([[208, 6], [208, -120]], 5); line([[240, 6], [240, -120]], 5); line([[166, 7], [250, 7]], 6); line([[166, -120], [250, -120]], 6);
    },
    alive(a, t, x) {
      // three balls ride up and down their poles; the screen shows the line between them
      const ys = [0, 1, 2].map((i) => -58 + Math.sin(t * 2.6 - i * 1.25) * (8 + a * 38));
      c.lineWidth = 5; c.strokeStyle = tc('#ffe066', x); c.beginPath();
      for (let i = 0; i <= 40; i++) { const u = i / 40, y = -159 + Math.sin(t * 2.6 - u * 9) * (3 + a * 19); i ? c.lineTo(-128 + u * 256, y) : c.moveTo(-128, y); }
      c.stroke();
      ys.forEach((y, i) => { c.fillStyle = tc(['#ffb7d5', '#ffe066', '#a8e6b0'][i], x); c.strokeStyle = tc(INK, x); c.lineWidth = 3.6; c.beginPath(); c.arc(176 + i * 32, y, 13, 0, 7); c.fill(); c.stroke(); });
    },
  },

  openkiku: {
    x: 3500, door: 0, w: 380, top: 330,
    draw() {
      // a cassette the size of a shop, wearing headphones
      curve('M-172-130v-40c0-88 72-146 172-146s172 58 172 146v40', null, 30); curve('M-172-130v-40c0-88 72-146 172-146s172 58 172 146v40', null, 21, '#ffdc50');
      curve('M-140-228q34-54 92-64', null, 4, '#fffdf7');
      rr('#ff8f80', -168, -232, 336, 232, 18, 4.4);
      c.save(); c.beginPath(); c.roundRect(-166, -230, 332, 228, 16); c.clip(); shade(-168, -20, 336, 20, .12); c.restore();
      rr('#fff3d6', -142, -212, 284, 128, 10, 4);
      text('openkiku', 0, -178, 36); line([[-126, -168], [126, -168]], 3);
      rr('#4d4656', -92, -156, 184, 54, 27, 4);
      c.fillStyle = '#ffbf33'; c.fillRect(-140, -97, 280, 9); text('聴く', 113, -106, 15);
      poly('#d8584f', [[-86, 0], [-70, -70], [70, -70], [86, 0]]); rect('#7a2f35', -34, -62, 68, 62); rect('#ffc9c2', -26, -54, 52, 34, 2.8); open(0, -48);
      for (const [x, y] of [[-154, -218], [154, -218], [-154, -14], [154, -14]]) { oval('#fffdf7', x, y, 6, 6, 2.6); line([[x - 3, y - 3], [x + 3, y + 3]], 2); }
      for (const x of [-190, 190]) { rr('#3b3949', x - 22, -178, 44, 92, 20, 4.2); rr('#ffd33a', x + (x < 0 ? -30 : 12), -164, 18, 64, 9, 3.6); }
      pot(-128, 4, '#fff3d6'); pot(128, 4, '#fff3d6');
    },
    alive(a, t, x) {
      for (const X of [-62, 62]) {
        c.save(); c.translate(X, -129); c.rotate(t * (.5 + a * 3.4));
        c.fillStyle = tc('#fffdf7', x); c.strokeStyle = tc(INK, x); c.lineWidth = 3.2; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.stroke();
        for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 18); c.stroke(); }
        c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = tc(INK, x); c.fill(); c.restore();
      }
      if (a > .02) for (let i = 0; i < 3; i++) {
        const u = (t * .4 + i / 3) % 1; c.globalAlpha = a * Math.sin(u * Math.PI);
        note(214 + Math.sin(u * 5 + i) * 12 - (i % 2) * 420, -170 - u * 110, tc(INK, x));
      }
      c.globalAlpha = 1;
    },
  },

  hiraishin: {
    x: 4390, door: 178, w: 470, top: 390, wheel: [-66, -216, 142],
    draw() {
      const [X, Y] = this.wheel;
      poly('#8c97a8', [[X - 10, Y], [X + 10, Y], [X + 96, 4], [X + 74, 4]]); poly('#a9b3c1', [[X - 10, Y], [X + 10, Y], [X - 74, 4], [X - 96, 4]]);
      line([[X - 54, -74], [X + 54, -74]], 6);
      rect('#d9c7a5', -236, -10, 476, 14);
      // ticket booth
      rect('#fffbe6', 132, -120, 92, 120); awning(122, -140, 112, 20, '#ffd22e', '#fffdf7', 6);
      rect('#e07a2c', 144, -92, 68, 92, 3.6); rect('#ffe9a8', 153, -84, 50, 40, 3); open(178, -78);
      poly('#ffe066', [[104, -206], [252, -210], [252, -148], [104, -148]]); text('hiraishin', 178, -178, 32); text('飛雷神', 178, -156, 16);
      for (const x of [-218, -176]) { line([[x, 6], [x, -34]], 5); } line([[-234, -28], [-160, -28]], 5);
    },
    alive(a, t, x) {
      const [X, Y, R] = this.wheel, L = at(x).light; this.turn = (this.turn ?? 0) + .004 + a * .017;
      c.save(); c.translate(X, Y); c.strokeStyle = tc(INK, x);
      c.lineWidth = 15; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.lineWidth = 8; c.strokeStyle = tc('#ff6d50', x); c.stroke();
      c.strokeStyle = tc(INK, x); c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, R * .62, 0, 7); c.stroke();
      const spots = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const g = this.turn + i * Math.PI / 4; return [Math.cos(g) * R, Math.sin(g) * R]; });
      c.beginPath(); for (const [p, q] of spots) { c.moveTo(0, 0); c.lineTo(p, q); } c.lineWidth = 4; c.stroke();
      const cols = ['#ffb7d5', '#a8d8f8', '#ffe066', '#a8e6b0', '#cfc2f5', '#ffc38b', '#e3f0a0', '#fffdf7'];
      spots.forEach(([p, q], i) => {
        c.save(); c.translate(p, q); c.rotate(Math.sin(t * 2 + i) * .07);
        c.fillStyle = tc(cols[i], x); c.lineWidth = 3.4; c.beginPath(); c.roundRect(-18, 2, 36, 32, [15, 15, 7, 7]); c.fill(); c.stroke();
        c.fillStyle = L > .1 ? '#ffe9a0' : tc('#dff3fa', x); c.beginPath(); c.roundRect(-11, 9, 22, 11, 3); c.fill(); c.lineWidth = 2.4; c.stroke();
        c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = tc(INK, x); c.fill(); c.restore();
      });
      const s = 1 + a * .12 * Math.abs(Math.sin(t * 5)); c.scale(s, s);
      c.fillStyle = tc('#fff4cc', x); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 37, 0, 7); c.fill(); c.stroke();
      c.fillStyle = a > .5 ? '#ffe22f' : tc('#ffe22f', x); c.beginPath(); c.moveTo(10, -32); c.lineTo(-17, 4); c.lineTo(-3, 6); c.lineTo(-12, 33); c.lineTo(18, -5); c.lineTo(3, -7); c.closePath(); c.fill(); c.stroke();
      c.restore();
    },
  },

  kikusu: {
    x: 5310, door: 4, w: 380, top: 350,
    draw() {
      rect('#ffb877', -176, -214, 352, 214); shade(-174, -128, 348, 16, .14);
      for (const x of [-150, 150]) { rect('#f0955a', x - 16, -238, 32, 238); }
      poly('#f0955a', [[-176, -214], [-120, -236], [0, -262], [120, -236], [176, -214]]);
      // marquee
      rect('#5a3140', -128, -178, 256, 60, 4.4); rect('#fff3d6', -112, -166, 224, 37, 3.2); text('kikusu  きくす', 0, -139, 27);
      rect('#5a3140', -58, -106, 116, 106); for (const x of [-52, 3]) { rect('#d8584f', x, -100, 50, 100, 3.4); rect('#ffd9a0', x + 9, -90, 32, 48, 2.8); } oval('#ffe066', -8, -34, 4, 4, 2.4); oval('#ffe066', 10, -34, 4, 4, 2.4); closed(0, -84);
      for (const [x, q] of [[-126, '#a8d8f8'], [72, '#ffe066']]) { rect('#fffdf7', x, -100, 50, 68, 3.4); rect(q, x + 6, -94, 38, 40, 2.6); line([[x + 9, -45], [x + 40, -45]], 2.6); }
      oval('#fffdf7', -101, -74, 9, 9, 2.6); poly('#e8455a', [[86, -84], [86, -64], [104, -74]], 2.6);
      // the magnifier on the roof is the sign
      line([[36, -276], [70, -238]], 21); line([[36, -276], [70, -238]], 12, '#ff5849');
      oval('#ffe351', 0, -308, 50, 50, 4.4); oval('#b8eefb', 0, -308, 38, 38, 3.8); poly('#ff6b58', [[-12, -329], [-12, -287], [24, -308]], 3.8);
      rect('#c9774f', -190, -8, 380, 12);
    },
    lit(k) { c.globalAlpha = k; rect('#fff6cf', -112, -166, 224, 37, 3.2); text('kikusu  きくす', 0, -139, 27); for (const x of [-52, 3]) rect('#ffe08a', x + 9, -90, 32, 48, 2.8); closed(0, -84); oval('#ffe351', 0, -308, 50, 50, 4.4); oval('#d9f7ff', 0, -308, 38, 38, 3.8); poly('#ff6b58', [[-12, -329], [-12, -287], [24, -308]], 3.8); },
    alive(a, t) {
      const n = 26, step = Math.floor(t * (2 + a * 7));
      for (let i = 0; i < n; i++) {
        const u = i / n * 2 * (240 + 44), top = u < 240, X = top ? -120 + u : u < 284 ? 120 : u < 524 ? 120 - (u - 284) : -120, Y = top ? -172 : u < 284 ? -172 + (u - 240) : u < 524 ? -124 : -124 - (u - 524);
        c.fillStyle = (i + step) % 3 ? '#ffcf5a' : '#fffdf0'; c.beginPath(); c.arc(X, Y, 4.6, 0, 7); c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
      }
    },
  },

  godan: {
    x: 6170, door: 0, w: 330, top: 410,
    // five storeys, five books
    books: [[-150, 300, '#9273fc'], [-128, 262, '#f3a9c4'], [-118, 226, '#7cc0ef'], [-90, 188, '#ffd36a'], [-76, 146, '#a78bff']],
    draw() {
      this.books.forEach(([x, w, col], i) => {
        const y = -(i + 1) * 64, r = i % 2;
        rect('#fff8e4', x + (r ? -9 : 9), y + 9, w, 46, 3.6);
        for (let k = 0; k < 4; k++) line([[x + 12, y + 18 + k * 9], [x + w - 8, y + 18 + k * 9]], 1.6, '#b9ab90');
        curve(r ? `M${x + w} ${y}H${x}M${x + w} ${y + 64}H${x}` : `M${x} ${y}h${w}M${x} ${y + 64}h${w}`, null, 14); curve(r ? `M${x + w} ${y}H${x}M${x + w} ${y + 64}H${x}` : `M${x} ${y}h${w}M${x} ${y + 64}h${w}`, null, 7, col);
        const sx = r ? x + w - 6 : x - 6; rr(col, sx - 6, y - 2, 24, 68, 10, 3.8);
      });
      // the bottom book has the door, the others have windows
      rect('#cfc2f5', -100, -64, 200, 64); rect('#5b3fb8', -34, -60, 68, 60); rect('#efe9ff', -25, -52, 50, 34, 3); open(0, -48);
      for (const x of [-84, 54]) windowPane(x, -52, 32, 32, '#efe9ff', 0);
      this.windows((x, y) => rect('#e9e3f7', x, y, 26, 28, 3.2));
      poly('#cfc2f5', [[-92, -132], [98, -134], [98, -74], [-92, -74]]); text('Godan', 0, -100, 34); text('五段', 0, -82, 15);
      // a pencil for a spire
      poly('#ffda38', [[-15, -330], [15, -330], [15, -372], [-15, -372]]); poly('#ffebc1', [[-15, -372], [15, -372], [0, -402]]); poly(INK, [[-5, -392], [5, -392], [0, -402]], 2); line([[-5, -334], [-5, -368]], 2.6);
      pot(-126, 4, '#5b3fb8'); pot(126, 4, '#5b3fb8');
    },
    windows(f) { [[2, 3], [3, 3], [4, 2]].forEach(([i, n]) => { const [x, w] = this.books[i], y = -(i + 1) * 64 + 18; for (let k = 0; k < n; k++) f(x + 30 + k * ((w - 74) / Math.max(1, n - 1)), y, i * 3 + k); }); },
    lit(k) { c.globalAlpha = k; for (const x of [-84, 54]) rect('#ffe08a', x, -52, 32, 32, 3.4); rect('#ffe08a', -25, -52, 50, 34, 3); open(0, -48); poly('#e2d8ff', [[-92, -132], [98, -134], [98, -74], [-92, -74]]); text('Godan', 0, -100, 34); text('五段', 0, -82, 15); },
    alive(a, t, x) {
      this.windows((X, Y, i) => { const on = i % 3 === 0 || a * 9 > (i - 5); c.fillStyle = on ? '#ffe08a' : tc('#8f86c4', x); c.strokeStyle = tc(INK, x); c.lineWidth = 3.2; c.beginPath(); c.rect(X, Y, 26, 28); c.fill(); c.stroke(); if (on) { c.beginPath(); c.arc(X + 13, Y + 17, 5, 0, 7); c.moveTo(X + 3, Y + 28); c.quadraticCurveTo(X + 13, Y + 16, X + 23, Y + 28); c.fillStyle = '#6b4a63'; c.fill(); } });
      if (a > .02) for (let i = 0; i < 4; i++) {
        const u = (t * .22 + i / 4) % 1, X = -150 + i * 96 + Math.sin(u * 9 + i * 2) * 26, Y = -350 + u * 330;
        c.save(); c.globalAlpha = a * Math.min(1, (1 - u) * 5); c.translate(X, Y); c.rotate(Math.sin(u * 9 + i * 2) * .6); c.fillStyle = '#fffdf7'; c.strokeStyle = INK; c.lineWidth = 2.6; c.fillRect(-11, -14, 22, 28); c.strokeRect(-11, -14, 22, 28); c.strokeStyle = '#941c52'; c.beginPath(); c.moveTo(-6, -7); c.lineTo(6, -7); c.stroke(); c.restore();
      }
    },
  },

  voxcraft: {
    x: 7120, door: -44, w: 420, top: 370, u: 44,
    cube(X, Y, col, side, top) {
      const u = this.u, d = 13;
      poly(top, [[X, Y], [X + d, Y - d], [X + u + d, Y - d], [X + u, Y]], 3.4); poly(side, [[X + u, Y], [X + u + d, Y - d], [X + u + d, Y + u - d], [X + u, Y + u]], 3.4); rect(col, X, Y, u, u, 3.4);
    },
    draw() {
      const Y = ['#ffe066', '#d9b32f', '#fff3b0'], P = ['#ff9fc6', '#d8699a', '#ffd0e4'], G = ['#7fd48c', '#4da25d', '#b9efc1'], B = ['#6cb8f4', '#3f86c4', '#b5defd'];
      const u = this.u, put = (i, j, q) => this.cube(-176 + i * u, -(j + 1) * u, ...q);
      // the crane behind
      line([[150, 0], [150, -340]], 13); line([[150, 0], [150, -340]], 6, '#ff8b3d'); line([[-40, -338], [196, -338]], 13); line([[-40, -338], [196, -338]], 6, '#ff8b3d'); line([[150, -366], [40, -338]], 3); line([[150, -366], [190, -338]], 3); line([[150, -366], [150, -340]], 6);
      rect('#8c97a8', 172, -336, 30, 30, 3.4); rect('#ffe066', 134, -330, 32, 30, 3.4);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
        if (j < 3 && !(j < 2 && (i === 2 || i === 3))) { if (j === 2 && i === 5) continue; put(i, j, Y); }
        if (j === 3 && i < 5) put(i, j, P); if (j === 4 && i > 0 && i < 4) put(i, j, P);
      }
      rect('#8a5a3a', -86, -84, 84, 84, 3.8); rect('#b97a4e', -78, -76, 68, 76, 3); oval('#ffe066', -20, -36, 4.5, 4.5, 2.6); open(-44, -70);
      put(6, 0, G); put(6, 1, G); put(7, 0, B);
      poly('#a8e6b0', [[-196, -186], [14, -190], [14, -128], [-196, -128]]); text('VoxCraft', -91, -156, 34); text('ボクスクラフト', -91, -136, 15);
    },
    lit(k) { c.globalAlpha = k; rect('#ffd977', -78, -76, 68, 76, 3); open(-44, -70); poly('#c6f5cb', [[-196, -186], [14, -190], [14, -128], [-196, -128]]); text('VoxCraft', -91, -156, 34); text('ボクスクラフト', -91, -136, 15); },
    alive(a, t, x) {
      const drop = -262 + (a > .02 ? Math.sin(t * 1.7) * 20 * a : 0), X = 62 + Math.sin(t * 1.1) * (2 + a * 6), u = 40, d = 12;
      c.strokeStyle = tc(INK, x); c.lineWidth = 3; c.beginPath(); c.moveTo(62, -336); c.lineTo(X, drop - d); c.stroke();
      const f = (h, p) => { c.fillStyle = tc(h, x); c.beginPath(); p.forEach(([m, n], i) => (i ? c.lineTo(m, n) : c.moveTo(m, n))); c.closePath(); c.fill(); c.lineWidth = 3.4; c.stroke(); };
      f('#ffd0e4', [[X - 20, drop], [X - 20 + d, drop - d], [X + 20 + d, drop - d], [X + 20, drop]]); f('#d8699a', [[X + 20, drop], [X + 20 + d, drop - d], [X + 20 + d, drop + u - d], [X + 20, drop + u]]); f('#ff9fc6', [[X - 20, drop], [X + 20, drop], [X + 20, drop + u], [X - 20, drop + u]]);
    },
  },
};
function note(x, y, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = 3.6; c.beginPath(); c.ellipse(x, y, 7, 5, -.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 6, y - 2); c.lineTo(x + 6, y - 26); c.lineTo(x + 17, y - 20); c.stroke(); }

/* ---------- ordinary houses, quieter than the places ---------- */
const WALLS = ['#f7ead8', '#efe3ee', '#e4eef0', '#f6e2d3', '#eef0dc'], ROOFS = ['#c98f86', '#8fa9b8', '#a99bc0', '#c7a676', '#8fb39a'];
function house(x, w, h, n, flat) {
  ink = '#5c5366'; pen = 2.6;
  rect(WALLS[n % 5], x, BASE - h, w, h);
  if (flat) { rect(ROOFS[(n + 2) % 5], x - 7, BASE - h - 12, w + 14, 14); rect('#cdd6da', x + w * .62, BASE - h - 38, 34, 26); }
  else { poly(ROOFS[n % 5], [[x - 16, BASE - h + 4], [x + w * .2, BASE - h - 56], [x + w * .8, BASE - h - 56], [x + w + 16, BASE - h + 4]]); for (let i = 0; i < 4; i++) line([[x + w * (.2 + i * .17), BASE - h - 34 + (i % 2) * 16], [x + w * (.2 + i * .17) + 16, BASE - h - 34 + (i % 2) * 16]], 2); }
  shade(x + 1, BASE - h + (flat ? 2 : 5), w - 2, 10, .1);
  const cols = Math.max(1, Math.floor(w / 78)), rows = h > 150 ? 2 : 1;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const X = x + (i + .5) * w / cols - 21, Y = BASE - h + 26 + r * 74; if (r === rows - 1 && i === cols - 1 && rows > 0) { rect('#b58c74', X + 2, BASE - 74, 38, 74); oval('#ffe9a8', X + 33, BASE - 36, 3, 3, 2); } else { rect('#d5e8ee', X, Y, 42, 38); line([[X + 21, Y], [X + 21, Y + 38]], 2.2); if ((n + i) % 3 === 0) { rect('#fffdf7', X - 5, Y + 38, 52, 14, 2.2); } } }
  ink = INK; pen = 3.8;
}
function houseLit(x, w, h, n, k) {
  const cols = Math.max(1, Math.floor(w / 78)), rows = h > 150 ? 2 : 1;
  ink = '#3a3352'; c.globalAlpha = k;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) if (!(r === rows - 1 && i === cols - 1) && (n * 7 + i * 5 + r * 3) % 4 !== 0) { const X = x + (i + .5) * w / cols - 21, Y = BASE - h + 26 + r * 74; rect('#ffdf8c', X, Y, 42, 38, 2.6); line([[X + 21, Y], [X + 21, Y + 38]], 2.2); }
  ink = INK; c.globalAlpha = 1;
}
const houses = [
  [150, 210, 190, 0, 0], [380, 180, 132, 3, 1], [560, 130, 178, 1, 0], [1120, 190, 142, 2, 0], [1330, 200, 196, 4, 1],
  [2010, 170, 150, 3, 0], [2250, 200, 206, 1, 1], [2890, 170, 146, 0, 0], [3090, 180, 190, 2, 1],
  [3770, 170, 138, 4, 0], [4700, 190, 176, 3, 0], [4930, 160, 140, 0, 1],
  [5560, 180, 196, 2, 1], [5790, 170, 142, 1, 0], [6400, 190, 188, 4, 0], [6620, 180, 146, 3, 1], [6800, 100, 200, 1, 1],
];

/* ---------- things on the pavement ---------- */
const poles = [660, 1080, 1545, 2000, 2440, 2880, 3300, 3730, 4118, 4676, 5085, 5545, 5960, 6370, 6860, 7390];
const POLE = 292;
function powerPole(x, i) {
  ink = '#4b4555'; pen = 3;
  poly('#a99f98', [[x - 5, BASE + 6], [x - 4, BASE - POLE - 14], [x + 4, BASE - POLE - 14], [x + 5, BASE + 6]]);
  rect('#8b827f', x - 34, BASE - POLE, 68, 7); rect('#8b827f', x - 26, BASE - POLE + 32, 52, 6);
  for (const d of [-28, 28]) rect('#e9eef0', x + d - 3, BASE - POLE - 10, 6, 10, 2);
  if (i % 2) rr('#b9c2c6', x + 6, BASE - POLE + 44, 20, 36, 5);
  rect('#ffe066', x - 6, BASE - 74, 12, 34, 2.4); poly(INK, [[x - 6, BASE - 58], [x + 6, BASE - 70], [x + 6, BASE - 62], [x - 6, BASE - 50]], 0);
  ink = INK; pen = 3.8;
}
function wires(i) {
  const a = poles[i], b = poles[i + 1];
  for (const [d, y, sag] of [[-28, -10, 30], [28, -10, 34], [0, 34, 26]]) { c.beginPath(); c.moveTo(a + d, BASE - POLE + y); c.quadraticCurveTo((a + b) / 2, BASE - POLE + y + sag * 2, b + d, BASE - POLE + y); c.lineWidth = 2.2; c.strokeStyle = '#4b4555'; c.stroke(); }
}
function wall(x, w, h, col, cap) {
  rect(col, x, GY - h, w, h + 2); shade(x + 2, GY - h + 8, w - 4, 8, .12);
  for (let i = 0; i < 2; i++) for (let k = x + (i ? 24 : 48); k < x + w - 12; k += 48) line([[k, GY - h + 12 + i * (h - 12) / 2], [k, GY - h + 12 + (i + 1) * (h - 12) / 2]], 2);
  line([[x, GY - h / 2 + 6], [x + w, GY - h / 2 + 6]], 2); rect(cap, x - 7, GY - h - 1, w + 14, 12);
}
const props = [
  { x: 62, w: 220, draw() { tree(62, 208, 68, '#8fd08f', '#6fb878'); } },
  { x: 214, w: 140, draw() { // the way to the walk
    line([[214, GY], [214, GY - 118]], 7); poly('#fffdf7', [[158, GY - 128], [264, GY - 132], [290, GY - 106], [264, GY - 82], [158, GY - 84]]); text('さんぽ', 214, GY - 97, 28); } },
  { x: 560, w: 90, draw() { // an old round postbox
    rect('#a5323f', 536, GY - 10, 48, 12); rect('#e8455a', 541, GY - 76, 38, 68); rr('#e8455a', 535, GY - 92, 50, 18, 8); rect(INK, 549, GY - 68, 22, 5, 0); rect('#fffdf7', 550, GY - 54, 20, 24, 2.6); text('〒', 560, GY - 36, 15, '#e8455a'); } },
  { x: 1262, w: 330, draw() { wall(1130, 264, 62, '#e6ddd2', '#b7a9a3'); } },
  { x: 1478, w: 130, draw() { c.beginPath(); c.ellipse(1478, GY + 17, 54, 9, 0, 0, 7); put('#a9dcf0', 3); c.beginPath(); c.moveTo(1450, GY + 15); c.lineTo(1476, GY + 15); put(null, 3, '#fffdf7'); } },
  { x: 2090, w: 190, draw() { // crossing and its light
    for (let i = 0; i < 5; i++) { const a = 2072 + i * 34; c.beginPath(); c.moveTo(a, 496); c.lineTo(a + 20, 496); c.lineTo(a + 14, 560); c.lineTo(a - 10, 560); c.fillStyle = '#fffdf7'; c.fill(); }
    line([[2050, GY], [2050, GY - 196]], 7); rr('#4b5563', 2034, GY - 208, 32, 62, 8); } },
  { x: 2338, w: 220, draw() { // a small delivery truck
    const y = GY + 4;
    rect('#fffdf7', 2240, y - 58, 128, 40); rect('#dfe8ea', 2236, y - 64, 136, 10, 3.4); line([[2282, y - 54], [2282, y - 22]], 2.4); line([[2326, y - 54], [2326, y - 22]], 2.4);
    poly('#fffdf7', [[2368, y - 18], [2368, y - 104], [2420, y - 104], [2438, y - 60], [2440, y - 18]]); poly('#bfe5f2', [[2378, y - 94], [2414, y - 94], [2426, y - 60], [2378, y - 60]], 3.2);
    rect('#5b6b78', 2236, y - 22, 206, 12); oval('#ffe066', 2436, y - 36, 5, 7, 2.6);
    for (const X of [2280, 2404]) { oval('#3a3a44', X, y - 8, 18, 18); oval('#dfe8ea', X, y - 8, 7, 7, 2.6); } } },
  { x: 2955, w: 230, draw() { tree(2955, 250, 82, '#ffc1d8', '#f59bbd', '#9a6a5a'); } },
  { x: 3086, w: 60, draw() { rect('#e0b27a', 3060, GY - 52, 54, 54); line([[3060, GY - 34], [3114, GY - 34]], 2.4); line([[3060, GY - 16], [3114, GY - 16]], 2.4); line([[3064, GY - 48], [3110, GY - 4]], 2.4); } },
  { x: 3166, w: 90, draw() { // drinks
    rect('#3f86c4', 3128, GY - 132, 76, 134); rect('#fffdf7', 3136, GY - 122, 60, 58, 3);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) rr(['#e8455a', '#ffe066', '#7fd48c', '#ff9fc6', '#6cb8f4', '#ffc38b', '#cfc2f5', '#e3f0a0'][r * 4 + i], 3140 + i * 14, GY - 116 + r * 27, 9, 18, 3, 2);
    rect('#21456b', 3140, GY - 34, 40, 20, 3); line([[3186, GY - 52], [3192, GY - 52]], 3); } },
  { x: 3860, w: 170, draw() { tree(3790, 214, 66, '#ffd36a', '#eeb23f'); } },
  { x: 3950, w: 240, draw() { // slide
    line([[3890, GY], [3890, GY - 112]], 5); line([[3916, GY], [3916, GY - 112]], 5); for (let i = 1; i < 5; i++) line([[3890, GY - i * 23], [3916, GY - i * 23]], 4);
    line([[3954, GY], [3954, GY - 112]], 5); poly('#6cb8f4', [[3950, GY - 118], [3966, GY - 118], [4062, GY - 14], [4090, GY - 10], [4090, GY], [4056, GY - 2]]); rect('#e8455a', 3882, GY - 118, 80, 9); line([[3886, GY - 118], [3886, GY - 150]], 4); line([[3958, GY - 118], [3958, GY - 142]], 4); } },
  { x: 4800, w: 200, draw() { tree(4760, 224, 68, '#f2935c', '#d9713f'); for (const [a, b] of [[4726, 300], [4776, 262], [4790, 318], [4742, 250]]) oval('#ffb32e', a, b, 8, 7.5, 2.6); } },
  { x: 4930, w: 210, draw() { // moving boxes, a good staircase
    const box = (x, y, w, h, q) => { rect(q, x, GY - y - h, w, h); rect('#f6dfb4', x + w * .4, GY - y - h, w * .2, h, 0); line([[x + w * .4, GY - y - h], [x + w * .4, GY - y]], 2); line([[x + w * .6, GY - y - h], [x + w * .6, GY - y]], 2); };
    box(4850, 0, 60, 46, '#d9a86c'); box(4912, 0, 66, 48, '#cf9a5c'); box(4980, 0, 62, 50, '#d9a86c'); box(4918, 48, 58, 44, '#e0b27a'); box(4984, 50, 56, 44, '#cf9a5c'); } },
  { x: 5700, w: 260, draw() { // a noodle cart
    const y = GY + 2; for (const X of [5628, 5764]) { oval('#8a5a3a', X, y - 14, 17, 17); line([[X - 14, y - 14], [X + 14, y - 14]], 2.4); line([[X, y - 28], [X, y]], 2.4); }
    rect('#b96a48', 5602, y - 66, 192, 44); line([[5610, y - 66], [5610, y - 128]], 5); line([[5786, y - 66], [5786, y - 128]], 5); curve(`M5650 ${y - 68}q0-26 34-26t34 26z`, '#c9d2d8', 3.4); poly('#a5323f', [[5586, y - 126], [5608, y - 150], [5788, y - 150], [5810, y - 126]]);
    for (let i = 0; i < 4; i++) rect(i % 2 ? '#fffdf7' : '#e8455a', 5614 + i * 43, y - 126, 41, 28, 3);
    rect('#8a5a3a', 5538, y - 38, 34, 8, 3.4); line([[5544, y - 30], [5542, y]], 4); line([[5566, y - 30], [5568, y]], 4); } },
  { x: 6060, w: 60, draw() { lamp(5925); lamp(6440); lamp(7784); }, wide: 1800 },
  { x: 6560, w: 200, draw() { // bicycle against a hedge
    for (let i = 0; i < 6; i++) oval('#5aa56a', 6500 + i * 30, GY - 20 - (i % 2) * 6, 24, 24, 3.2); rect('#5aa56a', 6480, GY - 24, 190, 24, 0);
    const y = GY - 18; for (const X of [6540, 6622]) { oval(null, X, y, 21, 21, 4); oval(INK, X, y, 3, 3, 0); } line([[6540, y], [6566, y - 34], [6612, y - 34], [6580, y], [6540, y]], 4, '#e8455a'); line([[6622, y], [6606, y - 48], [6594, y - 50]], 4); line([[6580, y], [6562, y - 44]], 4); line([[6552, y - 46], [6574, y - 46]], 6); } },
  { x: 7700, w: 480, draw() { // the end of the street is the sea
    rect('#5fa9c9', 7430, 330, 700, BASE - 330 + 6, 0); line([[7430, 330], [8130, 330]], 3);
    for (const [a, b] of [[7480, 352], [7560, 376], [7650, 358], [7720, 392], [7830, 366], [7500, 404], [7880, 398]]) line([[a, b], [a + 34, b]], 2.6, '#d5eef5');
    poly('#fffdf7', [[7596, 340], [7650, 340], [7640, 356], [7606, 356]], 3); line([[7622, 340], [7622, 306]], 3); poly('#e8455a', [[7624, 308], [7646, 332], [7624, 332]], 2.8);
    for (let a = 7470; a < 8100; a += 62) line([[a, GY], [a, GY - 54]], 6); line([[7450, GY - 54], [8100, GY - 54]], 7); line([[7450, GY - 30], [8100, GY - 30]], 5);
    rect('#b97a4e', 7640, GY - 34, 116, 9); rect('#b97a4e', 7640, GY - 62, 116, 9, 3.4); line([[7652, GY], [7652, GY - 64]], 5); line([[7744, GY], [7744, GY - 64]], 5);
    tree(7424, 176, 46, '#5f9f86', '#4a8573'); } },
];

/* ---------- where paws can stand (one way, from above): x0, x1, height above the ground ---------- */
const platforms = [
  [534, 586, 92], [1124, 1400, 62], [652, 716, 38],
  [2238, 2368, 56], [2368, 2422, 100], [3058, 3116, 52], [3126, 3206, 132], [3882, 3964, 118],
  [4850, 4912, 46], [4912, 4980, 92], [4980, 5042, 94], [5536, 5574, 36], [5590, 5806, 148],
  [7638, 7758, 34],
  // the blocks at the block house
  [7208, 7265, 100], [7252, 7309, 56],
];
const kana = [['よ', 560, 196], ['ん', 1330, 204], ['よ', 2395, 288], ['ん', 3166, 304], ['さ', 5010, 288], ['ん', 7236, 292]].map(([ch, x, h], i) => ({ ch, x, y: GY - h, i, got: false }));

/* ---------- baking ---------- */
const all = [], front = [];
houses.forEach((h, i) => all.push({ x0: h[0] - 30, x1: h[0] + h[1] + 30, seed: 100 + i, draw: () => house(...h) }));
poles.forEach((x, i) => { all.push({ x0: x - 60, x1: x + 60, seed: 200 + i, draw: () => powerPole(x, i) }); });
for (let i = 0; i < poles.length - 1; i++) all.push({ x0: poles[i] - 40, x1: poles[i + 1] + 40, seed: 1, draw: () => wires(i) });
Object.entries(places).forEach(([, p], i) => front.push({ x0: p.x - 290, x1: p.x + 290, seed: 300 + i * 17, draw: () => move(p.x, BASE, () => p.draw()) }));
props.forEach((p, i) => front.push({ x0: p.x - (p.wide || p.w), x1: p.x + (p.wide || p.w), seed: 500 + i * 13, draw: () => p.draw() }));

function bake(ctx, x0, x1, scale, top) {
  c = ctx;
  c.save(); c.scale(scale, scale); c.translate(-x0, -top); c.lineJoin = c.lineCap = 'round';
  const near = (o) => o.x1 > x0 - 6 && o.x0 < x1 + 6;
  // pavement, kerb, road
  c.fillStyle = '#e9e0d6'; c.fillRect(x0, BASE, x1 - x0, 60); c.fillStyle = '#d6cbc4'; c.fillRect(x0, 486, x1 - x0, 11); c.fillStyle = '#a7a1b1'; c.fillRect(x0, 497, x1 - x0, 80);
  c.fillStyle = 'rgba(20,20,40,.1)'; c.fillRect(x0, BASE, x1 - x0, 7);
  c.lineWidth = 2; c.strokeStyle = 'rgba(70,60,80,.32)'; c.beginPath();
  for (let x = Math.floor(x0 / 68) * 68; x < x1 + 68; x += 68) { c.moveTo(x + 8, BASE); c.lineTo(x - 8, 486); } c.moveTo(x0, 460); c.lineTo(x1, 460); c.stroke();
  c.lineWidth = 3.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x0, BASE); c.lineTo(x1, BASE); c.moveTo(x0, 486); c.lineTo(x1, 486); c.moveTo(x0, 497); c.lineTo(x1, 497); c.stroke();
  c.fillStyle = '#fffdf7'; for (let x = Math.floor(x0 / 150) * 150; x < x1; x += 150) if (Math.abs(x - 2130) > 130) c.fillRect(x, 526, 74, 7);
  const layer = (list) => { for (const o of list) if (near(o)) { seed = o.seed * 7919 + 11; c.save(); o.draw(); c.restore(); } };
  // the time of day
  const tint = (f) => {
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (let i = 0; i <= 6; i++) { const m = at(lerp(x0, x1, i / 6)), a = rgb(m.tint[0]), b = rgb(m.tint[1]); g.addColorStop(i / 6, `rgba(${a.map((v, n) => Math.round(lerp(v, b[n], m.tint[2]))).join()},${m.amount * f})`); }
  c.fillStyle = g; c.fillRect(x0, top - 50, x1 - x0, 700); c.globalCompositeOperation = 'source-over';
  };
  layer(all); tint(1);
  for (const h of houses) { const k = at(h[0]).light; if (k > .05 && h[0] < x1 && h[0] + h[1] > x0) { seed = 5; houseLit(...h.slice(0, 4), k); } }
  // what stands in front of the houses is drawn and tinted by itself, so no window shines through a tree
  const sheet = document.createElement('canvas'); sheet.width = ctx.canvas.width; sheet.height = ctx.canvas.height;
  c = sheet.getContext('2d'); c.scale(scale, scale); c.translate(-x0, -top); c.lineJoin = c.lineCap = 'round';
  layer(front); tint(FRONT);
  c = ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sheet, 0, 0); c.restore(); sheet.width = 0;
  for (const p of Object.values(places)) { const k = at(p.x).light; if (p.lit && k > .05 && p.x + 290 > x0 && p.x - 290 < x1) { seed = 9; c.save(); c.translate(p.x, BASE); p.lit(k); c.restore(); } }
  for (const x of [5925, 6440, 7784]) if (x + 130 > x0 && x - 60 < x1) lampLit(x, at(x).light);
  if (3990 > x1 || x0 > 0) { const x = 5700; if (x + 120 > x0 && x - 120 < x1) { c.globalAlpha = at(x).light; for (const X of [5612, 5788]) { oval('#ff9a5a', X, GY - 84, 11, 14, 3); } c.globalAlpha = 1; } }
  c.restore();
}

return { W, BASE, GY, INK, places, platforms, kana, poles, POLE, time, at, tc, bake, mix, lerp, clamp, use: (ctx) => { c = ctx; }, setHour: (t) => { if (t !== hour) { hour = t; seen.clear(); } } };
})();
