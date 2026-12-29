"use client"
import Link from "next/link"
import { useCallback, useRef, type CSSProperties } from "react"
import { at, fill, type Lang, type Words } from "@/data/words/lang"
import { meaning } from "@/lib/meaning"
import { SONGS, songById } from "@/lib/songs"
import type { Vowel } from "@/lib/voice"
import Cat from "./Cat"
import Lyrics, { Controls, Icon, PLAY, Ruby } from "./Lyrics"
import { showMouth, useSinger } from "./useSinger"

/** A song sheet: the cat sings at the top, every word is explained below. */
export default function SongStage({ id, lang, t }: { id: string; lang: Lang; t: Words }) {
  const root = useRef<HTMLDivElement>(null), song = songById(id) ?? SONGS[0]
  const onFrame = useCallback((m: Vowel, fill?: number) => { if (root.current) showMouth(root.current, m, fill) }, [])
  const s = useSinger(song, onFrame), { playing, place, picked } = s, m = meaning(t, song)
  return (
    <div ref={root} className="song" data-playing={playing || undefined} data-act="sing" style={{ "--bpm": `${60 / song.bpm / (s.slow ? 0.68 : 1)}s` } as CSSProperties}>
      <div className="stage">
        <div className="singer"><Cat face={playing ? "note" : ""} mic /></div>
        <div className="screen-lyrics">
          <Lyrics s={s} t={t} />
          <Controls s={s} t={t} />
        </div>
      </div>
      <nav className="tabs" aria-label={t.sing.songs}>{SONGS.map((x) => <Link key={x.id} href={at(lang, `/sing/${x.id}`)} aria-current={x.id === song.id ? "page" : undefined}><b lang="ja">{x.title}</b><span>{meaning(t, x).name || x.reading}</span></Link>)}</nav>
      <ol className="lines">
        {song.lines.map((l, i) => (
          <li key={i} data-now={place.line === i && (playing || picked) ? "1" : undefined}>
            <button type="button" className="key from" onClick={() => s.goLine(i, true)} aria-label={fill(t.sing.from, { "": i + 1 })}><Icon d={PLAY} fill /></button>
            <div>
              {m.line(i) && <p className="means">{m.line(i)}</p>}
              <ul>
                {l.words.map((w, k) => (
                  <li key={k}><button type="button" onClick={() => s.say(w, { line: i, word: k })} data-on={picked?.line === i && picked.word === k ? "1" : undefined}>
                    <b lang="ja"><Ruby w={w} /></b>{t.romaji && <i lang="ja-Latn">{w.romaji}</i>}{m.word(w) && <span>{m.word(w)}</span>}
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
