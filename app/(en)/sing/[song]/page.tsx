import SongSheet, { sheetMeta } from "@/components/pages/SongSheet"
import { SONGS } from "@/lib/songs"

export const dynamicParams = false
export const generateStaticParams = () => SONGS.map((s) => ({ song: s.id }))
type Props = { params: Promise<{ song: string }> }
export const generateMetadata = async ({ params }: Props) => sheetMeta("en", (await params).song)
export default async function Page({ params }: Props) {
  return <SongSheet lang="en" id={(await params).song} />
}
