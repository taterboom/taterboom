// What the cat understands, in three languages. The prompt box runs on PromptSnippets' own rules: "/" lists snippets, Tab fills and
// moves through {{name:default}} variables.
import type { Weather } from "./songs"

export type Act = "sing" | "sleep" | "jump" | "dance" | "wave"
export type Order = { weather?: Weather; lamp?: string; act?: Act; song?: string }

export const LAMPS: Record<string, string> = { yellow: "#ffd95a", pink: "#ff8fc4", blue: "#6cb8ff", green: "#7fe3a0", purple: "#b592ff", red: "#ff6b5e", white: "#fff6e0" }
export type Variable = { start: number; end: number; name: string; value: string }
export function nextVariable(text: string, from = 0): Variable | null {
  const m = /\{\{([^{}:]*)(?::([^{}]*))?\}\}/g
  m.lastIndex = from
  const hit = m.exec(text)
  return hit ? { start: hit.index, end: hit.index + hit[0].length, name: hit[1].trim(), value: hit[2] ?? "" } : null
}
export const filled = (text: string) => text.replace(/\{\{([^{}:]*)(?::([^{}]*))?\}\}/g, (_, name, value) => value || name)

// every word it knows, whatever language the page is in; the snippets of each language use these (data/words)
const WEATHER: [Weather, string[]][] = [
  ["snow", ["snow", "snowing", "snowy", "雪"]], ["rain", ["rain", "raining", "rainy", "雨"]],
  ["petals", ["petals", "petal", "blossoms", "blossom", "sakura", "spring", "花びら", "花瓣", "桜", "樱", "春"]],
  ["fireworks", ["fireworks", "firework", "花火", "烟花"]], ["stars", ["shooting stars", "shooting star", "stars", "meteor", "meteors", "星"]],
  ["clear", ["clear", "stop", "nothing", "晴"]],
]
const COLOR: Record<string, string[]> = { yellow: ["黄"], pink: ["ピンク", "粉"], blue: ["青", "蓝", "藍"], green: ["緑", "みどり", "绿"], purple: ["紫"], red: ["赤", "红"], white: ["白"] }
const ACTS: [Act, string[]][] = [
  ["sing", ["sing", "singing", "song", "歌", "唱", "うた"]], ["dance", ["dance", "dancing", "踊", "おど", "ダンス", "跳舞"]], ["sleep", ["sleep", "nap", "rest", "寝", "眠", "睡"]],
  ["jump", ["jump", "hop", "跳", "ジャンプ"]], ["wave", ["wave", "hello", "hi", "こんにちは", "手を", "你好", "挥"]],
]
// words that hold another word: a blizzard of petals is not snow, and 粉红 is not red
const plain = (s: string) => s.toLowerCase().replace(/花吹雪|桜吹雪/g, "花びら").replace(/粉红|粉紅|桃色/g, "ピンク").replace(/面白/g, "")

export function parse(input: string): Order | null {
  const t = ` ${plain(filled(input))} `, has = (words: string[]) => words.some((x) => (/^[a-z ]+$/.test(x) ? new RegExp(`(^|[^a-z])${x}([^a-z]|$)`).test(t) : t.includes(x)))
  const o: Order = {}
  o.weather = WEATHER.find(([, w]) => has(w))?.[0]
  for (const c of Object.keys(LAMPS)) if (has([c, ...COLOR[c]])) o.lamp = LAMPS[c]
  o.act = ACTS.find(([, w]) => has(w))?.[0]
  if (o.act === "sing") o.song = o.weather === "snow" ? "yuki" : o.weather === "petals" ? "haru" : o.weather === "stars" ? "furusato" : undefined
  return o.weather || o.lamp || o.act ? o : null
}
