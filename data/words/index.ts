import type { Metadata } from "next"
import { SONGS } from "@/lib/songs"
import { en } from "./en"
import { ja } from "./ja"
import { LANGS, TAG, at, type Lang, type Words } from "./lang"
import { zh } from "./zh"

export * from "./lang"
const OG = { en: "", ja: "-ja", zh: "-zh" } as const
export const WORDS: Record<Lang, Words> = { en, ja, zh }

export const pages = (path: string) => ({ ...Object.fromEntries(LANGS.map((l) => [TAG[l], at(l, path)])), "x-default": path })
export const meta = (lang: Lang, path: string, m: { title?: string; description: string; image: string }): Metadata => ({
  title: m.title, description: m.description, alternates: { canonical: at(lang, path), languages: pages(path) },
  openGraph: { title: m.title ?? "TaterBoom", description: m.description, url: at(lang, path), siteName: "TaterBoom", images: [`/${m.image}${OG[lang]}.png`], type: "website", locale: { en: "en_US", ja: "ja_JP", zh: "zh_CN" }[lang] },
})

// every line has its translation, and every word its meaning (Japanese explains only the old words)
for (const s of SONGS) for (const l of ["ja", "zh"] as const) {
  const w = WORDS[l].songs?.[s.id]
  if (!w || w.lines.length !== s.lines.length) throw new Error(`${l}: lines of ${s.id}`)
  if (l === "zh") for (const x of s.lines.flatMap((y) => y.words)) if (!w.words[x.text]) throw new Error(`zh: ${x.text} in ${s.id}`)
}
