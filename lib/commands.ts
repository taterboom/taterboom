// What the cat understands. The prompt box runs on PromptSnippets' own rules: "/" lists snippets, Tab fills and
// moves through {{name:default}} variables.
import type { Weather } from "./songs"

export type Act = "sing" | "sleep" | "jump" | "dance" | "wave"
export type Order = { weather?: Weather; lamp?: string; act?: Act; song?: string }

export const LAMPS: Record<string, string> = { yellow: "#ffd95a", pink: "#ff8fc4", blue: "#6cb8ff", green: "#7fe3a0", purple: "#b592ff", red: "#ff6b5e", white: "#fff6e0" }
export const WEATHER: Record<string, Weather> = { snow: "snow", rain: "rain", petals: "petals", fireworks: "fireworks", "shooting stars": "stars", clear: "clear" }
export const ACTS: Act[] = ["sing", "dance", "sleep", "jump", "wave"]
export const CHOICES: Record<string, string[]> = { weather: Object.keys(WEATHER), color: Object.keys(LAMPS), action: ACTS }

export const SNIPPETS = [
  { name: "Cat", content: "Cat, please {{action:sing}}" },
  { name: "Weather", content: "Make it {{weather:snow}} outside" },
  { name: "Lamp", content: "Turn the lamp {{color:pink}}" },
  { name: "All of it", content: "I want {{weather:rain}} outside, a {{color:blue}} lamp, and the cat to {{action:dance}}" },
]

export type Variable = { start: number; end: number; name: string; value: string }
export function nextVariable(text: string, from = 0): Variable | null {
  const m = /\{\{([^{}:]*)(?::([^{}]*))?\}\}/g
  m.lastIndex = from
  const hit = m.exec(text)
  return hit ? { start: hit.index, end: hit.index + hit[0].length, name: hit[1].trim(), value: hit[2] ?? "" } : null
}
export const filled = (text: string) => text.replace(/\{\{([^{}:]*)(?::([^{}]*))?\}\}/g, (_, name, value) => value || name)

export function parse(input: string): Order | null {
  const t = ` ${filled(input).toLowerCase()} `, has = (...w: string[]) => w.some((x) => new RegExp(`(^|[^a-z])${x}([^a-z]|$)`).test(t) || (/[^\x00-\x7f]/.test(x) && t.includes(x)))
  const o: Order = {}
  if (has("snow", "snowing", "snowy", "雪", "下雪")) o.weather = "snow"
  else if (has("rain", "raining", "rainy", "雨")) o.weather = "rain"
  else if (has("petals", "petal", "blossoms", "blossom", "sakura", "spring", "桜", "樱")) o.weather = "petals"
  else if (has("fireworks", "firework", "花火", "烟花")) o.weather = "fireworks"
  else if (has("shooting stars", "shooting star", "stars", "meteor", "meteors", "星")) o.weather = "stars"
  else if (has("clear", "stop", "nothing", "晴")) o.weather = "clear"
  for (const c of Object.keys(LAMPS)) if (has(c)) o.lamp = LAMPS[c]
  if (has("sing", "singing", "song", "歌", "唱")) o.act = "sing"
  else if (has("dance", "dancing", "踊", "跳舞")) o.act = "dance"
  else if (has("sleep", "nap", "rest", "寝", "睡")) o.act = "sleep"
  else if (has("jump", "hop", "跳")) o.act = "jump"
  else if (has("wave", "hello", "hi", "こんにちは", "你好")) o.act = "wave"
  if (o.act === "sing") o.song = o.weather === "snow" ? "yuki" : o.weather === "petals" ? "haru" : o.weather === "stars" ? "furusato" : undefined
  return Object.keys(o).some((k) => o[k as keyof Order]) ? o : null
}
