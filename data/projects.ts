import type { Lang } from "./words/lang"

// What each one says is in data/words, once per language.
const LOGO = "/assets/projects"

/** Two that can be tried right in the room at the top of the page. */
export const PLAYABLE = [
  { title: "Sing Along Nihongo", logo: LOGO + "/sing-along-nihongo-logo.png" },
  { title: "PromptSnippets", logo: LOGO + "/prompt-snippets-logo-128.png" },
] as const
export const PROMPTSNIPPETS = { site: "https://promptsnippets.taterboom.com", store: "https://chromewebstore.google.com/detail/promptsnippets/dkafkdphnlodjiggkpbokmponlkjfaco" }

/** The older ones, in the list at the end of the page. */
export const PROJECTS = [
  { id: "babyrun", title: "BabyRun", href: "https://taterboom.itch.io/baby-run", logo: LOGO + "/babyrun-logo.png" },
  { id: "awesomeexport", title: "AwesomeExport", href: "https://www.figma.com/community/plugin/1224919959068281380/awesomeexport", logo: LOGO + "/awesome-export-logo.png" },
  { id: "tabcontroller", title: "tab-controller", href: "https://chromewebstore.google.com/detail/tab-controller/bnampjhjfnfghiclahecmdkbmiebhfbo", logo: LOGO + "/tab-controller-logo-128.png" },
  { id: "compositex", title: "CompositeX", href: "https://compositex.taterboom.com", logo: LOGO + "/compositex-logo-128.png" },
] as const

/** 44san. Turn STUDIO_LANGS on once 44san.com/ja/ and /zh/ are live; until then every language goes to the English page. */
export const STUDIO = "https://44san.com/"
const STUDIO_LANGS = false
export const studio = (lang: Lang) => (STUDIO_LANGS && lang !== "en" ? `${STUDIO}${lang}/` : STUDIO)

/** The 44san tools that are open to the public and are tools rather than lessons, in the order they are shown here. */
export const TOOLS = [
  { id: "hiraishin", name: "hiraishin", href: "https://hiraishin.44san.com/", art: "/assets/44san/hiraishin.svg" },
  { id: "voxcraft", name: "VoxCraft", href: "https://voxcraft.44san.com/", art: "/assets/44san/voxcraft.svg" },
  { id: "openkiku", name: "openkiku", href: "https://44san.com/#openkiku", art: "/assets/44san/openkiku.svg" },
  { id: "pitch", name: "Pitch Lab", href: "https://japanese-pitch.44san.com/", art: "/assets/44san/pitch.svg" },
] as const
/** hiraishin has its own Japanese and Chinese pages, openkiku is a part of the 44san page, the others have one address. */
export const toolHref = (x: (typeof TOOLS)[number], lang: Lang) => (x.id === "openkiku" ? `${studio(lang)}#openkiku` : x.id === "hiraishin" && lang !== "en" ? `${x.href}${lang}/` : x.href)
