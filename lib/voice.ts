// The cat's singing voice and a music box, made in the browser with Web Audio. No recordings.
// A buzzing source goes through four filters set to the shape of each vowel; consonants are short noises before it.
import type { Song, Syllable } from "./songs"

export type Vowel = "a" | "i" | "u" | "e" | "o" | "n" | ""
const ROWS: [string, Vowel][] = [
  ["あかさたなはまやらわがざだばぱゃ", "a"], ["いきしちにひみりぎじぢびぴ", "i"], ["うくすつぬふむゆるぐずづぶぷゅ", "u"],
  ["えけせてねへめれげぜでべぺ", "e"], ["おこそとのほもよろをごぞどぼぽょ", "o"], ["ん", "n"],
]
export const vowelOf = (kana: string): Vowel => ROWS.find(([row]) => row.includes(kana[0]))?.[1] ?? ""
const START: [string, string][] = [
  ["かきくけこ", "k"], ["がぎぐげご", "g"], ["さすせそ", "s"], ["し", "S"], ["ざじずぜぞ", "z"], ["たてと", "t"], ["ち", "C"], ["つ", "T"], ["だでど", "d"],
  ["なにぬねの", "n"], ["はひへほ", "h"], ["ふ", "f"], ["ばびぶべぼ", "b"], ["まみむめも", "m"], ["やゆよ", "y"], ["らりるれろ", "r"], ["わ", "w"],
]
const startOf = (kana: string) => START.find(([row]) => row.includes(kana[0]))?.[1] ?? ""

// Formants of a small head: about a fifth higher than a person's.
const SHAPE: Record<Exclude<Vowel, "">, [number, number, number, number]> = {
  a: [980, 1560, 3300, 4500], i: [360, 2850, 3700, 4700], u: [450, 1380, 2750, 4300], e: [620, 2380, 3350, 4600], o: [600, 1010, 3050, 4400], n: [300, 1250, 2700, 4300],
}
const LEVEL: Record<Exclude<Vowel, "">, [number, number, number, number]> = {
  a: [1.5, 1.5, 0.5, 0.2], i: [0.62, 1.5, 1, 0.4], u: [0.95, 1.25, 0.4, 0.14], e: [1.05, 1.5, 0.7, 0.25], o: [1.35, 1.2, 0.16, 0.08], n: [0.75, 0.1, 0.04, 0.02],
}
const TAP = [420, 1500, 2100, 4000]       // the tongue tap of らりるれろ
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)

const noises = new WeakMap<BaseAudioContext, AudioBuffer>()
function noise(ctx: BaseAudioContext) {
  let b = noises.get(ctx)
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = b.getChannelData(0)
    let s = 7
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1 }
    noises.set(ctx, b)
  }
  return b
}
function hiss(ctx: BaseAudioContext, out: AudioNode, t: number, dur: number, freq: number, q: number, level: number) {
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  n.buffer = noise(ctx); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q
  const a = Math.max(0, t)
  g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(level, a + dur * 0.25); g.gain.linearRampToValueAtTime(0, a + dur)
  n.connect(f).connect(g).connect(out); n.start(a, (freq % 97) / 100); n.stop(a + dur + 0.02)
}

/** One syllable, with every note it is carried over. `t` is when its vowel lands on the beat. */
export function sing(ctx: BaseAudioContext, out: AudioNode, kana: string, notes: { midi: number; dur: number }[], t: number) {
  const v = vowelOf(kana) || "a", c = startOf(kana), total = notes.reduce((a, n) => a + n.dur, 0)
  const clipped = kana.endsWith("っ"), nasal = kana.length > 1 && kana.endsWith("ん")
  const end = t + (clipped ? total * 0.6 : total - Math.min(0.05, total * 0.12))

  if (c === "k" || c === "g") hiss(ctx, out, t - 0.035, 0.035, v === "i" || v === "e" ? 3200 : 1900, 2.5, c === "k" ? 0.5 : 0.25)
  if (c === "t" || c === "d") hiss(ctx, out, t - 0.028, 0.028, 4300, 1.2, c === "t" ? 0.45 : 0.22)
  if (c === "b") hiss(ctx, out, t - 0.025, 0.025, 900, 1, 0.25)
  if (c === "s" || c === "z" || c === "T") hiss(ctx, out, t - 0.085, 0.1, 7200, 1.4, c === "z" ? 0.14 : 0.26)
  if (c === "S" || c === "C") hiss(ctx, out, t - 0.09, 0.105, 4300, 1.6, 0.3)
  if (c === "h" || c === "f") hiss(ctx, out, t - 0.07, 0.1, c === "f" ? 1500 : SHAPE[v][1], 1, 0.2)

  const voiced = c === "n" || c === "m" || c === "g" || c === "d" || c === "b" || c === "z" || c === "r" || c === "y" || c === "w"
  const from = Math.max(0, t - (c === "n" || c === "m" || c === "r" || c === "g" ? 0.06 : voiced ? 0.03 : 0))
  const osc = ctx.createOscillator(), soft = ctx.createOscillator(), breath = ctx.createGain(), body = ctx.createGain()
  osc.type = "sawtooth"; soft.type = "triangle"; breath.gain.value = 0.12
  const f0 = hz(notes[0].midi)
  let at = t
  for (const o of [osc, soft]) {
    // a small meow into the note: it starts under the pitch and arrives quickly
    o.frequency.setValueAtTime(f0 * 0.9, from); o.frequency.exponentialRampToValueAtTime(f0, t + 0.055)
    at = t
    notes.forEach((n, i) => { if (i) { o.frequency.setValueAtTime(hz(notes[i - 1].midi), at - 0.03); o.frequency.exponentialRampToValueAtTime(hz(n.midi), at + 0.03) } at += n.dur })
  }
  if (total > 0.45) {
    const lfo = ctx.createOscillator(), deep = ctx.createGain()
    lfo.frequency.value = 5.6; deep.gain.setValueAtTime(0, t + 0.22); deep.gain.linearRampToValueAtTime(f0 * 0.011, t + 0.5)
    lfo.connect(deep); deep.connect(osc.frequency); deep.connect(soft.frequency); lfo.start(from); lfo.stop(end + 0.1)
  }
  body.gain.setValueAtTime(0, from)
  if (c === "n" || c === "m") body.gain.linearRampToValueAtTime(0.4, from + 0.02)
  if (c === "r") { body.gain.linearRampToValueAtTime(0.7, from + 0.02); body.gain.linearRampToValueAtTime(0.06, t - 0.012); body.gain.linearRampToValueAtTime(0.06, t + 0.004) }
  if (c === "g") { body.gain.linearRampToValueAtTime(0.3, from + 0.02); body.gain.linearRampToValueAtTime(0.12, t) }
  body.gain.linearRampToValueAtTime(1, t + 0.03); body.gain.setTargetAtTime(0.78, t + 0.05, 0.12)
  body.gain.setTargetAtTime(0, end - 0.03, clipped ? 0.012 : 0.03)

  const mouth: Exclude<Vowel, ""> = v, shape = SHAPE[mouth], level = LEVEL[mouth]
  const before = c === "n" || c === "m" || c === "g" ? SHAPE.n : c === "r" ? TAP : c === "y" ? SHAPE.i : c === "w" ? SHAPE.u : null
  for (let i = 0; i < 4; i++) {
    const f = ctx.createBiquadFilter(), g = ctx.createGain()
    f.type = "bandpass"; f.Q.value = [4, 4.5, 5, 6][i]
    f.frequency.setValueAtTime((before ?? shape)[i], from); if (before) f.frequency.linearRampToValueAtTime(shape[i], t + 0.05)
    g.gain.value = level[i]
    if (nasal) { const m = t + total * 0.55; f.frequency.setValueAtTime(shape[i], m); f.frequency.linearRampToValueAtTime(SHAPE.n[i], m + 0.07); g.gain.setValueAtTime(level[i], m); g.gain.linearRampToValueAtTime(LEVEL.n[i], m + 0.07) }
    osc.connect(f).connect(g).connect(body)
  }
  // a little of the pure tone keeps the tune clear on small speakers
  soft.connect(breath).connect(body)
  const v2 = ctx.createGain(); v2.gain.value = 0.42; body.connect(v2).connect(out)
  for (const o of [osc, soft]) { o.start(from); o.stop(end + 0.2) }
}

/** One note of the music box. */
export function pluck(ctx: BaseAudioContext, out: AudioNode, m: number, t: number, level = 0.12, ring = 1.1) {
  for (const [k, a, d] of [[1, 1, 1], [3.01, 0.22, 0.35], [6.2, 0.07, 0.14]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + ring * d)
    o.connect(g).connect(out); o.start(t); o.stop(t + ring * d + 0.02)
  }
}

export type Sung = { kana: string; sound: string; notes: { midi: number; beats: number }[]; at: number; beats: number }
/** Syllables as they are sung: "ー" joins the one before it. */
export function phrases(list: Syllable[]): Sung[] {
  const out: Sung[] = []
  for (const s of list) {
    if (!s.kana) continue
    const last = out[out.length - 1]
    if (s.kana === "ー" && last) { last.notes.push({ midi: s.midi, beats: s.beats }); last.beats += s.beats }
    else out.push({ kana: s.kana, sound: s.sound, notes: [{ midi: s.midi, beats: s.beats }], at: s.at, beats: s.beats })
  }
  return out
}

/** The accompaniment: for each bar, whichever of the three plain chords holds most of the tune. */
export function chords(song: Song) {
  const all = song.lines.flatMap((l) => l.words.flatMap((w) => w.notes)), bars = Math.ceil(song.beats / song.bar)
  const kinds: [number, number[]][] = [[0, [0, 4, 7]], [7, [7, 11, 14]], [5, [5, 9, 12]]]
  return Array.from({ length: bars }, (_, b) => {
    const a = b * song.bar, z = a + song.bar
    const score = kinds.map(([, tones]) => all.reduce((sum, s) => {
      if (!s.kana) return sum
      const over = Math.min(z, s.at + s.beats) - Math.max(a, s.at)
      return over > 0 && tones.some((t) => (s.midi - song.key - t) % 12 === 0) ? sum + over + (s.at === a ? 0.4 : 0) : sum
    }, 0))
    const best = b === 0 || b === bars - 1 ? 0 : score.indexOf(Math.max(...score))
    return { at: a, tones: kinds[best][1].map((t) => song.key + t - 12) }
  })
}

/** The three cats of the language switch, with 44san's own sounds (home/ui.js there). */
export function meow(ctx: AudioContext, out: AudioNode, lang: "en" | "ja" | "zh") {
  void ctx.resume()
  const tone = (from: number, to: number, dur: number, level: number, after = 0) => {
    const t = ctx.currentTime + after, o = ctx.createOscillator(), a = ctx.createGain()
    o.type = "triangle"; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur)
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(level, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0008, t + dur)
    o.connect(a).connect(out); o.start(t); o.stop(t + dur + 0.02)
  }
  if (lang === "en") { tone(430, 820, 0.13, 0.1); tone(820, 390, 0.34, 0.1, 0.12) }
  else if (lang === "ja") { tone(720, 1080, 0.08, 0.09); tone(1080, 860, 0.46, 0.09, 0.07) }
  else { tone(640, 1000, 0.1, 0.1); tone(1000, 960, 0.3, 0.1, 0.09) }
}
