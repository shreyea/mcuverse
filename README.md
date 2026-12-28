# Splash Page

An unofficial MCU fan archive where every section is its own universe. This is the prototype.

| Route | World |
|---|---|
| `/` | A comic cover that tears open as you scroll |
| `/timeline` | All 39 films on one thread, in release or story order. `/timeline#film-slug` opens a file |
| `/heroes/iron-man` | A blueprint that assembles into a suit, 19 armours, his whole file, and the snap |
| `/heroes/doctor-strange` | A folding city, and portals you draw yourself |
| `/heroes/spider-man` | A swing down an avenue at dusk, and a web you can pull |
| `/heroes/thor` | A storm you call by scrolling, a forge, six stones to strike, and the rainbow bridge |
| `/heroes/captain-america` | A wall of 1940s posters, and a shield to ricochet |
| `/stories` | A newsstand: the whole saga in two minutes, then every film (`/stories/<film>`) and all ten heroes (`/stories/heroes/<hero>`) in plain words. Text is in `src/lib/stories.ts` |
| `/quiz` | A bargain in the Dark Dimension: ten questions, a time loop and seven fan ranks. The face is one shader in `src/components/quiz/darkScene.ts`, and a "which hero are you?" round. Questions are in `src/lib/quiz.ts` |
| `/facts` | A capsule machine you turn by hand. Facts are in `src/lib/facts.ts` |
| `/jarvis` | J.A.R.V.I.S., who answers from the site's own archive |
| `/assemble`, `/assemble/<film>` | A shawarma shop after the battle: a booth for every film, posts as kitchen tickets |
| `/mixtape` | 187 songs on a 3D cassette you wind by hand, and a tape you can make and send. `/mixtape#film-slug` loads a film |
| `/star-map` | 57 places from 39 films on one inked map, with a route to fly for each film. Places and stops are in `src/lib/places.ts` |
| `/vault` | A safe door you crack by hand, then eleven relics in 3D, each with something it does. Relic models are in `src/components/vault/relics.ts` |
| `/box-office` | Stubs, an original talking ticket, fits all 39 films around your week and saves a calendar file |
| `/profile` | Your TVA identity card, spoiler shield and film record |

## Run it

```
npm install
npm run dev
```

## Where things live

- `src/lib/films.ts`: film data, sources, and both orders
- `src/lib/characters.ts`: the shape every hero must fill, plus the ten-hero roster
- `src/lib/stark.ts`: the deeper Iron Man file: life, AIs, inventions, enemies
- `src/lib/jarvis.ts`: how J.A.R.V.I.S. understands a question. A look-up in the browser: no AI model, no key
- `src/lib/board/`: what Assemble can do, with two backends: this browser only, or a shared Supabase database
- `src/lib/rooms.ts`: every booth and its opening question
- `supabase/assemble.sql`: the database and its access rules. `scripts/test-assemble-sql.mjs` attacks them
- `src/lib/songs.ts`: every song, its film, and its Apple Music id. `tape.ts`: the visitor's own tape, and how it fits in a link
- `src/components/mixtape/tapeScene.ts`: the cassette. The reels follow real tape arithmetic: one fills as the other empties
- `src/components/<world>/`: each world's own components and CSS module
- `src/lib/store.ts`, `watched.ts`, `profile.ts`: what a visitor saves, kept in their browser only
- `src/components/Spoiler.tsx`: wrap any ending in this, name its film, and say what it hides with `about`
- `src/components/host/`: Auntie Meridiem, the original clock who sits in the corner of every page, hosts the quiz and holds the spoiler switch
- `src/components/SiteNav.tsx`: the menu. A new page needs a tile in `places` and a line in `SiteFooter.tsx`
- `src/components/SceneCanvas.tsx`, `src/lib/three/`: loads 3D scenes near the screen, and lowers resolution on slow graphics
- `src/models/shapes.ts`: sculpted 3D shapes. After editing, run `npm run models` to rebuild `public/models`
- `src/components/FilmGlyph.tsx`, `Suit.tsx`: original artwork, drawn in code

## Adding a hero

1. Fill in a `Character` in `characters.ts`. TypeScript will not let you skip a chapter.
2. Give it a page under `src/app/heroes/` with its own art direction.
3. Add its frame colours to `globals.css` and its `href` to `roster`.

## Connecting Assemble

Without these steps the site still works, but tickets stay in each visitor's own browser.

1. Create a Supabase project and run `supabase/assemble.sql` once in its SQL Editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never the secret key.
3. Under Authentication > URL Configuration, set the Site URL and allow `<your site>/assemble/**` and `<your site>/assemble` as redirects.
4. Set up custom SMTP. Supabase's own mail service only writes to your project's team, and only a couple of times an hour.
5. Rebuild. Reported posts have `hidden = true` in the `posts` table. To ban someone, add their seat id to `private.banned`.

## House rules

- Every animation has a `prefers-reduced-motion` version that still shows all the content.
- Every gesture has a button or keyboard equivalent.
- No official artwork, logos, audio or voices. Songs play in Apple Music's own embedded player, which loads only after a visitor presses Listen. Marvel and Disney own the characters and names, and this project is not affiliated with either.
