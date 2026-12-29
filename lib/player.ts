// Plays a song: schedules the voice and the music box a little ahead, and tells the page where it is.
import type { Song, Word } from "./songs"
import { chords, phrases, pluck, sing, vowelOf, type Sung, type Vowel } from "./voice"

export type Beat = { beat: number; line: number; word: number; kana: string; mouth: Vowel; fill: number }
type Events = { onBeat(b: Beat): void; onState(playing: boolean): void; onEnd(): void }
const AHEAD = 1.4

let shared: AudioContext | null = null
export function audio() {
  if (!shared) shared = new (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  return shared
}

export class Player {
  playing = false
  slow = false
  loop: number | null = null      // the line being repeated
  private song: Song
  private on: Events
  private out: GainNode | null = null
  private origin = 0              // the time at which beat 0 would have sounded
  private from = 0
  private sung: Sung[] = []
  private box: { at: number; midi: number; level: number }[] = []
  private si = 0
  private bi = 0
  private timer = 0
  private raf = 0

  constructor(song: Song, on: Events) { this.song = song; this.on = on; this.index() }

  private get spb() { return 60 / (this.song.bpm * (this.slow ? 0.68 : 1)) }
  get beat() { return this.playing ? (audio().currentTime - this.origin) / this.spb : this.from }

  private index() {
    this.sung = phrases(this.song.lines.flatMap((l) => l.words.flatMap((w) => w.notes)))
    this.box = chords(this.song).flatMap(({ at, tones }) => {
      const n = this.song.bar === 2 ? 4 : this.song.bar === 3 ? 3 : 8, step = this.song.bar / n, order = n === 3 ? [0, 1, 2] : [0, 2, 1, 2, 0, 2, 1, 2]
      return Array.from({ length: n }, (_, i) => ({ at: at + i * step, midi: tones[order[i]] + (i ? 12 : 0), level: i ? 0.055 : 0.11 }))
    })
  }

  load(song: Song) { this.stop(); this.song = song; this.from = 0; this.loop = null; this.index() }

  private speaker() {
    const ctx = audio(), g = ctx.createGain(), limit = ctx.createDynamicsCompressor()
    g.gain.value = 0.85; g.connect(limit).connect(ctx.destination)
    return g
  }

  play(beat = this.from) {
    this.halt()
    const ctx = audio()
    // iOS only starts sound when this is called from the tap itself
    void ctx.resume()
    this.out = this.speaker()
    this.from = beat; this.origin = ctx.currentTime + 0.18 - beat * this.spb
    this.si = this.sung.findIndex((s) => s.at >= beat - 1e-6); this.bi = this.box.findIndex((s) => s.at >= beat - 1e-6)
    if (this.si < 0) this.si = this.sung.length
    if (this.bi < 0) this.bi = this.box.length
    this.playing = true; this.on.onState(true)
    this.fill(); this.timer = window.setInterval(() => this.fill(), 200)
    const frame = () => { if (!this.playing) return; this.tick(); this.raf = requestAnimationFrame(frame) }
    this.raf = requestAnimationFrame(frame)
  }

  private fill() {
    const ctx = audio(), until = ctx.currentTime + AHEAD, at = (b: number) => this.origin + b * this.spb
    const stop = this.loop === null ? Infinity : this.lineEnd(this.loop)
    for (; this.si < this.sung.length && at(this.sung[this.si].at) < until && this.sung[this.si].at < stop - 1e-6; this.si++) {
      const s = this.sung[this.si]
      sing(ctx, this.out!, s.sound, s.notes.map((n) => ({ midi: n.midi, dur: n.beats * this.spb })), Math.max(ctx.currentTime, at(s.at)))
    }
    for (; this.bi < this.box.length && at(this.box[this.bi].at) < until && this.box[this.bi].at < stop - 1e-6; this.bi++) {
      const b = this.box[this.bi]
      pluck(ctx, this.out!, b.midi, Math.max(ctx.currentTime, at(b.at)), b.level)
    }
    // a hidden tab gets no animation frames, so the end is watched from here as well
    if (document.hidden) this.edge()
  }

  private lineEnd(i: number) { return this.song.lines[i + 1]?.at ?? this.song.beats }
  private edge() {
    if (this.loop !== null && this.beat >= this.lineEnd(this.loop)) { this.play(this.song.lines[this.loop].at); return true }
    if (this.beat >= this.song.beats) { this.stop(); this.from = 0; this.on.onEnd(); return true }
    return false
  }

  private tick() { if (!this.edge()) this.on.onBeat(this.where(this.beat)) }

  where(beat: number): Beat {
    const lines = this.song.lines
    let line = lines.findIndex((l, i) => beat < (lines[i + 1]?.at ?? Infinity))
    if (line < 0) line = lines.length - 1
    const words = lines[line].words
    let word = -1
    words.forEach((w, i) => { if (beat >= w.at) word = i })
    const w: Word | undefined = words[word], s = this.sung.find((x) => beat >= x.at && beat < x.at + x.beats * (x.kana.endsWith("っ") ? 0.6 : 0.9))
    return { beat, line, word, kana: s?.kana ?? "", mouth: s ? (s.kana.length > 1 && s.kana.endsWith("ん") && beat > s.at + s.beats * 0.55 ? "n" : vowelOf(s.sound)) : "", fill: w ? Math.min(1, Math.max(0, (beat - w.at) / (w.end - w.at))) : 0 }
  }

  /** Sing one word by itself. */
  say(w: Word) {
    this.pause()
    const ctx = audio()
    void ctx.resume(); this.out = this.speaker()
    const t = ctx.currentTime + 0.12, list = phrases(w.notes)
    for (const s of list) sing(ctx, this.out, s.sound, s.notes.map((n) => ({ midi: n.midi, dur: n.beats * this.spb })), t + (s.at - w.at) * this.spb)
    return list.map((s) => ({ kana: s.kana, mouth: vowelOf(s.sound), from: (s.at - w.at) * this.spb + 0.12, to: (s.at - w.at + s.beats) * this.spb + 0.06 }))
  }

  setSlow(slow: boolean) { const b = this.beat, was = this.playing; this.slow = slow; if (was) this.play(b) }
  pause() { if (this.playing) this.from = this.beat; this.halt(); this.on.onState(false) }
  seek(beat: number) { if (this.playing) this.play(beat); else { this.from = beat; this.on.onBeat(this.where(beat)) } }
  stop() { this.from = 0; this.halt(); this.on.onState(false) }

  private halt() {
    this.playing = false; clearInterval(this.timer); cancelAnimationFrame(this.raf)
    if (this.out) { const g = this.out, t = audio().currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.02); setTimeout(() => g.disconnect(), 200); this.out = null }
  }
}
