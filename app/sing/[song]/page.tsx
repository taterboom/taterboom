import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import SongStage from "@/components/room/SongStage"
import { SONGS, songById } from "@/lib/songs"
import "@/styles/room.css"
import "@/styles/sing.css"

export const dynamicParams = false
export const generateStaticParams = () => SONGS.map((s) => ({ song: s.id }))
type Props = { params: Promise<{ song: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = songById((await params).song)
  if (!s) return {}
  const title = `${s.title} (${s.reading}): sing it word by word`, description = `“${s.en}”, a Japanese school song from ${s.year}, with furigana, romaji and the meaning of every word. Press a word to hear it sung.`
  return { title, description, alternates: { canonical: `/sing/${s.id}` }, openGraph: { title, description, url: `/sing/${s.id}`, images: ["/og-sing.png"] } }
}

export default async function SongPage({ params }: Props) {
  const s = songById((await params).song)
  if (!s) notFound()
  return (
    <main className="sing-page">
      <header>
        <Link href="/" className="home">TaterBoom</Link>
        <h1><span lang="ja">{s.title}</span> {s.en}</h1>
        <p><span lang="ja">{s.reading}</span>, {s.year}. {s.by}. {s.note}</p>
      </header>
      <SongStage key={s.id} id={s.id} />
      <aside>
        <p>The songs are old enough to belong to everyone. The voice is made in your browser as it sings.</p>
        <p>For speaking rather than singing, <a href="https://japanese-pitch.44san.com/">Pitch Lab</a> predicts the pitch of any sentence. It is one of the tools at <a href="https://44san.com/">44san</a>, my studio.</p>
      </aside>
    </main>
  )
}
