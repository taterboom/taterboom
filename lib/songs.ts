// The songs. All three are Ministry of Education school songs from 1910-1914 and in the public domain.
// Melodies follow the scores on Japanese Wikipedia (雪, 春が来た, 故郷); the glosses and translations are ours.
//
// A line is a list of words: "text(reading)rest|meaning|kana:note:beats ...". "ー" carries the last vowel to the
// next note, "_" is a rest.
export type Weather = "clear" | "snow" | "rain" | "petals" | "fireworks" | "stars"
export type Syllable = { kana: string; sound: string; midi: number; beats: number; at: number }   // は the particle is written は and sung わ
export type Word = { ruby: [string, string][]; text: string; reading: string; romaji: string; gloss: string; notes: Syllable[]; at: number; end: number }
export type Line = { words: Word[]; en: string; at: number; end: number }
export type Song = { id: string; title: string; reading: string; en: string; year: number; by: string; bpm: number; bar: number; key: number; weather: Weather; lines: Line[]; beats: number; note?: string }

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export const midi = (n: string) => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n)
  if (!m) throw new Error(`note ${n}`)
  return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0)
}

const ROMAJI: Record<string, string> = Object.fromEntries(
  ("あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn " +
    "がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo").split(" ").map((s) => [s[0], s.slice(1)]))
const romaji = (kana: string, text: string) => {
  if (text === "は") return "wa"
  let out = "", double = false
  for (const k of kana) {
    if (k === "っ") { double = true; continue }
    const r = ROMAJI[k] ?? ""
    out += double && r ? (r.startsWith("ch") ? "t" : r[0]) + r : r
    double = false
  }
  return kana.endsWith("ては") ? out.replace(/ha$/, "wa") : out
}

function word(src: string, at: number): Word {
  const [shown, gloss, notes] = src.split("|")
  const ruby: [string, string][] = []
  for (const m of shown.matchAll(/([^()぀-ヿ]+)\(([^)]+)\)|([^()]+?)(?=[^()぀-ヿ]+\(|$)/g)) ruby.push(m[1] ? [m[1], m[2]] : [m[3], ""])
  let t = at
  const list: Syllable[] = notes.trim().split(/\s+/).map((n) => {
    const p = n.split(":"), rest = p[0] === "_", beats = +p[p.length - 1]
    const s = { kana: rest ? "" : p[0], sound: rest ? "" : p[0], midi: rest ? 0 : midi(p[1]), beats, at: t }
    t += beats
    return s
  })
  const reading = ruby.map(([a, b]) => b || a).join(""), text = ruby.map(([a]) => a).join("")
  const sung = list.filter((s) => s.kana), last = sung[sung.length - 1]
  if (last.kana === "は" && (text === "は" || reading.endsWith("ては"))) last.sound = "わ"
  return { ruby, text, reading, romaji: romaji(reading, text), gloss, notes: list, at, end: last.at + last.beats }
}

type Source = Omit<Song, "lines" | "beats"> & { src: [string, string[]][] }
function song({ src, ...s }: Source): Song {
  let t = 0
  const lines = src.map(([en, words]) => {
    const at = t
    const list = words.map((w) => { const x = word(w, t); t = x.notes[x.notes.length - 1].at + x.notes[x.notes.length - 1].beats; return x })
    return { words: list, en, at, end: list[list.length - 1].end }
  })
  return { ...s, lines, beats: t }
}

export const SONGS: Song[] = [
  song({
    id: "yuki", title: "雪", reading: "ゆき", en: "Snow", year: 1911, by: "Writer unknown", bpm: 92, bar: 2, key: midi("F4"), weather: "snow",
    note: "The second verse is where every Japanese child learns what cats do in winter.",
    src: [
      ["Come down, snow. Come down, hail.", [
        "雪(ゆき)|snow|ゆ:C5:.75 ー:D5:.25 き:C5:.75", "や|a call, like “oh” in “oh, snow”|や:D5:.25", "こんこ|an old chant, perhaps “come, come”|こん:C5:1 こ:A4:.5 _:.5",
        "霰(あられ)|small, soft hail|あ:A4:.75 ら:Bb4:.25 れ:A4:.75", "や|a call, like “oh” in “oh, snow”|や:Bb4:.25", "こんこ|an old chant, perhaps “come, come”|こん:A4:1 こ:F4:.5 _:.5"]],
      ["It falls and falls, and piles up fast.", [
        "降(ふ)っては|falls, and again|ふっ:A4:1 て:F4:.5 は:G4:.5", "降(ふ)っては|falls, and again|ふっ:A4:1 て:F4:.5 は:G4:.5",
        "ずんずん|quickly, without a pause|ず:A4:.75 ん:Bb4:.25 ず:C5:.5 ん:C5:.5", "積(つ)もる|to pile up|つ:G4:.75 も:A4:.25 る:G4:.5 _:.5"]],
      ["Hills and fields put on cotton caps,", [
        "山(やま)|mountain, hill|や:C5:.75 ー:D5:.25 ま:C5:.75", "も|too, also|も:D5:.25", "野原(のはら)|field|の:C5:.5 は:C5:.5 ら:A4:.5", "も|too, also|も:A4:.5",
        "綿帽子(わたぼうし)|a cap of cotton: snow on top of things|わ:A4:.75 た:Bb4:.25 ぼう:A4:.75 し:Bb4:.25", "かぶり|to put on one’s head|か:A4:.5 ぶ:A4:.5 り:F4:.5 _:.5"]],
      ["and every bare tree is in flower.", [
        "枯木(かれき)|bare tree|か:D5:1 れ:C5:.5 き:A4:.5", "残(のこ)らず|every one, none left out|の:C5:.5 こ:C5:.5 ら:A4:.5 ず:F4:.5",
        "花(はな)|flower|は:A4:.5 な:A4:.5", "が|marks what does it|が:G4:.75", "咲(さ)く|to bloom|さ:G4:.25 く:F4:1 _:1"]],
      ["Come down, snow. Come down, hail.", [
        "雪(ゆき)|snow|ゆ:C5:.75 ー:D5:.25 き:C5:.75", "や|a call, like “oh” in “oh, snow”|や:D5:.25", "こんこ|an old chant, perhaps “come, come”|こん:C5:1 こ:A4:.5 _:.5",
        "霰(あられ)|small, soft hail|あ:A4:.75 ら:Bb4:.25 れ:A4:.75", "や|a call, like “oh” in “oh, snow”|や:Bb4:.25", "こんこ|an old chant, perhaps “come, come”|こん:A4:1 こ:F4:.5 _:.5"]],
      ["It falls and falls, and still won’t stop.", [
        "降(ふ)っても|however much it falls|ふっ:A4:1 て:F4:.5 も:G4:.5", "降(ふ)っても|however much it falls|ふっ:A4:1 て:F4:.5 も:G4:.5",
        "まだ|still|ま:A4:.75 だ:Bb4:.25", "降(ふ)りやまぬ|does not stop falling (ぬ is an old ない)|ふ:C5:.5 り:C5:.5 や:G4:.75 ま:A4:.25 ぬ:G4:.5 _:.5"]],
      ["The dog runs round the garden in delight.", [
        "犬(いぬ)|dog|い:C5:.75 ー:D5:.25 ぬ:C5:.75", "は|marks the topic, said “wa”|は:D5:.25", "喜(よろこ)び|to be delighted|よ:C5:.5 ろ:C5:.5 こ:A4:.5 び:A4:.5",
        "庭(にわ)|garden|に:A4:.75 わ:Bb4:.25", "駆(か)け回(まわ)り|to run all around|か:A4:.75 け:Bb4:.25 ま:A4:.5 わ:A4:.5 り:F4:.5 _:.5"]],
      ["The cat curls up at the kotatsu.", [
        "猫(ねこ)|cat|ね:D5:1 こ:C5:.5", "は|marks the topic, said “wa”|は:A4:.5", "火燵(こたつ)|a low table with a heater under it|こ:C5:.5 た:C5:.5 つ:A4:.5", "で|at, in|で:F4:.5",
        "丸(まる)く|round, into a ball|ま:A4:.5 る:A4:.5 く:G4:.75", "なる|to become|な:G4:.25 る:F4:1 _:1"]],
    ],
  }),
  song({
    id: "haru", title: "春が来た", reading: "はるがきた", en: "Spring has come", year: 1910, by: "Takano Tatsuyuki, Okano Teiichi", bpm: 112, bar: 4, key: midi("C4"), weather: "petals",
    note: "Five lines, two verbs you already know. A good first song.",
    src: [
      ["Spring has come, spring has come.", [
        "春(はる)|spring|は:G4:1 る:E4:.5", "が|marks what does it|が:F4:.5", "来(き)た|came, has come|き:G4:1 た:A4:1",
        "春(はる)|spring|は:G4:1 る:E4:.5", "が|marks what does it|が:F4:.5", "来(き)た|came, has come|き:G4:1 た:C5:1"]],
      ["Where has it come?", ["どこ|where|ど:A4:1 こ:G4:1", "に|to|に:E4:1.5", "来(き)た|came, has come|き:C4:.5 た:D4:3 _:1"]],
      ["It has come to the hills,", ["山(やま)|mountain, hill|や:G4:1 ま:A4:.5", "に|to|に:G4:.5", "来(き)た|came, has come|き:E4:1 た:G4:1"]],
      ["it has come to the village,", ["里(さと)|village, countryside|さ:C5:1 と:D5:.5", "に|to|に:C5:.5", "来(き)た|came, has come|き:A4:1 た:C5:1"]],
      ["and it has come to the fields.", ["野(の)|field|の:G4:1", "にも|to … as well|に:E5:1 も:D5:1.5", "来(き)た|came, has come|き:G4:.5 た:C5:3 _:1"]],
    ],
  }),
  song({
    id: "furusato", title: "故郷", reading: "ふるさと", en: "Home", year: 1914, by: "Takano Tatsuyuki, Okano Teiichi", bpm: 84, bar: 3, key: midi("G4"), weather: "stars",
    note: "Many people grow up hearing うさぎおいし as “rabbits are tasty”. It is 追いし, “chased”.",
    src: [
      ["The hill where I chased rabbits,", [
        "兎(うさぎ)|rabbit|う:G4:1 さ:G4:1 ぎ:G4:1", "追(お)いし|chased (し is an old past form). Not “tasty”.|お:A4:1.5 い:B4:.5 し:A4:1", "彼(か)の|that|か:B4:1 の:B4:1", "山(やま)|mountain, hill|や:C5:1 ま:D5:2 _:1"]],
      ["the river where I caught small fish.", [
        "小鮒(こぶな)|a small crucian carp|こ:C5:1 ぶ:D5:1 な:E5:1", "釣(つ)りし|fished, caught (old past form)|つ:B4:1.5 り:C5:.5 し:B4:1", "彼(か)の|that|か:A4:1 の:A4:1", "川(かわ)|river|か:F#4:1 わ:G4:2 _:1"]],
      ["Even now I go back in dreams", [
        "夢(ゆめ)|dream|ゆ:A4:.5 ー:G4:.5 め:A4:1", "は|marks the topic, said “wa”|は:D4:1", "今(いま)|now|い:G4:.5 ー:A4:.5 ま:B4:1", "も|even, too|も:B4:1",
        "巡(めぐ)りて|keep coming round (old form of 巡って)|め:C5:.5 ー:B4:.5 ぐ:C5:1.5 ー:E5:.5 り:D5:.5 ー:C5:.5 て:B4:1 _:1"]],
      ["to the home I can’t forget.", [
        "忘(わす)れがたき|hard to forget|わ:D5:1 す:D5:1 れ:D5:1 が:G4:1.5 た:A4:.5 き:B4:1", "故郷(ふるさと)|home, the place you grew up|ふ:C5:1 る:C5:1 さ:A4:1 と:G4:2 _:1"]],
    ],
  }),
]

export const songById = (id: string | null | undefined) => SONGS.find((s) => s.id === id || s.title === id)
