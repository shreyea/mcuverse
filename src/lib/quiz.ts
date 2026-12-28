"use client";
import { getFilm } from "./films";
import { createStore } from "./store";

/** The first answer is the right one; the show shuffles them. Checked against the same sources as facts.ts. */
export type Question = { id: string; level: 1 | 2 | 3; film: string; ask: string; answers: [string, string, string, string]; why: string; spoils?: string };

export const questions: Question[] = [
  // 1: anyone who has seen a few, or a good guesser
  { id: "hammer", level: 1, film: "thor", ask: "What does Thor’s hammer want from whoever picks it up?", answers: ["That they are worthy", "That they are a god", "That they say its name", "That they are strong"], why: "Odin whispers the rule as he throws it to Earth. Strength has nothing to do with it." },
  { id: "suit-cave", level: 1, film: "iron-man", ask: "Where does Tony Stark build his first suit?", answers: ["In a cave", "In a garage", "In a submarine", "In a school lab"], why: "With a box of scraps, as a very angry man later points out." },
  { id: "groot-words", level: 1, film: "guardians", ask: "How many words does Groot need for a whole conversation?", answers: ["Three", "One", "Seven", "None, he sings"], why: "“I am Groot.” Rocket understands every one." },
  { id: "shield-metal", level: 1, film: "first-avenger", ask: "What is Captain America’s shield made of?", answers: ["Vibranium", "Adamantium", "Titanium", "Uru"], why: "The same rare metal Wakanda is built on. Uru is Thor’s hammer." },
  { id: "stones", level: 1, film: "infinity-war", ask: "How many Infinity Stones are there?", answers: ["Six", "Five", "Seven", "Ten"], why: "Space, mind, reality, power, time and soul." },
  { id: "wakanda-king", level: 1, film: "black-panther", ask: "Which country does the Black Panther protect?", answers: ["Wakanda", "Sokovia", "Latveria", "Genosha"], why: "It hides the best technology on Earth behind the look of a poor farming country." },
  { id: "strange-job", level: 1, film: "doctor-strange", ask: "What was Stephen Strange before he learned magic?", answers: ["A surgeon", "A stage magician", "A lawyer", "A dentist"], why: "One of the best, as he would tell you. A car crash ruined his hands." },
  { id: "ant-man-job", level: 1, film: "ant-man", ask: "What was Scott Lang in prison for?", answers: ["Burglary", "Shoplifting ants", "Speeding", "Forging money"], why: "Being good at breaking in is exactly why Hank Pym picks him." },
  { id: "loki-family", level: 1, film: "thor", ask: "What is Loki to Thor?", answers: ["His adopted brother", "His cousin", "His uncle", "His best friend"], why: "It comes up a lot, usually when Loki has just done something." },
  { id: "peter-borough", level: 1, film: "homecoming", ask: "Which part of New York is Spider-Man from?", answers: ["Queens", "Brooklyn", "Harlem", "Staten Island"], why: "Steve Rogers is the one from Brooklyn. They compare notes at an airport." },
  { id: "rocket-animal", level: 1, film: "guardians", ask: "What animal does Rocket look like?", answers: ["A raccoon", "A fox", "A badger", "A red panda"], why: "Don’t say it to him." },
  { id: "food", level: 1, film: "avengers", ask: "What do the Avengers eat after saving New York?", answers: ["Shawarma", "Pizza", "Cheeseburgers", "Pancakes"], why: "Filmed the day after the premiere, in complete and tired silence." },
  { id: "hulk-trigger", level: 1, film: "incredible-hulk", ask: "What turns Bruce Banner into the Hulk?", answers: ["Getting too worked up", "Moonlight", "A magic word", "Water"], why: "Anger, or anything that sends his heart rate up." },
  { id: "bucky-arm", level: 1, film: "winter-soldier", ask: "What is unusual about the Winter Soldier?", answers: ["He has a metal arm", "He can fly", "He is invisible", "He is a robot"], why: "And a very old connection to someone in the film." },
  { id: "four", level: 1, film: "first-steps", ask: "Which of these is NOT a member of the Fantastic Four?", answers: ["Natasha Romanoff", "Sue Storm", "Ben Grimm", "Johnny Storm"], why: "She is Black Widow. The fourth of the Four is Reed Richards." },
  { id: "bugs", level: 1, film: "ant-man", ask: "Besides shrinking, what can Ant-Man do?", answers: ["Talk to ants", "Spit acid", "Walk through walls", "Read minds"], why: "He gives his favourites names." },
  // 2: you pay attention
  { id: "vault-year", level: 2, film: "captain-marvel", ask: "What year does Captain Marvel crash into a video shop?", answers: ["1995", "1985", "1989", "2001"], why: "Straight through the roof of a Blockbuster." },
  { id: "yinsen", level: 2, film: "iron-man", ask: "Who helps Tony escape from the cave?", answers: ["Yinsen", "Stane", "Rhodey", "Coulson"], why: "A doctor and fellow prisoner. He is the reason Tony lives long enough to change." },
  { id: "accords", level: 2, film: "civil-war", ask: "What are the Avengers arguing about in Civil War?", answers: ["Being controlled by the United Nations", "Who leads the team", "Where to live", "Whether to go into space"], why: "The Sokovia Accords. Tony signs, and Steve won’t." },
  { id: "ego", level: 2, film: "guardians-2", ask: "Peter Quill finally meets his father. What is his father?", answers: ["A planet", "A pirate", "A king", "A star"], why: "His name is Ego, which should have been a clue." },
  { id: "sakaar", level: 2, film: "ragnarok", ask: "Who does Thor have to fight in the arena on Sakaar?", answers: ["The Hulk", "Loki", "Surtur", "Valkyrie"], why: "“He’s a friend from work!” A child visiting the set came up with that." },
  { id: "ferry", level: 2, film: "homecoming", ask: "What gets split in half in Spider-Man: Homecoming?", answers: ["A ferry", "A train", "A bridge", "The school"], why: "Peter nearly holds it together. Tony has to do the rest, and takes his suit away." },
  { id: "goose-eats", level: 2, film: "captain-marvel", spoils: "captain-marvel", ask: "What does Goose the cat swallow?", answers: ["The Tesseract", "Fury’s eye", "A spaceship key", "The Aether"], why: "She brings it back up on Fury’s desk, some time later." },
  { id: "house-arrest", level: 2, film: "ant-man-wasp", ask: "Why is Scott stuck at home in Ant-Man and the Wasp?", answers: ["House arrest", "A broken leg", "He’s shrunk", "He’s hiding from Thanos"], why: "The price of flying to Germany to help Captain America." },
  { id: "rings", level: 2, film: "shang-chi", ask: "What was Shang-Chi’s job in San Francisco?", answers: ["Parking cars", "Driving a bus", "Teaching karate", "Cooking"], why: "He and Katy are valets. She turns out to be good at driving buses." },
  { id: "quantum-lost", level: 2, film: "ant-man-wasp", ask: "Who was lost in the quantum realm in 1987?", answers: ["Janet van Dyne", "Hope van Dyne", "Peggy Carter", "Maria Rambeau"], why: "Hank’s wife and Hope’s mother. She shrank between atoms to stop a missile." },
  { id: "beck", level: 2, film: "far-from-home", ask: "What does Peter hand over to Quentin Beck?", answers: ["Tony’s glasses", "His mask", "Thor’s hammer", "His web-shooters"], why: "They are called E.D.I.T.H. and control an army of drones." },
  { id: "swap", level: 2, film: "the-marvels", ask: "What happens when the three Marvels use their powers at once?", answers: ["They swap places", "They swap voices", "They fall asleep", "They go back in time"], why: "It’s hardest on Kamala’s family, and their furniture." },
  { id: "tva", level: 2, film: "deadpool-wolverine", ask: "Which office sends Wade Wilson to the end of time?", answers: ["The TVA", "S.H.I.E.L.D.", "The CIA", "Damage Control"], why: "The Time Variance Authority. They keep the timelines tidy." },
  { id: "surfer", level: 2, film: "first-steps", ask: "What does Galactus want to do to Earth?", answers: ["Eat it", "Freeze it", "Buy it", "Move in"], why: "He has been hungry for a very long time." },
  { id: "extremis", level: 2, film: "iron-man-3", ask: "What does Tony do before the Mandarin’s helicopters arrive?", answers: ["Gives out his address on TV", "Sells the house", "Hides in New York", "Calls the Avengers"], why: "It works, in the sense that they come." },
  { id: "talokan", level: 2, film: "wakanda-forever", ask: "Where is Namor’s kingdom, Talokan?", answers: ["Under the sea", "On the Moon", "In the Arctic", "Inside a volcano"], why: "It has vibranium too, which Wakanda did not see coming." },
  { id: "worthy", level: 2, film: "age-of-ultron", spoils: "age-of-ultron", ask: "Who hands Thor his hammer as if it were nothing?", answers: ["Vision", "Ultron", "Hawkeye", "Nick Fury"], why: "He is a few minutes old. It settles the question of whether to trust him." },
  { id: "jane", level: 2, film: "love-and-thunder", ask: "Who is holding Thor’s old hammer when he gets home to New Asgard?", answers: ["Jane Foster", "Valkyrie", "Sif", "Loki"], why: "The hammer had been broken. It put itself back together for her." },
  { id: "bob", level: 2, film: "thunderbolts", ask: "What is the name of the confused man they find in the vault?", answers: ["Bob", "Bill", "Bruce", "Barry"], why: "Just Bob. It gets more complicated." },
  // 3: you have seen them more than once
  { id: "futures", level: 3, film: "infinity-war", ask: "How many futures does Doctor Strange look at on Titan?", answers: ["14,000,605", "14,605,000", "1,400,605", "41,000,605"], why: "They win in one." },
  { id: "tape-date", level: 3, film: "civil-war", spoils: "civil-war", ask: "In which year did the Winter Soldier kill Tony’s parents?", answers: ["1991", "1989", "1995", "1978"], why: "Zemo has the tape. It is the only thing in the room that he needs." },
  { id: "hulk-bpm", level: 3, film: "incredible-hulk", ask: "At what heart rate does Banner change in The Incredible Hulk?", answers: ["200", "150", "180", "240"], why: "He wears a monitor on his wrist to keep an eye on it." },
  { id: "blackbird", level: 3, film: "incredible-hulk", ask: "What is Bruce’s online helper called before he meets him?", answers: ["Mr. Blue", "Mr. Green", "Mr. Fix", "Mr. Gray"], why: "He is Samuel Sterns. Seventeen years later a song called “Mr. Blue” starts causing trouble." },
  { id: "earth-number", level: 3, film: "first-steps", ask: "Which Earth do the Fantastic Four live on?", answers: ["Earth-828", "Earth-616", "Earth-838", "Earth-10005"], why: "616 is the Avengers’ home, 838 has the Illuminati, and 10005 is Deadpool’s." },
  { id: "batch", level: 3, film: "guardians-3", ask: "Which batch was Rocket made in?", answers: ["Batch 89", "Batch 13", "Batch 42", "Batch 616"], why: "With Lylla the otter, Teefs the walrus and Floor the rabbit." },
  { id: "deviants", level: 3, film: "eternals", ask: "When did the Eternals arrive on Earth?", answers: ["5000 BC", "1521 AD", "10,000 BC", "965 AD"], why: "1521 is when they finished the job. 965 is when Odin beat the Frost Giants." },
  { id: "odin-war", level: 3, film: "thor", ask: "Where did Odin fight the Frost Giants in 965 AD?", answers: ["On Earth and in Jotunheim", "In Asgard", "On Sakaar", "In Svartalfheim"], why: "They had come to conquer Earth first. He chased them home and took their Casket." },
  { id: "sovereign", level: 3, film: "guardians-2", ask: "What does Rocket steal from the golden Sovereign?", answers: ["Batteries", "A crown", "A ship", "A cassette"], why: "Anulax batteries. They end up in a bomb, so it works out." },
  { id: "wundagore", level: 3, film: "multiverse-of-madness", ask: "Which book does Wanda use to reach other universes?", answers: ["The Darkhold", "The Book of Vishanti", "The Necronomicon", "The Book of Cagliostro"], why: "The Book of Vishanti is its opposite, and Strange never gets to read it." },
  { id: "aladna", level: 3, film: "the-marvels", ask: "Who is Captain Marvel married to?", answers: ["Prince Yan", "Talos", "Yon-Rogg", "Nobody, ever"], why: "It was a matter of law. On his planet everybody sings." },
  { id: "taskmaster", level: 3, film: "black-widow", spoils: "black-widow", ask: "Who is under Taskmaster’s mask?", answers: ["Antonia Dreykov", "Melina Vostokoff", "Yelena Belova", "Rick Mason"], why: "Natasha believed she had killed her, as a child, in Budapest." },
  { id: "necrosword", level: 3, film: "love-and-thunder", ask: "What does Gorr use to kill gods?", answers: ["The Necrosword", "Stormbreaker", "Gungnir", "The Ebony Blade"], why: "It picks him, and it is killing him too." },
  { id: "peter-letter", level: 3, film: "brand-new-day", ask: "How long after No Way Home is Spider-Man: Brand New Day set?", answers: ["Four years", "One year", "Two weeks", "Ten years"], why: "Four years of nobody knowing his name." },
  { id: "elder", level: 3, film: "first-steps", ask: "Whose underground city shelters the people of New York?", answers: ["Harvey Elder’s", "Victor von Doom’s", "Namor’s", "Adrian Toomes’s"], why: "The Mole Man. Sue talks him into it." },
  { id: "dodc", level: 3, film: "homecoming", ask: "Which office takes the clean-up job away from Adrian Toomes?", answers: ["Damage Control", "S.H.I.E.L.D.", "The TVA", "S.A.B.E.R."], why: "Part Stark, part government. It turns up again whenever something is broken." },
  { id: "camp", level: 3, film: "endgame", spoils: "endgame", ask: "Where do Tony and Steve go in 1970?", answers: ["Camp Lehigh", "The Triskelion", "Project Pegasus", "Camp Echo One"], why: "Steve trained there. Tony meets his own father, whose wife is about to have a baby. The baby is Tony." },
];
if (new Set(questions.map((q) => q.id)).size !== questions.length) throw new Error("Question ids must be different.");
questions.forEach((q) => { getFilm(q.film); if (q.spoils) getFilm(q.spoils); });

/** Points: 1, 2 or 3 by difficulty. A round is 4 easy, 4 medium and 2 hard, so 18 is perfect. */
export const PERFECT = 18;
export const fanRanks = [
  { from: 18, name: "Worthy", line: "A perfect round. Go on, pick up the hammer.", who: "thor" },
  { from: 15, name: "Avenger", line: "They would let you argue in the meeting.", who: "avengers" },
  { from: 12, name: "Sorcerer", line: "You have seen how most of this ends.", who: "doctor-strange" },
  { from: 9, name: "Agent", line: "You notice things. Fury likes that.", who: "winter-soldier" },
  { from: 5, name: "Sidekick", line: "You know your way round. You’ll have a suit by spring.", who: "homecoming" },
  { from: 2, name: "Recruit", line: "A start. Steve Rogers was turned away five times.", who: "first-avenger" },
  { from: 0, name: "Civilian", line: "Someone has to stand in the street and point up.", who: "iron-man" },
] as const;
export const fanRank = (points: number) => fanRanks.find((r) => points >= r.from) ?? fanRanks[fanRanks.length - 1];

const shuffle = <T,>(list: readonly T[]) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Ten questions, easiest first. Prefers ones you haven't had, and never one that would spoil a film. */
export function deal(safe: (film?: string) => boolean, used: readonly string[]) {
  const pick = (level: number, n: number) => { const all = shuffle(questions.filter((q) => q.level === level && safe(q.spoils))); return [...all.filter((q) => !used.includes(q.id)), ...all.filter((q) => used.includes(q.id))].slice(0, n); };
  return [...pick(1, 4), ...pick(2, 4), ...pick(3, 2)].map((q) => ({ ...q, shown: shuffle(q.answers) }));
}

export type Record_ = { best: number; rounds: number; used: string[]; hero: string; facts: string[] };
const blank: Record_ = { best: -1, rounds: 0, used: [], hero: "", facts: [] };
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 200) : []);
const store = createStore<Record_>("splash-page:fan", blank, (raw) => { const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>; return { best: typeof r.best === "number" ? Math.max(-1, Math.min(PERFECT, Math.round(r.best))) : -1, rounds: typeof r.rounds === "number" ? r.rounds : 0, used: strings(r.used), hero: typeof r.hero === "string" ? r.hero : "", facts: strings(r.facts) }; });
export const useFan = store.use;
export const updateFan = (fn: (now: Record_) => Partial<Record_>) => store.update((now) => ({ ...now, ...fn(now) }));

/** For people who have never seen one. No wrong answers. */
export const nature: { ask: string; answers: { text: string; to: string[] }[] }[] = [
  { ask: "Your plan falls apart five minutes in. What now?", answers: [{ text: "Build a new one out of whatever is on the table", to: ["iron-man", "spider-man"] }, { text: "Hit it harder", to: ["hulk", "thor"] }, { text: "That was never the real plan", to: ["loki", "black-widow"] }, { text: "Keep going. Someone has to", to: ["captain-america", "black-panther"] }] },
  { ask: "What are you like at a party?", answers: [{ text: "It’s my party", to: ["iron-man", "thor"] }, { text: "By the door, watching everyone", to: ["black-widow", "black-panther"] }, { text: "In the kitchen with one good friend", to: ["scarlet-witch", "hulk"] }, { text: "I left. That’s a double of me", to: ["loki", "doctor-strange"] }] },
  { ask: "A friend is wrong, and sure of it.", answers: [{ text: "Tell them, and take the consequences", to: ["captain-america", "black-panther"] }, { text: "Make a joke first, then tell them", to: ["spider-man", "iron-man"] }, { text: "Explain it slowly, with evidence", to: ["doctor-strange", "hulk"] }, { text: "Let them find out", to: ["loki", "black-widow"] }] },
  { ask: "Pick something to be given.", answers: [{ text: "A key to a place nobody else knows", to: ["black-panther", "doctor-strange"] }, { text: "An ordinary day with people I miss", to: ["scarlet-witch", "captain-america"] }, { text: "A storm on demand", to: ["thor", "hulk"] }, { text: "A good disguise", to: ["black-widow", "spider-man"] }] },
  { ask: "What gets you into trouble?", answers: [{ text: "Curiosity", to: ["doctor-strange", "iron-man"] }, { text: "My temper", to: ["hulk", "scarlet-witch"] }, { text: "Saying yes to everybody", to: ["spider-man", "captain-america"] }, { text: "Me. I’m the trouble", to: ["loki", "thor"] }] },
  { ask: "How would you like to be remembered?", answers: [{ text: "They could count on me", to: ["captain-america", "spider-man"] }, { text: "I left things better than I found them", to: ["black-panther", "black-widow"] }, { text: "I loved my people more than sense", to: ["scarlet-witch", "thor"] }, { text: "They’re still working out how I did it", to: ["loki", "doctor-strange"] }] },
];
export const natures: Record<string, { line: string; film: string }> = {
  "iron-man": { line: "Quick, funny, and unable to leave a problem alone. You show love by fixing things.", film: "iron-man" },
  "captain-america": { line: "Steady, and stubborn about what’s right. People stand straighter near you.", film: "first-avenger" },
  thor: { line: "Loud, warm and loyal. You arrive like weather, and people are glad.", film: "ragnarok" },
  hulk: { line: "Gentle and clever, with a lot going on underneath. You work hard to keep it kind.", film: "avengers" },
  "black-widow": { line: "You see everything and say little. The few you let in never have to ask twice.", film: "winter-soldier" },
  "doctor-strange": { line: "Proud of your brain, and usually right to be. You learn best the hard way.", film: "doctor-strange" },
  "spider-man": { line: "You’d be late to your own party because someone needed help with their shopping.", film: "homecoming" },
  "black-panther": { line: "Calm, thoughtful, and thinking about everyone, not only the people in the room.", film: "black-panther" },
  "scarlet-witch": { line: "You feel things at full volume. It’s your best quality, and it needs watching.", film: "age-of-ultron" },
  loki: { line: "Charming, restless, always three moves ahead. You mostly want somebody to ask you to stay.", film: "thor" },
};
