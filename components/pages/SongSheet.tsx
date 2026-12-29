import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import SongStage from "@/components/room/SongStage"
import { studio, toolHref, TOOLS } from "@/data/projects"
import { WORDS, at, fill, meta, type Lang } from "@/data/words"
import { meaning } from "@/lib/meaning"
import { songById } from "@/lib/songs"
import Langs from "./Langs"
import "@/styles/room.css"
import "@/styles/sing.css"

export function sheetMeta(lang: Lang, id: string): Metadata {
  const s = songById(id)
  if (!s) return {}
  const t = WORDS[lang], v = { title: s.title, reading: s.reading, name: meaning(t, s).name, year: s.year }
  return meta(lang, `/sing/${s.id}`, { title: fill(t.sing.title, v), description: fill(t.sing.description, v), image: "og-sing" })
}

export default function SongSheet({ lang, id }: { lang: Lang; id: string }) {
  const s = songById(id)
  if (!s) notFound()
  const t = WORDS[lang], m = meaning(t, s), pitch = TOOLS.find((x) => x.id === "pitch")!
  return (
    <main className="sing-page">
      <Langs lang={lang} t={t} path={`/sing/${s.id}`} />
      <header>
        <Link href={at(lang)} className="home">TaterBoom</Link>
        <h1><span lang="ja">{s.title}</span> {m.name}</h1>
        <p><span lang="ja">{s.reading}</span>{fill(t.sing.intro, { reading: "", year: s.year, by: m.by, note: m.note })}</p>
      </header>
      <SongStage key={s.id} id={s.id} lang={lang} t={t} />
      <aside>
        <p>{t.sing.about}</p>
        <p>{t.sing.more.split(/(\{\w+\})/).map((x, i) => (x === "{pitch}" ? <a key={i} href={toolHref(pitch, lang)}>{pitch.name}</a> : x === "{44san}" ? <a key={i} href={studio(lang)}>44san</a> : x))}</p>
      </aside>
    </main>
  )
}
