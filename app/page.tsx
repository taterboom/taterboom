import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import Room from "@/components/room/Room"
import { PLAYABLE, PROJECTS, PROMPTSNIPPETS_STORE, STUDIO, TOOLS } from "@/data/projects"
import "@/styles/room.css"

export const metadata: Metadata = { alternates: { canonical: "/" } }

const SITE = "https://www.taterboom.com"
const about = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": `${SITE}/#me`, name: "TaterBoom", url: SITE, worksFor: { "@id": "https://44san.com/#org" }, sameAs: ["https://github.com/taterboom", "https://twitter.com/didan64037534", "https://space.bilibili.com/10891731"] },
    { "@type": "Organization", "@id": "https://44san.com/#org", name: "44san", url: STUDIO, founder: { "@id": `${SITE}/#me` } },
    { "@type": "WebSite", url: SITE, name: "TaterBoom", author: { "@id": `${SITE}/#me` } },
  ],
}

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
      <Room />
      <section className="studio" aria-label="44san">
        <div className="sheet">
          <div className="studio-head">
            <h2><a href={STUDIO}><Image src="/assets/44san/wordmark.svg" alt="44san" width={250} height={100} unoptimized /></a></h2>
            <p>My studio across the road. Small tools, most of them for learning Japanese.</p>
            <a className="pill" href={STUDIO}>See the whole street</a>
          </div>
          <ul className="stickers">
            {TOOLS.map((t) => (
              <li key={t.id}><a href={t.href}><Image src={t.art} alt="" width={132} height={116} unoptimized /><b>{t.name}</b><span>{t.desc}</span><small>{t.kind}</small></a></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="projects" aria-label="Projects">
        <ul className="playable">
          {PLAYABLE.map((p) => (
            <li key={p.title}>
              <Image src={p.logo} alt="" width={72} height={72} />
              <div>
                <h3>{p.title}{p.isNew && <span className="new">new</span>}</h3>
                <p>{p.desc}</p>
                <div className="acts">
                  {p.href.startsWith("/")
                    ? <><a className="pill" href={p.href} data-room="sing">Sing now</a><Link className="quiet" href={p.href}>Song sheets</Link></>
                    : <><a className="pill" href={p.href} data-room="ask">Try it on the cat</a><a className="quiet" href={PROMPTSNIPPETS_STORE} target="_blank" rel="noopener noreferrer">Add to Chrome</a></>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <ul className="others">
          {PROJECTS.map((p) => (
            <li key={p.title}>
              <a href={p.href} target="_blank" rel="noopener noreferrer">
                <Image src={p.logo} alt="" width={48} height={48} />
                <span><b>{p.title}</b><span>{p.desc}</span><small>{p.category}</small></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
