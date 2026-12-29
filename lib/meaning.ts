import type { Song, Word } from "./songs"
import type { Words } from "@/data/words/lang"

/** The song's own words in the language of the page. */
export function meaning(t: Words, song: Song) {
  const w = t.songs?.[song.id]
  return {
    name: w ? w.name : song.en, by: w ? w.by : song.by, note: w ? w.note : song.note ?? "",
    line: (i: number) => (w ? w.lines[i] : song.lines[i].en),
    word: (x: Word) => (w ? w.words[x.text] ?? "" : x.gloss),
  }
}
