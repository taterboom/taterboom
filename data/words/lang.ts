import type { en } from "./en"

// The part of data/words that may go to the browser: no phrases here, a page gets its own as a prop.
export type Words = typeof en
/** What a song says in another language. `words` goes by the word as written in the song. */
export type SheetWords = { name: string; by: string; note: string; lines: string[]; words: Record<string, string> }
export type Lang = "en" | "ja" | "zh"
export const LANGS: Lang[] = ["en", "ja", "zh"], TAG = { en: "en", ja: "ja", zh: "zh-Hans" } as const

/** The address of a page in a language: English has no prefix. */
export const at = (lang: Lang, path = "/") => (lang === "en" ? path : `/${lang}${path === "/" ? "" : path}`)
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w*)\}/g, (all, k) => String(v[k] ?? all))
