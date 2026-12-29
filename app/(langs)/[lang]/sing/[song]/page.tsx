import SongSheet, { sheetMeta } from "@/components/pages/SongSheet"
import type { Lang } from "@/data/words"
import { SONGS } from "@/lib/songs"

export const dynamicParams = false
export const generateStaticParams = () => SONGS.map((s) => ({ song: s.id }))
type Props = { params: Promise<{ lang: string; song: string }> }
export const generateMetadata = async ({ params }: Props) => { const p = await params; return sheetMeta(p.lang as Lang, p.song) }
export default async function Page({ params }: Props) {
  const p = await params
  return <SongSheet lang={p.lang as Lang} id={p.song} />
}
