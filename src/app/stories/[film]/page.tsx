import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { Issue, inks } from "@/components/stories/Issue";
import { SeenIt } from "@/components/stories/Reader";
import s from "@/components/stories/stories.module.css";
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
export async function generateMetadata({ params }: Props): Promise<Metadata> { const f = await find(params); return f ? { title: `${f.title}, the story`, description: stories[f.slug].pitch } : {}; }

export default async function FilmStory({ params }: Props) {
  const f = await find(params);
  if (!f) notFound();
  const t = stories[f.slug], next = films[films.indexOf(f) + 1] ?? films[0], extra = facts.filter((x) => x.film === f.slug), who = lives.filter((l) => l.chapters.some((c) => c.film === f.slug));
  return (
    <>
      <main id="main" data-world="story" className={s.book} style={inks(f.colors)}>
        <header className={s.splash}>
          <i aria-hidden="true"><FilmGlyph slug={f.slug} /></i>
          <div><h1 data-long={f.title.length > 24 || undefined}>{f.title}</h1><p>{t.pitch}</p></div>
        </header>
        <div className={s.pages}>
          <article className={s.column}>
            <h2>It begins</h2><p className={s.drop}>{t.start}</p>
            <h2>Then</h2><p>{t.middle}</p>
            <h2>How it ends</h2><Spoiler film={f.slug} about={t.hides}><p>{t.end}</p></Spoiler>
          </article>
          <aside className={s.side}>
            <dl><div><dt>Opened</dt><dd>{formatRelease(f.release)}</dd></div><div><dt>Directed by</dt><dd>{f.director}</dd></div><div><dt>Runs</dt><dd>{length(runtime(f))}</dd></div><div><dt>Set in</dt><dd>{f.setIn}</dd></div></dl>
            <SeenIt film={f.slug} />
            {who.length > 0 && <><h2>Who’s in it</h2><ul className={s.who}>{who.map((l) => <li key={l.id}><Link href={`/stories/heroes/${l.id}`}>{roster.find((h) => h.id === l.id)?.name}</Link></li>)}</ul></>}
            <h2>Go further</h2>
            <ul className={s.who}><li><Link href={`/star-map#film=${f.slug}`}>Fly its route</Link></li><li><Link href={`/mixtape#${f.slug}`}>Play its songs</Link></li><li><Link href={`/assemble/${f.slug}`}>Argue about it</Link></li></ul>
          </aside>
        </div>
        {extra.length > 0 && <section className={s.trivia} aria-labelledby="trivia"><h2 id="trivia">Worth knowing at a party</h2><ul>{extra.map((x) => <li key={x.id}><Spoiler film={x.spoils} about="a surprise"><p>{x.text}</p></Spoiler></li>)}</ul></section>}
        <section className={s.before} aria-labelledby="before">
          <h2 id="before">{t.first ? "Better if you’ve seen" : "You can start here"}</h2>
          {t.first ? <ul>{t.first.map((x) => <li key={x}><Issue film={getFilm(x)} line={stories[x].pitch} /></li>)}</ul> : <p>No homework. This one stands on its own.</p>}
        </section>
      </main>
      <SiteFooter next={{ href: `/stories/${next.slug}`, label: next.title, line: next === films[0] ? "Back to the first issue" : "Next issue" }} />
    </>
  );
}
