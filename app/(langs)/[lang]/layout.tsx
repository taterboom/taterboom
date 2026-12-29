import Shell, { shell } from "@/components/pages/Shell"
import type { Lang } from "@/data/words"

export { viewport } from "@/components/pages/Shell"
export const dynamicParams = false
export const generateStaticParams = () => [{ lang: "ja" }, { lang: "zh" }]
type Props = { params: Promise<{ lang: string }>; children: React.ReactNode }
export const generateMetadata = async ({ params }: Props) => shell((await params).lang as Lang)
export default async function Layout({ params, children }: Props) {
  return <Shell lang={(await params).lang as Lang}>{children}</Shell>
}
