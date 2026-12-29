"use client"
import Link from "next/link"
import { useCallback, useRef, type CSSProperties } from "react"
import { SONGS, songById } from "@/lib/songs"
import type { Vowel } from "@/lib/voice"
import Cat from "./Cat"
import Lyrics, { Icon, LOOP, NEXT, PAUSE, PLAY, PREV, Ruby } from "./Lyrics"
import { showMouth, useSinger } from "./useSinger"

/** A song sheet: the cat sings at the top, every word is explained below. */
export default function SongStage({ id }: { id: string }) {
  const root = useRef<HTMLDivElement>(null), song = songById(id) ?? SONGS[0]
  const onFrame = useCallback((m: Vowel, fill?: number) => { if (root.current) showMouth(root.current, m, fill) }, [])
  const s = useSinger(song, onFrame), { playing, place, picked } = s, n = song.lines.length
  return (
    <div ref={root} className="song" data-playing={playing || undefined} data-act="sing" style={{ "--bpm": `${60 / song.bpm / (s.slow ? 0.68 : 1)}s` } as CSSProperties}>
      <div className="stage">
        <div className="singer"><Cat face={playing ? "note" : ""} mic /></div>
        <div className="screen-lyrics">
          <Lyrics s={s} />
          <div className="controls"><div className="set">
            <button type="button" className="key" onClick={() => s.goLine((place.line + n - 1) % n)} aria-label="Line before"><Icon d={PREV} /></button>
            <button type="button" className="key big" onClick={() => (playing ? s.pause() : s.play())} aria-label={playing ? "Pause" : "Sing"}><Icon d={playing ? PAUSE : PLAY} fill={!playing} /></button>
            <button type="button" className="key" onClick={() => s.goLine((place.line + 1) % n)} aria-label="Next line"><Icon d={NEXT} /></button>
            <button type="button" className="key" aria-pressed={s.loop} onClick={() => s.setRepeat(!s.loop, place.line)} aria-label="Repeat this line"><Icon d={LOOP} /></button>
            <button type="button" className="key text" aria-pressed={s.slow} onClick={() => s.setSlow(!s.slow)}>Slow</button>
          </div></div>
        </div>
      </div>
      <nav className="tabs" aria-label="Songs">{SONGS.map((x) => <Link key={x.id} href={`/sing/${x.id}`} aria-current={x.id === song.id ? "page" : undefined}><b lang="ja">{x.title}</b><span>{x.en}</span></Link>)}</nav>
      <ol className="lines">
        {song.lines.map((l, i) => (
          <li key={i} data-now={place.line === i && (playing || picked) ? "1" : undefined}>
            <button type="button" className="key from" onClick={() => s.goLine(i, true)} aria-label={`Sing from line ${i + 1}`}><Icon d={PLAY} fill /></button>
            <div>
              <p className="en">{l.en}</p>
              <ul>
                {l.words.map((w, k) => (
                  <li key={k}><button type="button" onClick={() => s.say(w, { line: i, word: k })} data-on={picked?.line === i && picked.word === k ? "1" : undefined}>
                    <b lang="ja"><Ruby w={w} /></b><i lang="ja-Latn">{w.romaji}</i><span>{w.gloss}</span>
                  </button></li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
