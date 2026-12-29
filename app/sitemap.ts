import type { MetadataRoute } from "next"
import { SONGS } from "@/lib/songs"
const SITE = "https://www.taterboom.com"
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, ...SONGS.map((s) => ({ url: `${SITE}/sing/${s.id}` }))]
}
