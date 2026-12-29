import type { MetadataRoute } from "next"
import { LANGS, at, pages } from "@/data/words"
import { SONGS } from "@/lib/songs"
const SITE = "https://www.taterboom.com"
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...SONGS.map((s) => `/sing/${s.id}`)].flatMap((path) => {
    const languages = Object.fromEntries(Object.entries(pages(path)).map(([k, v]) => [k, SITE + v]))
    return LANGS.map((l) => ({ url: SITE + at(l, path), alternates: { languages } }))
  })
}
