"use client"
import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react"
import { MdiEmail, MdiGithub, MdiTwitterCircle, TablerBrandBilibili, XhsIcon } from "@/components/Icons"
import { PROMPTSNIPPETS, TOOLS, studio, toolHref } from "@/data/projects"
import { at, type Lang, type Words } from "@/data/words/lang"
import { LAMPS, parse, type Act } from "@/lib/commands"
import { SONGS, type Weather } from "@/lib/songs"
import type { Vowel } from "@/lib/voice"
import type { StreetWindow, Stop } from "@/lib/window"
import Cat, { type Face } from "./Cat"
import Lyrics, { CLOSE, Controls, Icon } from "./Lyrics"
import Prompt from "./Prompt"
import { Boombox, Curtain, Frame, Lamp, Monitor, Neon, Shelf } from "./art"
import { showMouth, useSinger } from "./useSinger"

const SOCIALS = [
  { name: "GitHub", href: "https://github.com/taterboom", Icon: MdiGithub },
  { name: "Twitter", href: "https://twitter.com/didan64037534", Icon: MdiTwitterCircle },
  { name: "Bilibili", href: "https://space.bilibili.com/10891731", Icon: TablerBrandBilibili },
  { name: "Xiaohongshu", href: "https://www.xiaohongshu.com/user/profile/60a1db900000000001000726", Icon: XhsIcon },
  { name: "Mail", href: "mailto:xuebagod@gmail.com", Icon: MdiEmail },
]
const COLORS = Object.values(LAMPS)
const plain = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** `children` hangs on the wall: the language switch. */
export default function Room({ lang, t, children }: { lang: Lang; t: Words; children: ReactNode }) {
  const w = t.room, HINT = t.prompt.hint, LOST = t.prompt.lost
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), pane = useRef<HTMLDivElement>(null), bubble = useRef<HTMLAnchorElement>(null), field = useRef<HTMLTextAreaElement>(null), out = useRef<StreetWindow | null>(null)
  const [mode, setMode] = useState<"ask" | "sing">("ask"), [weather, setWeather] = useState<Weather>("clear"), [lamp, setLamp] = useState(COLORS[0]), [act, setAct] = useState<Act | "">(""), [face, setFace] = useState<Face>("")
  const [typed, setTyped] = useState(""), [hint, setHint] = useState(HINT), [stop, setStop] = useState<Stop | null>(null), [leaving, setLeaving] = useState(false)
  const timer = useRef(0), still = useRef(false), drag = useRef({ x: 0, moved: 0, on: false })

  const onFrame = useCallback((m: Vowel, fill?: number) => { if (root.current) showMouth(root.current, m, fill) }, [])
  const singer = useSinger(SONGS[0], onFrame)

  const sky = useCallback((w: Weather) => { setWeather(w); const o = out.current; if (!o) return; if (still.current) o.snap(w); else { o.weather = w; if (w === "fireworks") o.burst(2) } }, [])
  /** Do something for a while, then go back to sitting. */
  const perform = useCallback((a: Act | "", f: Face, ms: number) => { clearTimeout(timer.current); setAct(a); setFace(f); if (ms) timer.current = window.setTimeout(() => { setAct(""); setFace("") }, ms) }, [])

  const singNow = useCallback((id?: string) => { setMode("sing"); perform("sing", "note", 0); const s = SONGS.find((x) => x.id === id) ?? singer.song; sky(s.weather); singer.play(s.id) }, [perform, sky, singer])
  const quit = () => { singer.pause(); setMode("ask"); perform("", "", 0); sky("clear") }

  const run = (text: string) => {
    const o = parse(text)
    setTyped("")
    if (!o) { perform("", "what", 2600); setHint(LOST); return }
    setHint(HINT)
    if (o.weather) sky(o.weather)
    if (o.lamp) setLamp(o.lamp)
    if (o.act === "sing") { singNow(o.song); return }
    if (o.act === "sleep") perform("sleep", "sleep", 14000)
    else if (o.act === "dance") perform("dance", "love", 7000)
    else if (o.act === "jump") { perform("jump", "wide", 1500); out.current?.hop() }
    else if (o.act === "wave") { perform("wave", "happy", 2600); out.current?.hop() }
    else perform("", o.weather === "fireworks" ? "bang" : "happy", 2200)
  }
  const boom = () => { out.current?.burst(5); if (still.current) out.current?.snap("fireworks"); perform("jump", "bang", 1500); root.current?.animate?.([{ translate: "0 0" }, { translate: "0 5px" }, { translate: "0 -3px" }, { translate: "0 0" }], still.current ? 0 : 260) }

  // the street outside
  useEffect(() => {
    let raf = 0, last = 0, seen = true, gone = false, sitting: Stop | null = null, w: StreetWindow | null = null
    const cv = canvas.current!, box = pane.current!, quiet = matchMedia("(prefers-reduced-motion: reduce)")
    still.current = quiet.matches
    const may = () => !!w && seen && !document.hidden && !still.current
    const frame = (t: number) => { raf = 0; if (!may()) return; w!.step(Math.min(0.05, (t - last) / 1000)); w!.draw(); last = t; raf = requestAnimationFrame(frame) }
    const start = () => { if (!raf && may()) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    const size = new ResizeObserver(() => w?.size()), sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; start() })
    const back = (e: PageTransitionEvent) => { if (e.persisted) { if (w) w.dawn = 0; setLeaving(false) } }
    ;(async () => {
      // the shop signs want their font, but a slow one must not keep the window empty: draw without it, and again when it comes
      const font = document.fonts.load('30px "Yusei Magic"', "44 朝カフェ").then(() => true, () => true), late = new Promise<false>((r) => setTimeout(() => r(false), 1500))
      const [{ StreetWindow }, ready] = await Promise.all([import("@/lib/window"), Promise.race([font, late])])
      if (gone) return
      w = out.current = new StreetWindow(cv, still.current, ({ cat, at }) => {
        if (cat.sitting !== sitting) { sitting = cat.sitting; setStop(sitting) }
        const el = bubble.current
        if (!el) return
        const [x, y] = at(cat.x, cat.y), W = box.clientWidth, half = el.offsetWidth / 2, inside = x > 20 && x < W - 20, left = Math.max(half + 8, Math.min(W - half - 8, x))
        el.style.transform = `translate(${left}px, ${y}px) translate(-50%, -100%)`; el.style.setProperty("--tip", `${Math.max(16, Math.min(half * 2 - 16, x - left + half))}px`)
        el.toggleAttribute("data-out", !inside)
      })
      w.size(); size.observe(cv); sight.observe(cv); box.dataset.ready = "1"; start()
      if (!ready) void font.then(() => { if (!gone) w?.repaint() })
      setTimeout(() => { if (!gone) w?.warm() }, 2500)
    })()
    document.addEventListener("visibilitychange", start); addEventListener("pageshow", back)
    return () => { gone = true; cancelAnimationFrame(raf); size.disconnect(); sight.disconnect(); clearTimeout(timer.current); document.removeEventListener("visibilitychange", start); removeEventListener("pageshow", back) }
  }, [])

  // the cat watches the pointer
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const move = (e: globalThis.PointerEvent) => { const r = root.current; if (!r || scrollY > r.offsetHeight) return; r.style.setProperty("--px", ((e.clientX / innerWidth) * 2 - 1).toFixed(3)); r.style.setProperty("--py", ((e.clientY / innerHeight) * 2 - 1).toFixed(3)) }
    addEventListener("pointermove", move, { passive: true })
    return () => removeEventListener("pointermove", move)
  }, [])

  // buttons further down the page
  useEffect(() => {
    const on = (e: globalThis.MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>("[data-room]")
      if (!a) return
      if (a.dataset.room === "hop") { out.current?.hop(); if (mode !== "sing") perform("jump", "happy", 1400); return }
      e.preventDefault(); root.current?.scrollIntoView({ behavior: still.current ? "auto" : "smooth" })
      if (a.dataset.room === "sing") singNow(); else { if (mode === "sing") { singer.pause(); setMode("ask"); perform("", "", 0) } setTimeout(() => field.current?.focus({ preventScroll: true }), 420) }
    }
    document.addEventListener("click", on)
    return () => document.removeEventListener("click", on)
  }, [singNow, mode, singer, perform])

  /** Out of the window: the room comes closer, the night turns to day, and the next page is the same street. */
  const leave = (e: MouseEvent<HTMLAnchorElement>) => {
    if (drag.current.moved > 6) { e.preventDefault(); return }
    const w = out.current, href = e.currentTarget.href
    if (!plain(e) || still.current || !w) return
    e.preventDefault(); singer.pause(); setLeaving(true)
    const t0 = performance.now(), T = 1150
    const go = (t: number) => { const u = Math.min(1, (t - t0) / T); w.dawn = u * u * (3 - 2 * u); if (u < 1) requestAnimationFrame(go) }
    requestAnimationFrame(go); setTimeout(() => location.assign(href), T + 60)
  }
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, moved: 0, on: true }; out.current?.warm() }
  const move = (e: PointerEvent) => {
    const d = drag.current, r = e.currentTarget.getBoundingClientRect(), w = out.current
    if (!w) return
    if (d.on && e.buttons) { const dx = e.clientX - d.x; d.moved += Math.abs(dx); d.x = e.clientX; if (d.moved > 6) w.pan(dx) } else if (e.pointerType === "mouse") w.hover = ((e.clientX - r.left) / r.width) * 2 - 1
  }
  const tool = TOOLS.find((t) => t.id === stop)

  return (
    <section ref={root} className="room" data-act={act || undefined} data-weather={weather} data-mode={mode} data-playing={singer.playing || undefined} data-leaving={leaving || undefined} style={{ "--lamp": lamp, "--bpm": `${60 / singer.song.bpm / (singer.slow ? 0.68 : 1)}s` } as CSSProperties}>
      <div className="wall" aria-hidden="true" />
      <div className="scene">
        <h1 className="neon"><span className="sr">TaterBoom</span><Neon /></h1>
        <button type="button" className="boom" onClick={boom} aria-label={w.boom} />
        <div className="socials" role="group" aria-label={w.online}>
          {SOCIALS.map(({ name: n, href, Icon: S }) => { const name = n === "Mail" ? w.mail : n === "Xiaohongshu" ? w.xhs : n; return <a key={name} href={href} aria-label={name} title={name} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"><S aria-hidden="true" /></a> })}
        </div>
        {children}
        <div className="shelf">
          <div className="things">{TOOLS.map((x) => <a key={x.id} href={toolHref(x, lang)}><Image src={x.art} alt="" width={132} height={116} unoptimized /><span className="tag">{x.name}</span></a>)}</div>
          <Shelf />
        </div>

        <div className="window" ref={pane}>
          <div className="pane"><canvas ref={canvas} /><div className="glass" aria-hidden="true" /></div>
          <Curtain /><Curtain flip /><Frame />
          <a className="outside" href={studio(lang)} draggable={false} onClick={leave} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current.on = false }} onPointerLeave={() => { drag.current.on = false; if (out.current) out.current.hover = null }} onPointerEnter={() => out.current?.warm()}>
            <span className="plaque"><b>{w.outside}</b><span>44san.com</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H19M13 6L19 12L13 18" /></svg></span>
          </a>
          <a ref={bubble} className="bubble" href={tool ? toolHref(tool, lang) : studio(lang)} data-on={tool ? "1" : undefined} tabIndex={-1} aria-hidden="true" onClick={leave}>{tool && <><b>{tool.name}</b><span>{t.tools[tool.id].desc}</span></>}</a>
        </div>

        <div className="desk" aria-hidden="true" />
        <a className="monitor" href={PROMPTSNIPPETS.site} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); if (mode === "sing") quit(); requestAnimationFrame(() => field.current?.focus({ preventScroll: true })) }}><Monitor text={typed} /><span className="tag">PromptSnippets</span></a>
        <button type="button" className="lamp" onClick={() => setLamp(COLORS[(COLORS.indexOf(lamp) + 1) % COLORS.length])} aria-label={w.lamp}><Lamp /></button>
        <Link className="boombox" href={at(lang, "/sing")} onClick={(e) => { if (!plain(e)) return; e.preventDefault(); if (singer.playing) singer.pause(); else singNow() }}><Boombox /><span className="tag">Sing Along Nihongo</span></Link>
        <button type="button" className="cat" onClick={() => { if (act === "sing") return; perform("jump", "happy", 1400); out.current?.hop() }} aria-label={w.pet}><Cat face={act === "sing" && !singer.playing ? "" : face} mic={mode === "sing"} /></button>
        <div className="lamplight" aria-hidden="true" />
      </div>

      <div className="console">
        {mode === "ask" ? (
          <><Prompt t={t} input={field} onText={setTyped} onRun={run} hint={hint} />
            <p className="credit">{w.like.split("{}")[0]}<a href={PROMPTSNIPPETS.site} target="_blank" rel="noopener noreferrer">PromptSnippets</a>{w.like.split("{}")[1]} <a href={PROMPTSNIPPETS.store} target="_blank" rel="noopener noreferrer">{w.add}</a></p></>
        ) : (
          <div className="karaoke">
            <Lyrics s={singer} t={t} />
            <Controls s={singer} t={t} choose={(id) => { sky(SONGS.find((x) => x.id === id)!.weather); singer.choose(id) }} />
            <a className="sheet-link" href={at(lang, `/sing/${singer.song.id}`)}>{t.sing.sheet}</a>
            <button type="button" className="key close" onClick={quit} aria-label={t.sing.stop}><Icon d={CLOSE} /></button>
          </div>
        )}
      </div>
      <div className="daylight" aria-hidden="true" />
    </section>
  )
}
