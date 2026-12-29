import type { SheetWords } from "./lang"

/** Every word on the site in English. ja.ts and zh.ts have the same shape, so a missing phrase stops the build. */
export const en = {
  description: "TaterBoom’s room: a cat that sings Japanese songs, a prompt box that tells it what to do, and a window onto the street of 44san.",
  languages: "Language",
  /** Show romaji under the words: not to people who read kana. */
  romaji: true,
  room: {
    outside: "Go outside", boom: "Boom: set off fireworks", online: "Find me online", mail: "Mail", xhs: "Xiaohongshu",
    lamp: "Change the lamp color", pet: "Pet the cat", like: "This box works like {}.", add: "Add to Chrome",
  },
  prompt: {
    placeholder: "Type / to tell the cat what to do", label: "Tell the cat what to do. Type a slash for snippets.", list: "Snippets", none: "No snippet called “{}”",
    send: "Send to the cat", slash: "Slash: list snippets", choose: "Choose {}",
    hint: "Try snow, a pink lamp, or a song.", lost: "It knows weather, lamp colors, sing, dance, sleep, jump and wave.",
  },
  snippets: [
    { name: "Cat", content: "Cat, please {{action:sing}}" },
    { name: "Weather", content: "Make it {{weather:snow}} outside" },
    { name: "Lamp", content: "Turn the lamp {{color:pink}}" },
    { name: "All of it", content: "I want {{weather:rain}} outside, a {{color:blue}} lamp, and the cat to {{action:dance}}" },
  ],
  choices: {
    weather: ["snow", "rain", "petals", "fireworks", "shooting stars", "clear"],
    color: ["yellow", "pink", "blue", "green", "purple", "red", "white"],
    action: ["sing", "dance", "sleep", "jump", "wave"],
  } as Record<string, string[]>,
  sing: {
    before: "Line before", play: "Sing", pause: "Pause", next: "Next line", repeat: "Repeat this line", slow: "Slow", songs: "Songs", sheet: "Song sheet", stop: "Stop singing", from: "Sing from line {}",
    title: "{title} ({reading}): sing it word by word", description: "“{name}”, a Japanese school song from {year}, with furigana, romaji and the meaning of every word. Press a word to hear it sung.",
    intro: "{reading}, {year}. {by}. {note}",
    about: "The songs are old enough to belong to everyone. The voice is made in your browser as it sings.",
    more: "For speaking rather than singing, {pitch} predicts the pitch of any sentence. It is one of the tools at {44san}, my studio.",
  },
  studio: { line: "My studio across the road. Small tools, most of them for learning Japanese.", street: "See the whole street" },
  tools: {
    hiraishin: { desc: "Hold a key and flick to switch tabs.", kind: "Chrome extension" },
    voxcraft: { desc: "Build and edit voxel models.", kind: "Free, in your browser" },
    openkiku: { desc: "Slow down and loop audio in your terminal.", kind: "Open source" },
    pitch: { desc: "See the pitch of any Japanese sentence.", kind: "Free, in your browser" },
  },
  projects: {
    label: "Projects", new: "new", singNow: "Sing now", sheets: "Song sheets", tryCat: "Try it on the cat",
    sing: "Learn a Japanese song one word at a time. Each word lights up as the cat sings it; press one to hear it alone and see what it means.",
    promptsnippets: "Type / in any text box to insert a prompt you use often, then Tab through the parts that change. Free, no login.",
    babyrun: { desc: "A little girl, her first steps, and a playful adventure.", kind: "Indie game" },
    awesomeexport: { desc: "A more flexible image export workflow, right inside Figma.", kind: "Figma plugin" },
    tabcontroller: { desc: "A Chrome extension for easy tab movement.", kind: "Chrome extension" },
    compositex: { desc: "Build automation workflows for the things you repeat in your browser.", kind: "Browser automation" },
  },
  /** English meanings sit next to the notes in lib/songs.ts. */
  songs: null as Record<string, SheetWords> | null,
}
