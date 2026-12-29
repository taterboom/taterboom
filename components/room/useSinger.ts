"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { Player, type Beat } from "@/lib/player"
import { SONGS, songById, type Song, type Word } from "@/lib/songs"
import type { Vowel } from "@/lib/voice"

export type Singer = ReturnType<typeof useSinger>

/** One song at a time, for whichever page shows it. The part that changes every frame goes to `onFrame`. */
export function useSinger(first: Song, onFrame: (m: Vowel, fill?: number) => void) {
  const [song, setSong] = useState(first), [playing, setPlaying] = useState(false), [place, setPlace] = useState({ line: 0, word: -1 })
  const [slow, setSlowState] = useState(false), [loop, setLoop] = useState(false), [picked, setPicked] = useState<{ line: number; word: number } | null>(null)
  const player = useRef<Player | null>(null), mouth = useRef(onFrame), saying = useRef<number[]>([]), looping = useRef(false)
  useEffect(() => { mouth.current = onFrame }, [onFrame])

  const get = useCallback(() => {
    if (!player.current) player.current = new Player(first, {
      onBeat(b: Beat) {
        setPlace((p) => (p.line === b.line && p.word === b.word ? p : { line: b.line, word: b.word }))
        mouth.current(b.mouth, b.fill)
      },
      onState(on) { setPlaying(on); if (!on) mouth.current("") },
      onEnd() { setPlace({ line: 0, word: -1 }) },
    })
    return player.current
  }, [first])
  const hush = useCallback(() => { saying.current.forEach(clearTimeout); saying.current = []; mouth.current("") }, [])
  useEffect(() => () => { player.current?.stop() }, [])

  const play = useCallback((id?: string) => {
    const p = get(), next = id ? songById(id) : null
    hush(); setPicked(null)
    if (next) { setSong(next); setPlace({ line: 0, word: -1 }); setLoop(false); looping.current = false; p.load(next) }
    p.play()
  }, [get, hush])
  const pause = useCallback(() => { hush(); player.current?.pause() }, [hush])
  const choose = useCallback((id: string) => { const next = songById(id) ?? SONGS[0]; hush(); setPicked(null); setSong(next); setPlace({ line: 0, word: -1 }); setLoop(false); looping.current = false; const p = get(), on = p.playing; p.load(next); if (on) p.play() }, [get, hush])
  const goLine = useCallback((i: number, start = false) => {
    const p = get()
    hush(); setPicked(null)
    setPlace({ line: i, word: -1 }); if (looping.current) p.loop = i
    if (start) p.play(song.lines[i].at); else p.seek(song.lines[i].at)
  }, [get, hush, song])
  const setSlow = useCallback((on: boolean) => { setSlowState(on); get().setSlow(on) }, [get])
  const setRepeat = useCallback((on: boolean, line: number) => { setLoop(on); looping.current = on; get().loop = on ? line : null }, [get])
  const say = useCallback((w: Word, at: { line: number; word: number }) => {
    hush(); setPicked(at); setPlace((p) => (p.line === at.line ? p : { line: at.line, word: -1 }))
    const p = get(), list = p.say(w)
    p.seek(w.at)
    for (const s of list) saying.current.push(window.setTimeout(() => mouth.current(s.mouth), s.from * 1000), window.setTimeout(() => mouth.current(""), s.to * 1000 - 40))
  }, [get, hush])
  return { song, playing, place, slow, loop, picked, play, pause, choose, goLine, setSlow, setRepeat, say }
}

/** How wide and how tall the mouth is for each vowel. */
const MOUTH: Record<Vowel, [number, number]> = { a: [1, 1], i: [1.05, 0.38], u: [0.42, 0.5], e: [0.95, 0.66], o: [0.66, 0.9], n: [0.5, 0.14], "": [0, 0] }
export function showMouth(el: HTMLElement, m: Vowel, fill?: number) {
  const [x, y] = MOUTH[m]
  el.style.setProperty("--mx", String(x)); el.style.setProperty("--my", String(y))
  if (fill !== undefined) el.style.setProperty("--fill", `${(fill * 100).toFixed(1)}%`)
}
