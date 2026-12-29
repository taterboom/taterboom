import { GoogleTagManager } from "@next/third-parties/google"
import type { Metadata, Viewport } from "next"
import { TAG, WORDS, meta, type Lang } from "@/data/words"
import "@/styles/globals.css"
import "@/styles/fonts.css"

export const shell = (lang: Lang): Metadata => ({
  ...meta(lang, "/", { description: WORDS[lang].description, image: "og" }),
  metadataBase: new URL("https://www.taterboom.com"),
  title: { default: "TaterBoom", template: "%s · TaterBoom" },
  icons: { icon: "/favicon.ico" },
  twitter: { card: "summary_large_image" },
})
export const viewport: Viewport = { colorScheme: "dark", themeColor: "#2b2e63" }

export default function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={TAG[lang]}>
      <body>
        {children}
        <GoogleTagManager gtmId="GTM-KKSZHSL" />
      </body>
    </html>
  )
}
