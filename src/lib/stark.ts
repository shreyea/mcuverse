import { getFilm } from "./films";

/**
 * The deeper Iron Man file. Dates follow Wikipedia's "Tony Stark (Marvel Cinematic Universe)"
 * and "Iron Man's armor (Marvel Cinematic Universe)". `spoils` names the film an entry gives away.
 */
export const life: { year: string; title: string; text: string; spoils?: string }[] = [
  { year: "1970", title: "Born in Manhattan", text: "29 May. The only son of Howard and Maria Stark, into a house full of engineers and a butler named Jarvis." },
  { year: "1984", title: "MIT at fourteen", text: "He finishes at seventeen, top of the class. Somewhere in there he builds a robot arm called DUM-E, which he still insults daily." },
  { year: "1991", title: "16 December", text: "His parents die on a dark road. He is twenty-one, the company is his, and he is told it was a car accident." },
  { year: "2010", title: "Afghanistan", text: "Three months in a cave with Ho Yinsen, a car battery and a box of missile parts. He comes home, closes the weapons division and builds two better suits." },
  { year: "2011", title: "Dying, quietly", text: "The palladium in his chest is poisoning him. He throws a party, gives away the company, and then discovers a new element in his father’s old model of the Expo." },
  { year: "2012", title: "New York", text: "Six strangers become a team. He steers a missile through a hole in the sky and falls back out just before it shuts." },
  { year: "2012", title: "Christmas without sleep", text: "Panic attacks, thirty-odd suits built at night, and a house in the sea. At the end he has the shrapnel taken out and throws the old reactor after the house.", spoils: "iron-man-3" },
  { year: "2015", title: "Ultron", text: "He builds a peacekeeper, and it lifts a city into the air. He never stops counting the people who were in it." },
  { year: "2016", title: "The Accords", text: "He signs because he thinks they need to be kept in check, himself first. It costs him half the team, and then he learns what really happened in 1991.", spoils: "civil-war" },
  { year: "2018", title: "Titan", text: "He loses the fight, then the kid. Twenty-odd days later he is adrift in a ship with no air, recording a message for Pepper.", spoils: "infinity-war" },
  { year: "2018–23", title: "The lake house", text: "He gets the life he never thought he’d have: a cabin, a wedding, and a daughter who steals juice pops.", spoils: "endgame" },
  { year: "2023", title: "The last job", text: "He works out time travel after dinner. He has every reason to leave it alone, and goes anyway.", spoils: "endgame" },
  { year: "Later", title: "An echo", text: "Long after the funeral, a ship crashes on Doom’s new world. The man inside has the same face and a different universe. He isn’t ours.", spoils: "doomsday" },
];

export const figures: { value: string; label: string }[] = [
  { value: "85", label: "numbered suits, first cave to last battle" },
  { value: "14", label: "his age when he started at MIT" },
  { value: "2", label: "times he said it out loud: one press conference, one battlefield" },
  { value: "10", label: "films with him in them, from Iron Man to Endgame" },
];

export const staff: { name: string; job: string; text: string; spoils?: string }[] = [
  { name: "DUM-E", job: "Robot arm, fire safety", text: "Built when Tony was a student. Holds the camera, sprays him when nothing is burning, and once handed him the reactor that saved his life." },
  { name: "J.A.R.V.I.S.", job: "Ran everything", text: "Named after Edwin Jarvis, the family’s butler. Flew the suits, ran the house and was the only one allowed to be sarcastic back. Ultron tears him apart, and what is left helps wake Vision.", spoils: "age-of-ultron" },
  { name: "F.R.I.D.A.Y.", job: "The replacement", text: "Picked off a shelf of spare AIs in the middle of a crisis. Calls him boss. She is with him to the end.", spoils: "endgame" },
  { name: "KAREN", job: "Peter’s suit", text: "Lives in the suit Tony gave Peter. The name was Peter’s idea; the five hundred and seventy-six web combinations weren’t.", spoils: "homecoming" },
  { name: "E.D.I.T.H.", job: "Glasses, satellites, drones", text: "Left to Peter after his death. It stands for “Even Dead, I’m The Hero”.", spoils: "far-from-home" },
];

export const inventions: { name: string; film: string; text: string; spoils?: string }[] = [
  { name: "The palm-sized reactor", film: "iron-man", text: "His father’s ran a factory and filled a room. Tony shrank it to fit in his chest, first to stop shrapnel and then to power a suit." },
  { name: "The new element", film: "iron-man-2", text: "Made at home with a prism, a wrench and a beam through the basement wall. It replaces the palladium that was killing him." },
  { name: "Stark Tower", film: "avengers", text: "A skyscraper that ran for years on one clean reactor. Loki borrowed the roof." },
  { name: "The Iron Legion", film: "iron-man-3", text: "First, the suits from Mark VIII to XLI, all called at once and all blown up as a Christmas present. Later, a squad of drones that Ultron steals.", spoils: "iron-man-3" },
  { name: "B.A.R.F.", film: "civil-war", text: "A machine that lets you walk back into a memory and change it. He uses it to say goodbye to his parents. The name annoys the man who built it." },
  { name: "Nanotech housing", film: "infinity-war", text: "No more cases, bracelets or satellites. The whole suit sits in a disc on his chest." },
  { name: "The time GPS", film: "endgame", text: "The answer to how you find your way home through the quantum realm. He tests the maths before bed.", spoils: "endgame" },
  { name: "The Nano Gauntlet", film: "endgame", text: "Six stones, one glove, built to fit whoever has to wear it.", spoils: "endgame" },
];

/** Nearly everyone who came after him was owed something. */
export const debts: { name: string; film: string; wants: string; because: string; spoils?: string }[] = [
  { name: "Obadiah Stane", film: "iron-man", wants: "The company", because: "He sold Stark weapons to both sides, paid the Ten Rings to get rid of Tony, and was furious when a cave didn’t finish the job.", spoils: "iron-man" },
  { name: "Ivan Vanko", film: "iron-man-2", wants: "The family name", because: "His father helped design the arc reactor with Howard Stark, then was deported and forgotten." },
  { name: "Justin Hammer", film: "iron-man-2", wants: "To be Tony", because: "Runner-up on every contract. He breaks Vanko out of jail and loses control of him in about a week." },
  { name: "Aldrich Killian", film: "iron-man-3", wants: "An audience", because: "On New Year’s Eve 1999, Tony told him to wait on a roof and never came up. He used the time to plan.", spoils: "iron-man-3" },
  { name: "Ultron", film: "age-of-ultron", wants: "Peace, without people", because: "Tony’s own invention, with his sense of humour and none of his doubts." },
  { name: "Helmut Zemo", film: "civil-war", wants: "The Avengers in pieces", because: "His family died in Sokovia. He only needed to show Tony one piece of film.", spoils: "civil-war" },
  { name: "Adrian Toomes", film: "homecoming", wants: "What he was owed", because: "Tony’s clean-up company took his salvage contract after New York. He kept a truckload and went into business." },
  { name: "Quentin Beck", film: "far-from-home", wants: "The credit", because: "He built B.A.R.F. and heard it introduced as a joke. He waits until Tony is gone, then goes after the boy he trusted.", spoils: "far-from-home" },
  { name: "Thanos", film: "endgame", wants: "Half of everything", because: "The only one with no grudge at all. He knew the name Stark, and respected it.", spoils: "endgame" },
];

[...life.map((l) => l.spoils), ...staff.map((x) => x.spoils), ...inventions.flatMap((i) => [i.film, i.spoils]), ...debts.flatMap((d) => [d.film, d.spoils])].forEach((slug) => slug && getFilm(slug));
