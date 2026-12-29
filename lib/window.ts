// What is outside the window: the street from 44san.com at night, its cat on a walk, and the weather.
// The street itself is drawn by street.js, the same code 44san.com runs.
import type { Weather } from "./songs"
import { Street } from "./street"

const { GY, BASE, INK, places, mix, use: drawOn } = Street
export const NIGHT = 0.95, DAY = 0.3
const TOP = 24, BOTTOM = 540, SHOW = 486          // world units: how much of the height the window shows
const FROM = 2260, TO = 7360                      // the part of the street the cat walks
export const STOPS = ["pitch", "openkiku", "hiraishin", "voxcraft"] as const
export type Stop = (typeof STOPS)[number]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const rand = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v) }
const STARS = Array.from({ length: 80 }, (_, i) => [rand(i), rand(i + 200), 0.9 + rand(i + 400) * 1.6])
const ROOFS: [number, number, number, number, number][] = []
for (let x = -80, i = 0; x < 4600; i++) { const w = 56 + rand(i) * 62; ROOFS.push([x, w, 70 + rand(i + 50) * 92, i % 4 === 1 ? 1 : rand(i + 90) > 0.45 ? 2 : 0, i]); x += w + 1 + (rand(i + 7) > 0.8 ? 34 : 0) }

export type Frame = { cat: { x: number; y: number; sitting: Stop | null }; at(worldX: number, worldY: number): [number, number] }
type Spark = { x: number; y: number; vx: number; vy: number; t: number; life: number; col: string; r: number }

export class StreetWindow {
  weather: Weather = "clear"
  dawn = 0                      // 0 night, 1 day: only while leaving for 44san.com
  hover: number | null = null   // -1..1, where the pointer is across the window
  private g: CanvasRenderingContext2D
  private k = 1
  private view = 900
  private cam = 0
  private held = 0              // seconds left before the view goes back to following the cat
  private chunks = new Map<string, HTMLCanvasElement>()
  private chunkPx = 0
  private clock = 0
  private near: Record<string, number> = {}
  private cat = { x: 4010, vx: 0, dir: 1, turn: 1, phase: 0, sit: 0, blink: 3, tail: 0, stop: 2, wait: 0, hop: 0 }
  private sparks: Spark[] = []
  private nextShot = 0
  private mood = 0              // how strongly the weather shows, 0..1
  private last: Weather = "clear"

  constructor(private canvas: HTMLCanvasElement, private still: boolean, private onFrame: (f: Frame) => void) {
    this.g = canvas.getContext("2d", { alpha: false })!
    if (still) { this.cat.x = this.stopX(2); this.cat.sit = 1; this.cat.wait = 1 }
  }

  private stopX(i: number) { const p = places[STOPS[i]]; return p.x + p.door - 74 }

  size() {
    const r = this.canvas.getBoundingClientRect(), w = this.canvas.offsetWidth, h = this.canvas.offsetHeight
    if (!w || !h || !r.width) return
    const d = Math.min(devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d)
    this.k = this.canvas.height / SHOW; this.view = this.canvas.width / this.k
    this.chunkPx = Math.round(360 * this.k); this.chunks.clear()
    this.cam = this.held > 0 ? this.cam : this.aim()
    this.draw()
  }

  private aim() {
    // the first look has the big wheel in it, whatever the width
    return clamp(this.cat.x - this.view * (0.5 - this.cat.dir * 0.08), 2120, 7560 - this.view)
  }

  pan(px: number) { this.cam = clamp(this.cam - px * (this.canvas.width / this.canvas.offsetWidth) / this.k, 300, 7800 - this.view); this.held = 5; if (this.still) this.draw() }

  private chunk(i: number, hour: number) {
    const key = `${hour}:${i}`
    let c = this.chunks.get(key)
    if (!c) {
      c = document.createElement("canvas"); c.width = this.chunkPx; c.height = Math.ceil((BOTTOM - TOP) * this.k)
      Street.setHour(hour)
      const w = this.chunkPx / this.k
      Street.bake(c.getContext("2d")!, i * w, (i + 1) * w, this.k, TOP)
      if (this.chunks.size > 16) this.chunks.delete(this.chunks.keys().next().value!)
    }
    this.chunks.delete(key); this.chunks.set(key, c)
    return c
  }
  /** Draw the shop signs again, once their font has come. */
  repaint() { this.chunks.clear(); this.draw() }
  /** Draw the same piece of street by day ahead of time, so leaving does not stutter. */
  warm() { for (let i = Math.floor(this.cam * this.k / this.chunkPx); i * this.chunkPx < (this.cam + this.view) * this.k; i++) this.chunk(i, DAY) }

  step(dt: number) {
    this.clock += dt
    const c = this.cat
    if (this.weather !== this.last) { this.mood = Math.max(0, this.mood - dt * 2.5); if (!this.mood) { this.last = this.weather; this.sparks = []; this.nextShot = 0 } }
    else this.mood = Math.min(1, this.mood + dt * 0.9)

    const goal = this.stopX(c.stop), gap = goal - c.x
    if (c.wait > 0) {
      c.vx *= Math.exp(-dt * 9); c.sit = Math.min(1, c.sit + dt * 3); c.wait -= dt
      if (c.wait <= 0) { const n = c.stop + c.dir; if (n < 0 || n >= STOPS.length) c.dir *= -1; c.stop += c.dir }
    } else {
      c.sit = Math.max(0, c.sit - dt * 5)
      if (Math.abs(gap) < 6) { c.wait = 9 } else {
        const top = Math.abs(gap) > 620 ? 400 : clamp(Math.abs(gap) * 1.6, 40, 170), want = Math.sign(gap) * top
        c.vx += (want - c.vx) * Math.min(1, dt * 4)
      }
    }
    c.x += c.vx * dt
    const face = Math.abs(c.vx) > 12 ? Math.sign(c.vx) : Math.sign(c.turn) || 1
    c.turn += (face - c.turn) * Math.min(1, dt * 11)
    c.phase += c.vx * dt * 0.047 * Math.sign(c.vx || 1); c.tail += (-c.vx * 0.0016 * Math.sign(c.turn) - c.tail) * Math.min(1, dt * 5)
    c.blink -= dt; if (c.blink < -0.13) c.blink = 2 + rand(this.clock * 7) * 4
    c.hop = Math.max(0, c.hop - dt * 1.9)

    for (const id in places) { const want = Math.abs(places[id].x + places[id].door - c.x) < 200 ? 1 : 0; this.near[id] = lerp(this.near[id] ?? 0, want, Math.min(1, dt * 3)) }

    if (this.held > 0) this.held -= dt
    if (this.hover !== null && Math.abs(this.hover) > 0.62 && this.held < 4.5) { this.cam = clamp(this.cam + Math.sign(this.hover) * (Math.abs(this.hover) - 0.62) * 620 * dt, 300, 7800 - this.view); this.held = Math.max(this.held, 2.5) }
    else if (this.held <= 0) this.cam += (this.aim() - this.cam) * Math.min(1, dt * 1.5)

    this.fireworks(dt)
  }

  /** Without motion, the weather is simply there. */
  snap(w: Weather) { this.weather = this.last = w; this.mood = 1; this.clock += 1.7; if (w === "fireworks") { this.sparks = []; this.burst(4); for (let i = 0; i < 22; i++) this.fireworks(0.02) } this.draw() }

  /** The cat outside jumps: somebody pressed something. */
  hop() { this.cat.hop = 1 }

  burst(n = 1) { for (let i = 0; i < n; i++) this.shot(this.view * (0.2 + 0.6 * Math.random()), 90 + Math.random() * 130) }
  private shot(x: number, y: number) {
    const cols = [["#ffd95a", "#fff6cf"], ["#ff8fb8", "#ffd6e6"], ["#55dfcc", "#d6fff8"], ["#a78bff", "#e6dcff"], ["#ff9a5a", "#ffe0c4"]][Math.floor(Math.random() * 5)]
    for (const [n, v, r] of [[26, 150, 3.2], [16, 88, 2.6], [8, 38, 2.2]] as const)
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + (v > 100 ? 0 : 0.2); this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.5 + Math.random() * 0.4, col: cols[v > 100 ? 0 : 1], r }) }
    if (this.sparks.length > 420) this.sparks.splice(0, this.sparks.length - 420)
  }
  private fireworks(dt: number) {
    if (this.last === "fireworks" && this.mood > 0.2) { this.nextShot -= dt; if (this.nextShot <= 0) { this.burst(1); this.nextShot = 0.5 + Math.random() * 0.9 } }
    const drag = Math.exp(-dt * 1.7)
    for (const p of this.sparks) { p.t += dt; p.vx *= drag; p.vy = p.vy * drag + 34 * dt; p.x += p.vx * dt; p.y += p.vy * dt }
    if (this.sparks.length) this.sparks = this.sparks.filter((p) => p.t < p.life)
  }

  draw() {
    const { g, k } = this
    if (!this.chunkPx) return
    const hour = lerp(NIGHT, DAY, this.dawn), camPx = Math.round(this.cam * k), cam = camPx / k, off = Math.round((BOTTOM - SHOW) * k)
    this.cam = cam
    g.setTransform(k, 0, 0, k, -camPx, -off); g.lineCap = g.lineJoin = "round"; g.globalAlpha = 1
    Street.setHour(hour)
    this.sky(cam, hour)
    if (this.last !== "snow" && this.last !== "rain") this.above(cam)
    g.setTransform(1, 0, 0, 1, 0, 0)
    for (let i = Math.floor(camPx / this.chunkPx); i * this.chunkPx < camPx + this.canvas.width; i++) {
      const x = i * this.chunkPx - camPx, y = Math.round(TOP * k) - off
      if (this.dawn < 1) g.drawImage(this.chunk(i, NIGHT), x, y)
      if (this.dawn > 0) { g.globalAlpha = this.dawn; g.drawImage(this.chunk(i, DAY), x, y); g.globalAlpha = 1 }
    }
    Street.setHour(hour)
    g.setTransform(k, 0, 0, k, -camPx, -off); drawOn(g); g.lineCap = g.lineJoin = "round"; g.textAlign = "center"
    for (const id in places) { const p = places[id]; if (p.x > cam - 340 && p.x < cam + this.view + 340) { g.save(); g.translate(p.x, BASE); p.alive(this.near[id] ?? 0, this.clock, p.x); g.restore() } }
    if (this.last === "snow" && this.mood > 0) this.settled(cam)
    this.drawCat(hour)
    if (this.last === "snow" || this.last === "rain") this.above(cam)
    const px = this.canvas.offsetWidth / this.canvas.width
    const at = (x: number, y: number): [number, number] => [(x - cam) * k * px, ((y * k) - off) * px]
    this.onFrame({ cat: { x: this.cat.x, y: GY - 96, sitting: this.cat.sit > 0.6 && Math.abs(this.stopX(this.cat.stop) - this.cat.x) < 40 ? STOPS[this.cat.stop] : null }, at })
  }

  private dot(x: number, y: number, r: number) { this.g.beginPath(); this.g.arc(x, y, r, 0, 7) }

  private sky(L: number, hour: number) {
    const { g, view } = this, m = Street.time(hour), [hi, lo, hill, near, ra, rb] = m.col
    const sky = g.createLinearGradient(0, 54, 0, 390); sky.addColorStop(0, hi); sky.addColorStop(1, lo); g.fillStyle = sky; g.fillRect(L - 2, 0, view + 4, 560)
    const dark = clamp((hour - 0.66) / 0.16, 0, 1), cloudy = (this.last === "snow" || this.last === "rain" ? this.mood : 0)
    if (dark > 0) {
      g.fillStyle = "#fff6cf"
      for (const [a, b, r] of STARS) { g.globalAlpha = dark * (1 - cloudy * 0.8) * (0.6 + 0.4 * Math.sin(this.clock * 1.8 + a * 40)); this.dot(L + a * view, 62 + b * 230, r); g.fill() }
      g.globalAlpha = dark * (1 - cloudy * 0.7)
      const mx = L + view * 0.8, my = 118
      this.dot(mx, my, 34); g.fillStyle = "#fff3c4"; g.fill(); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke()
      g.fillStyle = "#f0dc9a"; for (const [x, y, r] of [[-11, -8, 7], [12, 9, 9], [8, -16, 4]]) { this.dot(mx + x, my + y, r); g.fill() }
      g.globalAlpha = 1
    }
    const cloud = dark > 0.5 ? `rgba(255,240,250,${0.12 + cloudy * 0.14})` : "rgba(255,253,247,.9)"
    for (let i = 0; i < 7; i++) {
      const span = view + 420, x = L + ((((i * 331 + 120 - L * (0.05 + (i % 3) * 0.025) - this.clock * (3 + (i % 3) * 2)) % span) + span) % span) - 210, y = 84 + rand(i + 3) * 130, z = 0.7 + rand(i + 9) * 0.6
      g.beginPath(); g.roundRect(x - 62 * z, y, 124 * z, 25 * z, 13 * z); g.roundRect(x - 34 * z, y - 19 * z, 72 * z, 40 * z, 20 * z); g.fillStyle = cloud; g.fill()
    }
    const ridge = (f: (x: number) => number, slide: number, col: string) => { g.beginPath(); g.moveTo(L, 450); for (let x = 0; x <= view + 24; x += 24) g.lineTo(L + x, f(x + slide)); g.lineTo(L + view + 24, 450); g.closePath(); g.fillStyle = col; g.fill() }
    ridge((x) => 300 - Math.sin(x * 0.0052) * 30 - Math.sin(x * 0.0127 + 1) * 15, L * 0.12, hill)
    ridge((x) => 342 - Math.sin(x * 0.0071 + 2) * 24 - Math.sin(x * 0.019) * 9, L * 0.22, near)
    const slide = L * 0.58
    for (const [x, w, h, type, i] of ROOFS) {
      const X = x + slide, y = BASE - h - 34
      if (X > L + view || X + w < L || X + w > 7430) continue
      g.fillStyle = i % 2 ? ra : rb; g.beginPath(); g.rect(X, y, w, h + 40)
      if (type === 2) { g.moveTo(X - 6, y + 1); g.lineTo(X + w / 2, y - 27); g.lineTo(X + w + 6, y + 1) }
      if (type === 1) g.rect(X + w * 0.55, y - 15, w * 0.28, 17)
      g.fill()
      const lit = m.light > 0.4 && i % 3
      g.fillStyle = lit ? "#ffd97a" : "rgba(255,255,255,.3)"; g.globalAlpha = lit ? m.light * 0.75 : m.light > 0.4 ? 0.12 : 0.6
      for (let n = 0; n < 2; n++) g.fillRect(X + w * (0.2 + n * 0.36), y + 17, w * 0.2, 15)
      g.globalAlpha = 1
    }
  }

  // snow, rain and blossom fall in front of the street; fireworks and shooting stars are behind it
  private above(L: number) {
    const { g, view, clock } = this, a = this.mood, w = this.last
    if (w === "snow") {
      g.fillStyle = "#fffdf7"
      for (let i = 0; i < 130; i++) {
        const z = 0.5 + rand(i) * 1, v = 34 + z * 42, y = 40 + ((rand(i + 300) * 520 + clock * v) % 520), x = (((rand(i + 600) * (view + 80) - L * z * 0.5 + Math.sin(clock * 0.9 + i) * 16) % (view + 80)) + view + 80) % (view + 80) - 40
        g.globalAlpha = a * (0.55 + z * 0.3); this.dot(L + x, y, 1.5 + z * 2.5); g.fill()
      }
    } else if (w === "rain") {
      g.strokeStyle = "#bfe4ff"; g.lineWidth = 2; g.globalAlpha = a * 0.5; g.beginPath()
      for (let i = 0; i < 120; i++) { const z = 0.6 + rand(i) * 0.6, y = 30 + ((rand(i + 300) * 540 + clock * 720 * z) % 540), x = (((rand(i + 600) * (view + 60) - y * 0.16 - L * 0.4) % (view + 60)) + view + 60) % (view + 60); g.moveTo(L + x, y); g.lineTo(L + x - 3.6 * z, y + 21 * z) }
      g.stroke(); g.globalAlpha = a * 0.55; g.lineWidth = 1.8; g.beginPath()
      for (let i = 0; i < 16; i++) { const u = (clock * 1.7 + rand(i)) % 1, x = L + ((rand(i + Math.floor(clock * 1.7 + rand(i)) * 17) * view)), y = GY + 6 + rand(i + 40) * 70; g.moveTo(x + 5 + u * 10, y); g.ellipse(x, y, 5 + u * 10, 1.6 + u * 3, 0, 0, 6.283) }
      g.stroke()
    } else if (w === "petals") {
      for (let i = 0; i < 64; i++) {
        const z = 0.6 + rand(i) * 0.8, y = 40 + ((rand(i + 300) * 520 + clock * (26 + z * 26)) % 520), x = (((rand(i + 600) * (view + 80) - clock * 24 * z - L * z * 0.4 + Math.sin(clock * 1.3 + i) * 22) % (view + 80)) + view + 80) % (view + 80) - 40
        g.save(); g.translate(L + x, y); g.rotate(clock * (0.8 + z) + i); g.scale(1, 0.55 + 0.45 * Math.sin(clock * 2 + i)); g.globalAlpha = a * 0.95
        g.beginPath(); g.ellipse(0, 0, 6.4 * z, 4.4 * z, 0, 0, 7); g.fillStyle = i % 3 ? "#ffc1d8" : "#fff0f5"; g.fill(); g.restore()
      }
    } else if (w === "stars") {
      for (let i = 0; i < 5; i++) {
        const T = 2.6 + i * 0.7, u = ((clock + i * 1.37) % T) / 0.8, n = Math.floor((clock + i * 1.37) / T)
        if (u > 1) continue
        const x = L + view * (0.12 + rand(n * 7 + i) * 0.85) - u * 190, y = 66 + rand(n * 13 + i + 60) * 110 + u * 78
        const tail = g.createLinearGradient(x, y, x + 92, y - 38); tail.addColorStop(0, "rgba(255,250,220,1)"); tail.addColorStop(1, "rgba(255,250,220,0)")
        g.globalAlpha = a * Math.sin(u * Math.PI); g.strokeStyle = tail; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 92, y - 38); g.stroke()
      }
    }
    for (const p of this.sparks) { const u = p.t / p.life; g.globalAlpha = 1 - u * u; g.fillStyle = p.col; this.dot(L + p.x, p.y, p.r * (1.1 - u * 0.5)); g.fill() }
    g.globalAlpha = 1
  }
  private settled(L: number) {
    const { g, view } = this
    g.globalAlpha = this.mood * 0.85; g.fillStyle = "#e9ecff"; g.beginPath(); g.moveTo(L, 486)
    for (let x = 0; x <= view + 20; x += 20) g.lineTo(L + x, GY + 6 - Math.sin((x + L) * 0.021) * 4 - Math.sin((x + L) * 0.0063) * 3)
    g.lineTo(L + view + 20, 486); g.closePath(); g.fill(); g.globalAlpha = 1
  }

  // The 44san cat, as it is drawn on its own site.
  private drawCat(hour: number) {
    const { g, clock } = this, c = this.cat, K = 0.0887, P = (x: number) => (x - 512) * K, Q = (y: number) => (y - 602) * K
    const amount = Street.time(hour).amount, shade = (q: string) => mix(q, "#5a62a8", amount * 0.4), white = shade("#fffdf7"), dim = shade("#ddd6d0"), pink = shade("#ffb7d5"), gold = shade("#ffe066")
    const v = Math.abs(c.vx), run = clamp(v / 420, 0, 1), amp = clamp(v / 170, 0, 1) * (1 - c.sit), S = c.sit, ph = c.phase, up = Math.sin(c.hop * Math.PI) * 58
    const oval = (x: number, y: number, a: number, b: number, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7) }
    const fill = (q: string) => { g.fillStyle = q; g.fill() }, stroke = (w: number, q = INK) => { g.lineWidth = w; g.strokeStyle = q; g.stroke() }
    oval(c.x - c.turn * 4, GY + 2, 36 - up * 0.2, 6); fill("rgba(10,10,30,.32)")
    g.save(); g.translate(c.x, GY - up)
    const bob = amp * Math.abs(Math.sin(ph)) * 3.4
    g.save(); g.scale(Math.abs(c.turn) < 0.2 ? 0.2 * (Math.sign(c.turn) || 1) : c.turn, 1)
    const base = lerp(lerp(-1.95, -2.75, run), -2.9, S * 0.9)
    let x = lerp(-32, -24, S), y = lerp(-28, -10, S) - bob
    const pts: [number, number][] = [[x, y]]
    for (let i = 1; i <= 7; i++) { const a = base + c.tail * (0.35 + i * 0.13) + i * lerp(0.1, 0.2, S) * (1 - run * 0.7) + Math.sin(clock * (2.1 + run * 6) - i * 0.72) * (0.05 + i * 0.022); x += Math.cos(a) * 6.6; y += Math.sin(a) * 6.6; pts.push([x, y]) }
    g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < 7; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
    stroke(9.6)
    const leg = (hx: number, p: number, back: boolean, farSide: boolean) => {
      const q = ph + p, hy = -17 - bob * 0.5, fx = lerp(hx + Math.sin(q) * 10.5 * amp, back ? hx + 13 : hx - 3, S), fy = -6 - Math.max(0, Math.cos(q)) * 8 * amp
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(fx, fy); stroke(13.6); g.beginPath(); g.moveTo(hx, hy); g.lineTo(fx, fy); stroke(7.4, farSide ? dim : white)
    }
    const body = () => oval(lerp(-9, -8, S), lerp(-26, -24, S) - bob, lerp(26, 21, S), lerp(15.4, 21, S), lerp(0, -0.5, S))
    leg(-20, 0, true, true); leg(9, Math.PI, false, true)
    body(); fill(white); g.save(); g.clip(); oval(-24, -38 - bob, 16, 13, 0.3); fill(shade("#141414")); oval(-1, -44 - bob, 12, 12); fill(gold); stroke(2.6); g.restore(); body(); stroke(3.2)
    leg(-25, Math.PI, true, false); leg(3, 0, false, false)
    g.restore()
    const look = c.turn * 20, bobHead = amp * Math.abs(Math.sin(ph - 0.55)) * 3
    g.translate(c.turn * 11, -50 - bobHead - S * 2 + S * Math.sin(clock * 2) * 0.5); g.rotate(c.turn * 0.035 * run + S * Math.sin(clock * 0.7) * 0.04)
    const tw = Math.max(0, Math.sin(clock * 0.9) - 0.93) * 120
    const ear = (tx: number, a: number, b: number) => { g.beginPath(); g.moveTo(P(tx + tw), Q(66)); g.lineTo(P(a), Q(412)); g.lineTo(P(b), Q(412)); g.closePath() }
    ear(338, 206, 454); fill(pink); ear(686, 818, 570); fill(gold)
    oval(0, 0, 372 * K, 334 * K); fill(white); g.save(); g.clip(); ear(338, 206, 454); fill(INK); ear(686, 818, 570); fill(INK); g.restore()
    for (const X of [344, 680]) {
      if (c.blink < 0) { g.beginPath(); g.moveTo(P(X - 28 + look * 0.5), Q(372)); g.lineTo(P(X + 28 + look * 0.5), Q(372)); stroke(1.9, "#fffdf7") }
      else { oval(P(X + look * 0.5), Q(369), 26 * K, 27 * K); fill("#fffdf7") }
    }
    for (const X of [304, 720]) { oval(P(X + look), Q(655), 50 * K, 28 * K); fill(pink) }
    oval(0, 0, 372 * K, 334 * K); stroke(34 * K)
    g.beginPath(); g.moveTo(P(338 + tw), Q(66)); g.lineTo(P(206), Q(412)); g.lineTo(P(454), Q(412)); g.moveTo(P(686 + tw), Q(66)); g.lineTo(P(818), Q(412)); g.lineTo(P(570), Q(412))
    g.moveTo(P(338 + tw), Q(66)); g.lineTo(P(454), Q(412)); g.lineTo(P(512 + look), Q(584)); g.lineTo(P(570), Q(412)); g.lineTo(P(686 + tw), Q(66)); stroke(34 * K)
    const mx = 512 + look
    for (const s of [-42, 42]) { g.beginPath(); g.arc(P(mx + s), Q(634), 42 * K, 0, Math.PI); stroke(34 * K) }
    g.restore()
  }
}
