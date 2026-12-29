export type Project = {
  title: string
  href: string
  desc: string
  logo: string
  category: string
  isNew?: boolean
}
const LOGO = "/assets/projects"

/** Two that can be tried right in the room at the top of the page. */
export const PLAYABLE: Project[] = [
  {
    title: "Sing Along Nihongo",
    category: "Japanese through songs",
    href: "/sing",
    desc: "Learn a Japanese song one word at a time. Each word lights up as the cat sings it; press one to hear it alone and see what it means.",
    logo: LOGO + "/sing-along-nihongo-logo.png",
    isNew: true,
  },
  {
    title: "PromptSnippets",
    category: "Chrome extension",
    href: "https://promptsnippets.taterboom.com",
    desc: "Type / in any text box to insert a prompt you use often, then Tab through the parts that change. Free, no login.",
    logo: LOGO + "/prompt-snippets-logo-128.png",
  },
]
export const PROMPTSNIPPETS_STORE = "https://chromewebstore.google.com/detail/promptsnippets/dkafkdphnlodjiggkpbokmponlkjfaco"

/** The rest, on the shelf and in the list. */
export const PROJECTS: Project[] = [
  {
    title: "BabyRun",
    category: "Indie game",
    href: "https://taterboom.itch.io/baby-run",
    desc: "A little girl, her first steps, and a playful adventure.",
    logo: LOGO + "/babyrun-logo.png",
  },
  {
    title: "AwesomeExport",
    category: "Figma plugin",
    href: "https://www.figma.com/community/plugin/1224919959068281380/awesomeexport",
    desc: "A more flexible image export workflow, right inside Figma.",
    logo: LOGO + "/awesome-export-logo.png",
  },
  {
    title: "tab-controller",
    category: "Chrome extension",
    href: "https://chromewebstore.google.com/detail/tab-controller/bnampjhjfnfghiclahecmdkbmiebhfbo",
    desc: "A Chrome extension for easy tab movement.",
    logo: LOGO + "/tab-controller-logo-128.png",
  },
  {
    title: "CompositeX",
    category: "Browser automation",
    href: "https://compositex.taterboom.com",
    desc: "Build automation workflows for the things you repeat in your browser.",
    logo: LOGO + "/compositex-logo-128.png",
  },
]

/** The 44san tools that are open to the public and are tools rather than lessons, in the order they are shown here. */
export const STUDIO = "https://44san.com/"
export const TOOLS = [
  { id: "hiraishin", name: "hiraishin", href: "https://hiraishin.44san.com/", kind: "Chrome extension", desc: "Hold a key and flick to switch tabs.", art: "/assets/44san/hiraishin.svg" },
  { id: "voxcraft", name: "VoxCraft", href: "https://voxcraft.44san.com/", kind: "Free, in your browser", desc: "Build and edit voxel models.", art: "/assets/44san/voxcraft.svg" },
  { id: "openkiku", name: "openkiku", href: "https://44san.com/#openkiku", kind: "Open source", desc: "Slow down and loop audio in your terminal.", art: "/assets/44san/openkiku.svg" },
  { id: "pitch", name: "Pitch Lab", href: "https://japanese-pitch.44san.com/", kind: "Free, in your browser", desc: "See the pitch of any Japanese sentence.", art: "/assets/44san/pitch.svg" },
] as const
