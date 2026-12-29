import Home, { homeMeta } from "@/components/pages/Home"
import type { Lang } from "@/data/words"

type Props = { params: Promise<{ lang: string }> }
export const generateMetadata = async ({ params }: Props) => homeMeta((await params).lang as Lang)
export default async function Page({ params }: Props) {
  return <Home lang={(await params).lang as Lang} />
}
