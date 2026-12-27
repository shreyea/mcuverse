/**
 * The 39 MCU films released as of 27 December 2026.
 *
 * Release dates and directors: Wikipedia, "List of Marvel Cinematic Universe films".
 * Story order and years: Wikipedia, "Marvel Cinematic Universe timeline", cross-checked
 * with Rotten Tomatoes. Where sources conflict, `orderNote` says so in the interface.
 * Loglines are original and deliberately stop at the premise, so they are spoiler-light.
 */
export type Film = {
  slug: string;
  title: string;
  release: string;
  director: string;
  phase: 1 | 2 | 3 | 4 | 5 | 6;
  /** When the story is set. */
  setIn: string;
  logline: string;
  /** ground, ink, accent */
  colors: [string, string, string];
  /** Present only when the film is set mainly outside the main timeline. */
  branch?: string;
  orderNote?: string;
};

export const films: Film[] = [
  { slug: "iron-man", title: "Iron Man", release: "2008-05-02", director: "Jon Favreau", phase: 1, setIn: "2010", logline: "A weapons maker is captured with his own weapons and builds a way out.", colors: ["#a3161a", "#ffe9b0", "#7fe9ff"] },
  { slug: "incredible-hulk", title: "The Incredible Hulk", release: "2008-06-13", director: "Louis Leterrier", phase: 1, setIn: "2011", logline: "Bruce Banner hides in Brazil, looking for a cure before the army finds him.", colors: ["#2f6b1f", "#e9ffd0", "#b77be0"] },
  { slug: "iron-man-2", title: "Iron Man 2", release: "2010-05-07", director: "Jon Favreau", phase: 1, setIn: "2011", logline: "The reactor keeping Tony alive is poisoning him, and a rival has the same design.", colors: ["#c23a12", "#fff0d6", "#ffd23c"] },
  { slug: "thor", title: "Thor", release: "2011-05-06", director: "Kenneth Branagh", phase: 1, setIn: "2011", logline: "A prince of Asgard is banished to New Mexico until he can lift his own hammer.", colors: ["#1e3f77", "#eaf2ff", "#ffd766"] },
  { slug: "first-avenger", title: "Captain America: The First Avenger", release: "2011-07-22", director: "Joe Johnston", phase: 1, setIn: "1943–1945", logline: "The army turns down Steve Rogers five times, then makes him its first super soldier.", colors: ["#1f3d73", "#f8efda", "#d23a30"] },
  { slug: "avengers", title: "The Avengers", release: "2012-05-04", director: "Joss Whedon", phase: 1, setIn: "2012", logline: "Six people who can barely share a room have to share a battlefield over New York.", colors: ["#3b4654", "#f3f6f8", "#59d2ff"] },
  { slug: "iron-man-3", title: "Iron Man 3", release: "2013-05-03", director: "Shane Black", phase: 2, setIn: "2013", logline: "Sleepless since New York, Tony loses his house and has to work without a suit.", colors: ["#7a1010", "#ffe6b8", "#ff9d2e"], orderNote: "Published timelines put The Dark World first, though this film is set about six months after The Avengers." },
  { slug: "dark-world", title: "Thor: The Dark World", release: "2013-11-08", director: "Alan Taylor", phase: 2, setIn: "2013", logline: "An ancient weapon wakes inside Jane Foster, and Thor needs Loki to reach it.", colors: ["#2d2f3d", "#e7e3f0", "#e0283c"], orderNote: "Its order against Iron Man 3 is disputed. Both are set in 2013." },
  { slug: "winter-soldier", title: "Captain America: The Winter Soldier", release: "2014-04-04", director: "Anthony and Joe Russo", phase: 2, setIn: "2014", logline: "Steve is hunted by his own agency and by an assassin he should not recognise.", colors: ["#58636c", "#ffffff", "#d3202b"] },
  { slug: "guardians", title: "Guardians of the Galaxy", release: "2014-08-01", director: "James Gunn", phase: 2, setIn: "2014", logline: "Five strangers break out of a space prison with an orb everyone wants and one mixtape.", colors: ["#4d2478", "#ffeac7", "#ff9a3d"] },
  { slug: "age-of-ultron", title: "Avengers: Age of Ultron", release: "2015-05-01", director: "Joss Whedon", phase: 2, setIn: "2015", logline: "Tony builds a machine to keep the peace. It decides the Avengers are the problem.", colors: ["#6d1f1b", "#e9edf0", "#ff4a35"] },
  { slug: "ant-man", title: "Ant-Man", release: "2015-07-17", director: "Peyton Reed", phase: 2, setIn: "2015", logline: "A burglar trying to go straight is hired to steal a suit that shrinks him.", colors: ["#b3231c", "#fff4e6", "#1b1a1c"] },
  { slug: "civil-war", title: "Captain America: Civil War", release: "2016-05-06", director: "Anthony and Joe Russo", phase: 3, setIn: "2016", logline: "One treaty splits the Avengers down the middle, with Steve and Tony on either side.", colors: ["#25467e", "#ffffff", "#e03a2c"] },
  { slug: "doctor-strange", title: "Doctor Strange", release: "2016-11-04", director: "Scott Derrickson", phase: 3, setIn: "2016–2017", logline: "A surgeon ruins his hands, goes looking for a cure and finds sorcery.", colors: ["#0b4a46", "#ffe7c2", "#ff9130"] },
  { slug: "guardians-2", title: "Guardians of the Galaxy Vol. 2", release: "2017-05-05", director: "James Gunn", phase: 3, setIn: "2014", logline: "Peter Quill meets his father, who happens to be a planet.", colors: ["#d2437b", "#fff3cf", "#ffd23f"] },
  { slug: "homecoming", title: "Spider-Man: Homecoming", release: "2017-07-07", director: "Jon Watts", phase: 3, setIn: "2016", logline: "Peter Parker wants to be an Avenger. Mostly he has a Spanish quiz.", colors: ["#d32a2a", "#ffffff", "#2b62c4"] },
  { slug: "ragnarok", title: "Thor: Ragnarok", release: "2017-11-03", director: "Taika Waititi", phase: 3, setIn: "2017", logline: "No hammer, bad haircut, and a gladiator ring with an old friend from work.", colors: ["#e0318c", "#fdf6d8", "#31d6d0"] },
  { slug: "black-panther", title: "Black Panther", release: "2018-02-16", director: "Ryan Coogler", phase: 3, setIn: "2016", logline: "T'Challa comes home to be king and meets the cousin his father left behind.", colors: ["#1d1630", "#f0e9ff", "#a46bff"] },
  { slug: "infinity-war", title: "Avengers: Infinity War", release: "2018-04-27", director: "Anthony and Joe Russo", phase: 3, setIn: "2018", logline: "Thanos needs six stones. The heroes have to stop him from getting even one more.", colors: ["#5a3a86", "#fff2d2", "#ffc23a"] },
  { slug: "ant-man-wasp", title: "Ant-Man and the Wasp", release: "2018-07-06", director: "Peyton Reed", phase: 3, setIn: "2018", logline: "Three days left on house arrest, and Scott is needed in the quantum realm.", colors: ["#a81f28", "#fff4dd", "#f6c62f"] },
  { slug: "captain-marvel", title: "Captain Marvel", release: "2019-03-08", director: "Anna Boden and Ryan Fleck", phase: 3, setIn: "1995", logline: "A Kree soldier crashes into a video store and finds out she used to live nearby.", colors: ["#1c3f8f", "#fff1cb", "#f3a32a"] },
  { slug: "endgame", title: "Avengers: Endgame", release: "2019-04-26", director: "Anthony and Joe Russo", phase: 3, setIn: "2018–2023", logline: "Five years after losing, the survivors find one long shot and take it.", colors: ["#40306b", "#ffffff", "#ff5a4a"] },
  { slug: "far-from-home", title: "Spider-Man: Far From Home", release: "2019-07-02", director: "Jon Watts", phase: 3, setIn: "2024", logline: "Peter's school trip through Europe keeps being interrupted by giant monsters.", colors: ["#1d1d24", "#ffffff", "#ef3434"] },
  { slug: "black-widow", title: "Black Widow", release: "2021-07-09", director: "Cate Shortland", phase: 4, setIn: "2016", logline: "On the run, Natasha goes back to the family that was only ever a cover story.", colors: ["#1c1c1f", "#f4f4f4", "#e02424"] },
  { slug: "shang-chi", title: "Shang-Chi and the Legend of the Ten Rings", release: "2021-09-03", director: "Destin Daniel Cretton", phase: 4, setIn: "2024", logline: "A San Francisco valet is called home by the father he ran away from.", colors: ["#a62015", "#fff0cf", "#4bb7ff"] },
  { slug: "eternals", title: "Eternals", release: "2021-11-05", director: "Chloé Zhao", phase: 4, setIn: "2024", logline: "Immortals who have been hiding among us for 7,000 years have to regroup.", colors: ["#18263f", "#fbeec4", "#e7b84a"] },
  { slug: "no-way-home", title: "Spider-Man: No Way Home", release: "2021-12-17", director: "Jon Watts", phase: 4, setIn: "2024", logline: "Peter asks for a spell to make people forget. The wrong people remember.", colors: ["#a11f22", "#fff6e0", "#ffb02e"] },
  { slug: "multiverse-of-madness", title: "Doctor Strange in the Multiverse of Madness", release: "2022-05-06", director: "Sam Raimi", phase: 4, setIn: "2024", logline: "A teenager who can punch holes between universes needs protecting from someone Strange trusts.", colors: ["#3a0f1e", "#ffe5d0", "#ff4131"] },
  { slug: "love-and-thunder", title: "Thor: Love and Thunder", release: "2022-07-08", director: "Taika Waititi", phase: 4, setIn: "2025", logline: "Someone is killing gods, and Thor's ex is now also Thor.", colors: ["#f0683c", "#fffbe0", "#4be0ff"], orderNote: "May overlap with Wakanda Forever and Quantumania." },
  { slug: "wakanda-forever", title: "Black Panther: Wakanda Forever", release: "2022-11-11", director: "Ryan Coogler", phase: 4, setIn: "2025", logline: "A grieving Wakanda meets another hidden nation, this one under the sea.", colors: ["#0c4a5a", "#f3ead2", "#e5c15a"], orderNote: "Dated 2025 by some sources and placed nearer 2026 by others." },
  { slug: "quantumania", title: "Ant-Man and the Wasp: Quantumania", release: "2023-02-17", director: "Peyton Reed", phase: 5, setIn: "2026", logline: "The whole family is pulled into the quantum realm, where someone is trapped.", colors: ["#5a1e7a", "#ffeedd", "#ff8a3a"] },
  { slug: "guardians-3", title: "Guardians of the Galaxy Vol. 3", release: "2023-05-05", director: "James Gunn", phase: 5, setIn: "2026", logline: "Rocket is dying, and the only file that can save him belongs to his maker.", colors: ["#23406f", "#fff0d8", "#ff8f3f"] },
  { slug: "the-marvels", title: "The Marvels", release: "2023-11-10", director: "Nia DaCosta", phase: 5, setIn: "2026", logline: "Three heroes swap places every time they use their powers.", colors: ["#a02a7c", "#fff4d6", "#ffc83a"] },
  { slug: "deadpool-wolverine", title: "Deadpool & Wolverine", release: "2024-07-26", director: "Shawn Levy", phase: 5, setIn: "2024", logline: "To save his own universe, Wade recruits the worst Wolverine he can find.", colors: ["#b3161c", "#fff7df", "#ffd21f"], branch: "Earth-10005" },
  { slug: "brave-new-world", title: "Captain America: Brave New World", release: "2025-02-14", director: "Julius Onah", phase: 5, setIn: "2027", logline: "Sam Wilson carries the shield into a conspiracy that starts in the White House.", colors: ["#3b4b62", "#ffffff", "#e5342c"] },
  { slug: "thunderbolts", title: "Thunderbolts*", release: "2025-05-02", director: "Jake Schreier", phase: 5, setIn: "2027", logline: "A group of discarded agents finds out they were sent to eliminate each other.", colors: ["#d6b21a", "#1b1a17", "#ffffff"] },
  { slug: "first-steps", title: "The Fantastic Four: First Steps", release: "2025-07-25", director: "Matt Shakman", phase: 6, setIn: "1964", logline: "In a retro-future 1960s, Earth's favourite family gets a visit from a planet eater.", colors: ["#2b7fb8", "#ffffff", "#ffd9a0"], branch: "Earth-828" },
  { slug: "brand-new-day", title: "Spider-Man: Brand New Day", release: "2026-07-31", director: "Destin Daniel Cretton", phase: 6, setIn: "2028", logline: "Four years on, Peter is a full-time Spider-Man in a city that forgot Peter Parker.", colors: ["#c5202a", "#ffffff", "#2c50b8"] },
  { slug: "doomsday", title: "Avengers: Doomsday", release: "2026-12-18", director: "Anthony and Joe Russo", phase: 6, setIn: "2028", logline: "Heroes from several worlds face one enemy: Victor von Doom.", colors: ["#173a2a", "#e6efe6", "#7ee08a"] },
];

/** Story order, by slug. */
const storyOrder = [
  "first-avenger", "first-steps", "captain-marvel", "iron-man", "iron-man-2", "incredible-hulk", "thor", "avengers",
  "dark-world", "iron-man-3", "winter-soldier", "guardians", "guardians-2", "age-of-ultron", "ant-man", "civil-war",
  "black-widow", "black-panther", "homecoming", "doctor-strange", "ragnarok", "ant-man-wasp", "infinity-war", "endgame",
  "far-from-home", "deadpool-wolverine", "shang-chi", "eternals", "no-way-home", "multiverse-of-madness",
  "wakanda-forever", "love-and-thunder", "quantumania", "guardians-3", "the-marvels", "brave-new-world",
  "thunderbolts", "brand-new-day", "doomsday",
];

const bySlug = new Map(films.map((f) => [f.slug, f]));

export function getFilm(slug: string): Film {
  const film = bySlug.get(slug);
  if (!film) throw new Error(`Unknown film: ${slug}`);
  return film;
}

export const releaseOrder = films;
export const chronologicalOrder = storyOrder.map(getFilm);

if (new Set(storyOrder).size !== films.length) {
  throw new Error("Story order must list every film exactly once.");
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Formats without Date, so server and browser time zones can never disagree. */
export function formatRelease(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}
