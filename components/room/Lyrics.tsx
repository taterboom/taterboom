import type { Singer } from "./useSinger"
import type { Words } from "@/data/words/lang"
import { meaning } from "@/lib/meaning"
import { SONGS, type Word } from "@/lib/songs"

export const Ruby = ({ w }: { w: Word }) => <>{w.ruby.map(([t, r], i) => (r ? <ruby key={i}>{t}<rt>{r}</rt></ruby> : <span key={i}>{t}</span>))}</>
const I = ({ d, fill }: { d: string; fill?: boolean }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
export const PLAY = "M7 4.5V19.5L20 12Z", PAUSE = "M8 5V19M16 5V19", PREV = "M15 5L8 12L15 19", NEXT = "M9 5L16 12L9 19", LOOP = "M4 11V10a4 4 0 0 1 4-4h12M17 3l3 3l-3 3M20 13v1a4 4 0 0 1-4 4H4M7 21l-3-3l3-3", CLOSE = "M6 6L18 18M18 6L6 18"
export { I as Icon }

/** The line being sung, filling in word by word. Press a word to hear it alone and read what it means. */
export default function Lyrics({ s, t }: { s: Singer; t: Words }) {
  const { song, place, picked } = s, m = meaning(t, song), line = song.lines[place.line], now = picked?.line === place.line ? picked.word : place.word, w = line.words[now]
  return (
    <div className={`lyrics${s.playing ? " on" : ""}`}>
      <div className="line" lang="ja" key={`${song.id}-${place.line}`}>
        {line.words.map((x, i) => (
          <button key={i} type="button" className={`w${i < now && !picked ? " done" : ""}${i === now ? (picked ? " picked" : " now") : ""}`} onClick={() => s.say(x, { line: place.line, word: i })} aria-label={[x.text, t.romaji && x.romaji, m.word(x)].filter(Boolean).join(", ")}>
            <span className="jp"><Ruby w={x} /></span>{t.romaji && <span className="ro" lang="ja-Latn">{x.romaji}</span>}
          </button>
        ))}
      </div>
      <p className="gloss" aria-live={picked ? "polite" : "off"}>{w && m.word(w) ? <><b lang="ja">{w.text}</b> {m.word(w)}</> : m.line(place.line)}</p>
    </div>
  )
}

export function Controls({ s, t, choose }: { s: Singer; t: Words; choose?: (id: string) => void }) {
  const { song, place, playing } = s, n = song.lines.length, w = t.sing
  return (
    <div className="controls">
      <div className="set">
        <button type="button" className="key" onClick={() => s.goLine((place.line + n - 1) % n)} aria-label={w.before}><I d={PREV} /></button>
        <button type="button" className="key big" onClick={() => (playing ? s.pause() : s.play())} aria-label={playing ? w.pause : w.play}><I d={playing ? PAUSE : PLAY} fill={!playing} /></button>
        <button type="button" className="key" onClick={() => s.goLine((place.line + 1) % n)} aria-label={w.next}><I d={NEXT} /></button>
        <button type="button" className="key" aria-pressed={s.loop} onClick={() => s.setRepeat(!s.loop, place.line)} aria-label={w.repeat}><I d={LOOP} /></button>
        <button type="button" className="key text" aria-pressed={s.slow} onClick={() => s.setSlow(!s.slow)}>{w.slow}</button>
      </div>
      {choose && <div className="set songs" role="group" aria-label={w.songs}>
        {SONGS.map((x) => <button key={x.id} type="button" className="key text" lang="ja" aria-pressed={x.id === song.id} aria-label={[x.title, meaning(t, x).name].filter(Boolean).join(", ")} onClick={() => choose(x.id)}>{x.title}</button>)}
      </div>}
    </div>
  )
}
