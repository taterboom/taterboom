import Shell, { shell } from "@/components/pages/Shell"

export { viewport } from "@/components/pages/Shell"
export const metadata = { ...shell("en"), alternates: undefined }
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>
}
