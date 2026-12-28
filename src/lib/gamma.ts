/** The deeper Hulk file. Events follow Wikipedia's "Bruce Banner (Marvel Cinematic Universe)". `spoils` names the film an entry gives away. */
export const life: { year: string; title: string; text: string; bpm: number; spoils?: string }[] = [
  { year: "Before 2011", title: "The experiment", text: "At Culver University he works on a gamma project he thinks is about radiation. The army thinks it is about soldiers. He tests it on himself, and people get hurt.", bpm: 200 },
  { year: "2011", title: "Five quiet months", text: "He hides in Rio, fixes machines in a soda factory, and learns to breathe with his stomach. A cut finger over the bottling line ends all that.", bpm: 62 },
  { year: "2011", title: "Harlem", text: "A soldier who wanted to be like him gets his wish, and wrecks a neighbourhood. Bruce steps out of a helicopter to stop him, hoping the other guy will turn up.", bpm: 210, spoils: "incredible-hulk" },
  { year: "2012", title: "A doctor in Kolkata", text: "Natasha finds him treating the sick for nothing. She says it’s about the Tesseract. There’s a small army outside, in case he says no.", bpm: 88 },
  { year: "2012", title: "New York", text: "He nearly kills two teammates on the flying carrier. The next day he rides back into the city on a tiny motorbike and does it on purpose.", bpm: 200, spoils: "avengers" },
  { year: "2013", title: "Not that kind of doctor", text: "Tony tells him everything, start to finish, on a couch. Bruce falls asleep around Switzerland.", bpm: 54, spoils: "iron-man-3" },
  { year: "2015", title: "Johannesburg, then nowhere", text: "Wanda gets into his head, and a city pays for it. After Sokovia he turns off the radio, points the Quinjet at the sky and leaves.", bpm: 205, spoils: "age-of-ultron" },
  { year: "2015–17", title: "Champion of Sakaar", text: "Two years without changing back. He has a hot tub, a fan club and his own parade. Bruce remembers none of it.", bpm: 190, spoils: "ragnarok" },
  { year: "2018", title: "He won’t come out", text: "Thanos beats him in under a minute. From then on Bruce asks, begs and slaps himself in the face, and the Hulk says no.", bpm: 130, spoils: "infinity-war" },
  { year: "2018–23", title: "Eighteen months in the lab", text: "He stops treating the Hulk as an illness and starts treating him as the cure. Brains and brawn, one body, and photographs with children in a diner.", bpm: 66, spoils: "endgame" },
  { year: "2023", title: "The gauntlet", text: "The stones give off mostly gamma. “It’s like I was made for this,” he says, and puts them on. Half of all life comes back, and his arm never quite does.", bpm: 220, spoils: "endgame" },
  { year: "2024", title: "Himself again", text: "Human, arm in a sling, on a video call about ten mysterious rings. He doesn’t recognise them either.", bpm: 70, spoils: "shang-chi" },
  { year: "2028", title: "Professor Banner", text: "He teaches in New York with a device that keeps the Hulk asleep. Someone walks into his mind and takes it off.", bpm: 200, spoils: "brand-new-day" },
  { year: "After that", title: "Taken", text: "He is working on something to quiet the gamma for good when Doctor Doom comes to collect him.", bpm: 140, spoils: "doomsday" },
];

export const bouts: { who: string; where: string; score: "Won" | "Lost" | "Disputed" | "Settled"; text: string; film: string; spoils?: boolean }[] = [
  { who: "Abomination", where: "Harlem", score: "Won", text: "Stopped only because Betty asked him to.", film: "incredible-hulk", spoils: true },
  { who: "Thor", where: "A flying carrier", score: "Disputed", text: "Ended early, when a jet pilot got his attention.", film: "avengers" },
  { who: "A Leviathan", where: "Park Avenue", score: "Won", text: "One punch.", film: "avengers", spoils: true },
  { who: "Loki", where: "Tony’s living room", score: "Won", text: "Loki was in the middle of a speech.", film: "avengers", spoils: true },
  { who: "The Hulkbuster", where: "Johannesburg", score: "Lost", text: "He came round, saw what he had done, and one punch finished it.", film: "age-of-ultron", spoils: true },
  { who: "Thor, again", where: "The arena, Sakaar", score: "Disputed", text: "The Grandmaster pressed a button. Both of them say they won.", film: "ragnarok", spoils: true },
  { who: "Fenris", where: "The rainbow bridge", score: "Won", text: "A very big wolf, and a very long drop.", film: "ragnarok", spoils: true },
  { who: "Thanos", where: "The Statesman", score: "Lost", text: "The first time anybody had simply been better at it.", film: "infinity-war", spoils: true },
  { who: "Bruce Banner", where: "Everywhere", score: "Settled", text: "Years of not speaking, and it ended with a cardigan.", film: "endgame", spoils: true },
];

export const damages: { item: string; excuse: string; film: string; spoils?: boolean }[] = [
  { item: "One soda factory, back wall", excuse: "They started it", film: "incredible-hulk" },
  { item: "One university lawn, two sound cannons", excuse: "He was visiting", film: "incredible-hulk" },
  { item: "One police car, worn as gloves", excuse: "It was already broken. In half, by him", film: "incredible-hulk", spoils: true },
  { item: "One aircraft carrier, several floors", excuse: "Loki’s fault, broadly", film: "avengers" },
  { item: "One warehouse roof, New Jersey", excuse: "He aimed for where nobody was", film: "avengers" },
  { item: "One penthouse floor, god-shaped dents", excuse: "Mr Stark says leave it, it’s funny", film: "avengers", spoils: true },
  { item: "One unfinished skyscraper, Johannesburg", excuse: "Mr Stark bought it on the way down", film: "age-of-ultron", spoils: true },
  { item: "One Quinjet, not returned", excuse: "See Sakaar", film: "age-of-ultron", spoils: true },
  { item: "One park bench, thrown across a lake", excuse: "No charge", film: "endgame", spoils: true },
];
