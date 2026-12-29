import Image from "next/image"
import Link from "next/link"
import Room from "@/components/room/Room"
import { PLAYABLE, PROJECTS, PROMPTSNIPPETS, STUDIO, TOOLS, studio, toolHref } from "@/data/projects"
import { WORDS, at, meta, type Lang } from "@/data/words"
import Langs from "./Langs"
import "@/styles/room.css"

export const homeMeta = (lang: Lang) => ({ ...meta(lang, "/", { description: WORDS[lang].description, image: "og" }), title: undefined })

const SITE = "https://www.taterboom.com"
const about = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": `${SITE}/#me`, name: "TaterBoom", url: SITE, worksFor: { "@id": "https://44san.com/#org" }, sameAs: ["https://github.com/taterboom", "https://twitter.com/didan64037534", "https://space.bilibili.com/10891731"] },
    { "@type": "Organization", "@id": "https://44san.com/#org", name: "44san", url: STUDIO, founder: { "@id": `${SITE}/#me` } },
    { "@type": "WebSite", url: SITE, name: "TaterBoom", inLanguage: ["en", "ja", "zh-Hans"], author: { "@id": `${SITE}/#me` } },
  ],
}

export default function Home({ lang }: { lang: Lang }) {
  const t = WORDS[lang], p = t.projects, [sing, snippets] = PLAYABLE
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
      <Room lang={lang} t={t}><Langs lang={lang} t={t} path="/" /></Room>
      <section className="studio" aria-label="44san">
        <div className="sheet">
          <div className="studio-head">
            <h2><a href={studio(lang)}><Image src="/assets/44san/wordmark.svg" alt="44san" width={250} height={100} unoptimized /></a></h2>
            <p>{t.studio.line}</p>
            <a className="pill" href={studio(lang)}>{t.studio.street}</a>
          </div>
          <ul className="stickers">
            {TOOLS.map((x) => (
              <li key={x.id}><a href={toolHref(x, lang)}><Image src={x.art} alt="" width={132} height={116} unoptimized /><b>{x.name}</b><span>{t.tools[x.id].desc}</span><small>{t.tools[x.id].kind}</small></a></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="projects" aria-label={p.label}>
        <ul className="playable">
          <li>
            <Image src={sing.logo} alt="" width={72} height={72} />
            <div>
              <h3>{sing.title}<span className="new">{p.new}</span></h3>
              <p>{p.sing}</p>
              <div className="acts"><a className="pill" href={at(lang, "/sing")} data-room="sing">{p.singNow}</a><Link className="quiet" href={at(lang, "/sing")}>{p.sheets}</Link></div>
            </div>
          </li>
          <li>
            <Image src={snippets.logo} alt="" width={72} height={72} />
            <div>
              <h3>{snippets.title}</h3>
              <p>{p.promptsnippets}</p>
              <div className="acts"><a className="pill" href={PROMPTSNIPPETS.site} data-room="ask">{p.tryCat}</a><a className="quiet" href={PROMPTSNIPPETS.store} target="_blank" rel="noopener noreferrer">{t.room.add}</a></div>
            </div>
          </li>
        </ul>
        <ul className="others">
          {PROJECTS.map((x) => (
            <li key={x.id}>
              <a href={x.href} target="_blank" rel="noopener noreferrer">
                <Image src={x.logo} alt="" width={48} height={48} />
                <span><b>{x.title}</b><span>{p[x.id].desc}</span><small>{p[x.id].kind}</small></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
