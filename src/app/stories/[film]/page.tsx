import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoverArt, Strip } from "@/components/comic/Comic";
import c from "@/components/comic/comic.module.css";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { Issue, inks } from "@/components/stories/Issue";
import { SeenIt } from "@/components/stories/Reader";
import { boardFor, coverFor } from "@/lib/boards";
import { roster } from "@/lib/characters";
import { facts } from "@/lib/facts";
import { films, formatRelease, getFilm } from "@/lib/films";
import { length, runtime } from "@/lib/marathon";
import { lives, stories } from "@/lib/stories";

type Props = { params: Promise<{ film: string }> };
// Every address is built ahead of time, so there is nothing to wait for.
export const instant = false;
export const generateStaticParams = () => films.map((f) => ({ film: f.slug }));
const find = async (p: Props["params"]) => { const { film } = await p; return films.find((f) => f.slug === film); };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const f = await find(params); return f ? { title: `${f.title}, the comic`, description: stories[f.slug].pitch } : {}; }

/** One film, told as one comic: a cover, three pages of panels (the last one sealed), then the back pages. */
export default async function FilmStory({ params }: Props) {
  const f = await find(params);
  if (!f) notFound();
  const n = films.indexOf(f), t = stories[f.slug], b = boardFor(f.slug), next = films[n + 1] ?? films[0], extra = facts.filter((x) => x.film === f.slug), who = lives.filter((l) => l.chapters.some((x) => x.film === f.slug));
  return (
    <>
      <main id="main" data-world="story" className={c.issue} style={inks(f.colors)}>
        <header className={c.cover}>
          <div className={c.top}>
            <p className={c.corner}><i aria-hidden="true"><FilmGlyph slug={f.slug} /></i><b>No. {n + 1}</b><span>{f.release.slice(0, 4)}</span></p>
            <h1 data-long={f.title.length > 22 || undefined} style={{ "--n": f.title.length, "--w": Math.max(...f.title.split(/[\s-]+/).map((w) => w.length)) } as CSSProperties}>{f.title}</h1>
          </div>
          <CoverArt shot={coverFor(f.slug)} seed={n + 1} />
          <div className={c.bottom}><p>{t.pitch}</p><div className={c.code} aria-hidden="true"><i /><span>{length(runtime(f))} in a cinema</span></div></div>
        </header>

        <section className={c.page} aria-labelledby="p1"><div className={c.heading}><h2 id="p1">It begins</h2><span>Page 1</span></div><Strip shots={b.start} seed={n + 1} /></section>
        <section className={c.page} aria-labelledby="p2"><div className={c.heading}><h2 id="p2">Then</h2><span>Page 2</span></div><Strip shots={b.middle} seed={n + 2} /></section>
        <section className={c.page} data-dark aria-labelledby="p3"><div className={c.heading}><h2 id="p3">How it ends</h2><span>Page 3</span></div><Spoiler film={f.slug} about={t.hides}><Strip shots={b.end} seed={n + 3} /></Spoiler></section>

        <div className={c.back}>
          {extra.length > 0 && <section className={c.letters} aria-labelledby="trivia"><h2 id="trivia">Worth knowing at a party</h2><ul>{extra.map((x) => <li key={x.id}><Spoiler film={x.spoils} about="a surprise"><p>{x.text}</p></Spoiler></li>)}</ul></section>}
          <section className={c.credits} aria-labelledby="made"><h2 id="made">The small print</h2>
            <dl><div><dt>Opened</dt><dd>{formatRelease(f.release)}</dd></div><div><dt>Directed by</dt><dd>{f.director}</dd></div><div><dt>Runs</dt><dd>{length(runtime(f))}</dd></div><div><dt>Set in</dt><dd>{f.setIn}</dd></div></dl>
            <SeenIt film={f.slug} />
          </section>
          <section className={c.more} aria-label="Go further">
            {who.length > 0 && <><h2>Who’s in it</h2><ul>{who.map((l) => <li key={l.id}><Link href={`/stories/heroes/${l.id}`}>{roster.find((h) => h.id === l.id)?.name}</Link></li>)}</ul></>}
            <h2>Go further</h2>
            <ul><li><Link href={`/star-map#film=${f.slug}`}>Fly its route</Link></li><li><Link href={`/mixtape#${f.slug}`}>Play its songs</Link></li><li><Link href={`/assemble/${f.slug}`}>Argue about it</Link></li></ul>
          </section>
          <section className={c.ads} aria-labelledby="before">
            <h2 id="before">{t.first ? "Better if you’ve seen" : "You can start here"}</h2>
            {t.first ? <ul>{t.first.map((x) => <li key={x}><Issue film={getFilm(x)} line={stories[x].pitch} /></li>)}</ul> : <p>No homework. This one stands on its own.</p>}
          </section>
        </div>
      </main>
      <SiteFooter next={{ href: `/stories/${next.slug}`, label: next.title, line: next === films[0] ? "Back to the first issue" : "Next issue" }} />
    </>
  );
}
