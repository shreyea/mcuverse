# Marvelous Archive

An unofficial MCU fan archive where every section is its own universe. This is the prototype.

| Route | World |
|---|---|
| `/` | A comic cover that tears open as you scroll |
| `/timeline` | All 39 films on an amber TVA monitor you drag along, in release or story order. (The home page has its own compact strip of covers.) `/timeline#film-slug` opens a file |
| `/heroes/iron-man` | A full-page inked opening, his life in nine panels, a workshop (suits, reactor, AIs, inventions), and the snap |
| `/heroes/doctor-strange` | A folding city, and portals you draw yourself |
| `/heroes/spider-man` | A swing down an avenue at dusk, and a web you can pull |
| `/heroes/thor` | A storm you call by scrolling, a forge, six stones to strike, and the rainbow bridge |
| `/heroes/hulk` | A wall that cracks as his heart rate climbs, Loki on a string, and a lullaby. Facts are in `src/lib/gamma.ts` |
| `/heroes/captain-america` | A wall of 1940s posters, and a shield to ricochet |
| `/stories` | A newsstand: the whole saga in two minutes, then every film (`/stories/<film>`) and all ten heroes (`/stories/heroes/<hero>`) in plain words. Text is in `src/lib/stories.ts` |
| `/quiz` | A bargain in the Dark Dimension: ten questions, a time loop and seven fan ranks. The face is one shader in `src/components/quiz/darkScene.ts`, and a "which hero are you?" round. Questions are in `src/lib/quiz.ts` |
| `/facts` | A capsule machine you turn by hand. Facts are in `src/lib/facts.ts` |
| `/jarvis` | J.A.R.V.I.S., an AI agent who answers from the site's own archive, cites it, and can't be handed a spoiler |
| `/assemble`, `/assemble/<film>` | Live chat rooms, one for every film and one for everything, drawn as a comic as people talk |
| `/assemble/private#<code>` | A private room for two people or twenty. The code never reaches the server's logs, because it sits after the `#` |
| `/mixtape` | 187 songs on a 3D cassette you wind by hand, and a tape you can make and send. `/mixtape#film-slug` loads a film |
| `/star-map` | 57 places from 39 films on one inked map, with a route to fly for each film. Places and stops are in `src/lib/places.ts` |
| `/vault` | A safe door you crack by hand, then eleven relics in 3D, each with something it does. Relic models are in `src/components/vault/relics.ts` |
| `/profile` | Your TVA case file: identity card, spoiler shield and film record |

The name lives in one place, `src/lib/site.ts`. The logo is in `src/components/Brand.tsx`, with a copy for the browser tab in `src/app/icon.svg`.

## Run it

```
npm install
npm run dev
```

## Where things live

- `src/lib/films.ts`: film data, sources, and both orders
- `src/lib/characters.ts`: the shape every hero must fill, plus the ten-hero roster
- `src/lib/stark.ts`: the deeper Iron Man file: life, AIs, inventions, enemies
- `src/lib/agent/`: J.A.R.V.I.S. himself. See [How J.A.R.V.I.S. works](#how-jarvis-works)
- `src/lib/jarvis.ts`: his understudy. A look-up in the browser with no AI, used when there is no key or the free questions run out
- `evals/`: what he is tested on
- `src/lib/chat/`: the chat rooms, with two ways to carry them: this site's own server (`server.ts`, `own.ts`) or Supabase Realtime (`supabase.ts`)
- `src/lib/rooms.ts`: every room and its opening question
- `scripts/ink`: how the comics are drawn. No image model and no stock art: figures, places and props are sculpted from distance fields in TypeScript, lit, then inked and printed in dots. To redraw: `render.ts` (people), `places.ts`, `things.ts` and `sheets.ts` (props), then `press.py pack` writes `public/ink` and its size list. The build fails if a comic asks for a drawing that doesn't exist
- `src/lib/songs.ts`: every song, its film, and its Apple Music id. `tape.ts`: the visitor's own tape, and how it fits in a link
- `src/components/mixtape/tapeScene.ts`: the cassette. The reels follow real tape arithmetic: one fills as the other empties
- `src/components/<world>/`: each world's own components and CSS module
- `src/lib/store.ts`, `watched.ts`, `profile.ts`: what a visitor saves, kept in their browser only
- `src/components/Spoiler.tsx`: wrap any ending in this and Sue Storm hides it. Name its film, and say what it hides with `about`
- `src/components/host/`: Miss Time, the original clock who sits in the corner of every page, hosts the quiz and holds the spoiler switch
- `src/components/SiteNav.tsx`: the menu. A new page needs a tile in `places` and a line in `SiteFooter.tsx`
- `src/components/SceneCanvas.tsx`, `src/lib/three/`: loads 3D scenes near the screen, and lowers resolution on slow graphics
- `src/models/shapes.ts`: sculpted 3D shapes. After editing, run `npm run models` to rebuild `public/models`
- `src/components/FilmGlyph.tsx`, `Suit.tsx`: original artwork, drawn in code

## Adding a hero

1. Fill in a `Character` in `characters.ts`. TypeScript will not let you skip a chapter.
2. Give it a page under `src/app/heroes/` with its own art direction.
3. Add its frame colours to `globals.css` and its `href` to `roster`.

## How J.A.R.V.I.S. works

1. **Search first.** `archive.ts` turns the site's data into about 900 entries and ranks them against the question (BM25). The best few go to the AI with the question, so most answers need one request.
2. **Spoilers never reach the AI.** Entries that give away a film the visitor hasn't marked as seen are removed on the server first. The AI is told only which film they belong to.
3. **A second lock.** Models remember Marvel from their training, so `leaks.ts` checks each sentence against patterns for the big spoilers before it is sent to the page. If one matches, the answer stops there. It can only catch what is written down: a spoiler nobody listed can still get through.
4. **Tools.** He can search again, list films, plan a marathon, and open a place or page. `tools.ts` checks every argument. He gets three rounds, and the last has no tools, so he has to answer.
5. **Sources.** Answers cite numbered entries. A number that doesn't exist is removed.
6. **Voice.** With a Gemini key he speaks his answers (`voice.ts`), using one of Google's stock voices told to sound like a dry butler, not a copy of the actor. The sound is played as it arrives and moves the orb. The server signs each answer, and will only read out text it signed, so nobody can use the key to say something else. If that voice is busy or its free allowance is spent, the device's own voice takes over.
7. **Limits.** 8 questions a minute and 40 a day per visitor, and 300 a day in all. These are counted in the server's memory, so on a host that runs several copies each keeps its own count.

To switch him on, copy `.env.example` to `.env.local` and fill in one free key. On Gemini's free plan Google may use what visitors type to improve its products, and the page says so.

```
npm run eval:offline   # the search, both spoiler locks and the tools. No key, a few seconds
npm run eval           # every question to the real AI, through a running site. Slow on purpose, to stay inside the free plan. Stop and restart freely
```

## How the chat rooms work

Nobody signs up: a visitor picks a hero and a nickname. Out of the box, rooms live in the memory of the running server. That is right for your own computer or a host that runs **one** server. It does not work on a host that runs many short-lived copies, such as Vercel, because each copy would have its own rooms.

For those, connect Supabase Realtime. It needs no tables:

1. Create a free Supabase project.
2. In its Realtime settings, make sure public access to channels is allowed.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never the secret key. Set the same two on your host, then rebuild.

What keeps rooms decent: messages of at most 500 characters, a limit on how fast anyone can post, links and code shown as plain text, mute, and report (three people take a message down, or one in a room of two or three). With the site's own server these are enforced by the server. With Supabase they are enforced in each visitor's browser, so someone determined could get round the speed limit or use another person's name. There is no word filter and no moderator: add both before inviting a crowd.

## House rules

- Every animation has a `prefers-reduced-motion` version that still shows all the content.
- Every gesture has a button or keyboard equivalent.
- No official artwork, logos, audio or voices. Songs play in Apple Music's own embedded player, which loads only after a visitor presses Listen. Marvel and Disney own the characters and names, and this project is not affiliated with either.
