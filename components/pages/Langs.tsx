"use client"
import type { MouseEvent } from "react"
import { LANGS, TAG, at, type Lang, type Words } from "@/data/words/lang"
import { catOn } from "@/lib/cats"
import { audio } from "@/lib/player"
import { meow } from "@/lib/voice"

const NAMES = { en: "English", ja: "日本語", zh: "中文" }
const cry = (a: HTMLElement) => { a.classList.add("cries"); setTimeout(() => a.classList.remove("cries"), 420) }

/** The language switch: 44san's three cats, each saying "meow" in its own language. The cat of this page is awake; it has nowhere to take you, so it only meows. */
export default function Langs({ lang, t, path }: { lang: Lang; t: Words; path: string }) {
  const press = (e: MouseEvent<HTMLAnchorElement>, l: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
    cry(e.currentTarget)
    if (l === lang) { e.preventDefault(); const ctx = audio(); meow(ctx, ctx.destination, l) }
  }
  return (
    <nav className="langs" aria-label={t.languages}>
      {LANGS.map((l) => (
        <a key={l} href={at(l, path)} hrefLang={TAG[l]} lang={TAG[l]} aria-label={NAMES[l]} aria-current={l === lang ? "page" : undefined} data-room={l === lang ? "hop" : undefined}
          onClick={(e) => press(e, l)} onPointerEnter={(e) => { if (e.pointerType === "mouse") cry(e.currentTarget) }}>
          <span className="cat-wall" dangerouslySetInnerHTML={{ __html: catOn(l).replace('class="cat"', 'class="peek"') }} /><span className="name">{NAMES[l]}</span>
        </a>
      ))}
    </nav>
  )
}
