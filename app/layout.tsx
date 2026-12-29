import { GoogleTagManager } from "@next/third-parties/google"
import type { Metadata, Viewport } from "next"
import "../styles/globals.css"

const description = "TaterBoom’s room: a cat that sings Japanese songs, a prompt box that tells it what to do, and a window onto the street of 44san."

export const metadata: Metadata = {
  metadataBase: new URL("https://www.taterboom.com"),
  title: { default: "TaterBoom", template: "%s · TaterBoom" },
  description,
  icons: { icon: "/favicon.ico" },
  openGraph: { title: "TaterBoom", description, url: "/", siteName: "TaterBoom", images: ["/og.png"], type: "website" },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#2b2e63" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <GoogleTagManager gtmId="GTM-KKSZHSL" />
      </body>
    </html>
  )
}
