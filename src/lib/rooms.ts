import { films, getFilm } from "./films";

export type Room = { slug: string; title: string; film?: string; /** Something to argue about, written by this site. */ prompts: string[] };

/** One opening question per film. Rooms are for people who have seen it, so these may give things away. */
const openers: Record<string, string> = {
  "iron-man": "Would the MCU exist if he had read the cards at that press conference?",
  "incredible-hulk": "Does this one still count? Make your case.",
  "iron-man-2": "Best thing in it: the suitcase suit or the Expo entrance?",
  thor: "Was Loki right to be angry?",
  "first-avenger": "Is this the best origin film of the lot?",
  avengers: "Where were you when they circled up for the first time?",
  "iron-man-3": "The Mandarin twist: brilliant or a cheat?",
  "dark-world": "Defend this film in one paragraph.",
  "winter-soldier": "Elevator, highway or helicarrier: which fight wins?",
  guardians: "Which song from the tape belongs to you?",
  "age-of-ultron": "Was Ultron wasted?",
  "ant-man": "Would you trust Luis to tell your life story?",
  "civil-war": "Team Cap or Team Iron Man, and have you ever switched?",
  "doctor-strange": "What would you have asked the Ancient One?",
  "guardians-2": "Yondu’s arrow scene: the best needle drop in the MCU?",
  homecoming: "The car ride. Did you see it coming?",
  ragnarok: "Did Thor need the haircut to become funny?",
  "black-panther": "Did Killmonger have a point?",
  "infinity-war": "How quiet was your cinema when it ended?",
  "ant-man-wasp": "Should they all have stayed out of the quantum realm?",
  "captain-marvel": "What did you make of how Fury lost the eye?",
  endgame: "“On your left.” Tell us what your cinema did.",
  "far-from-home": "When did you stop trusting Beck?",
  "black-widow": "Should this have come out years earlier?",
  "shang-chi": "Bus fight or bamboo fight?",
  eternals: "Whose side were you on by the end?",
  "no-way-home": "Did you keep the secret, and for how long?",
  "multiverse-of-madness": "Was it fair to Wanda?",
  "love-and-thunder": "Did the jokes help or hurt?",
  "wakanda-forever": "Which scene got you?",
  quantumania: "What would you have changed?",
  "guardians-3": "Rocket’s story: too much, or exactly enough?",
  "the-marvels": "Best body-swap moment?",
  "deadpool-wolverine": "Which cameo made you shout?",
  "brave-new-world": "Has Sam earned the shield yet?",
  thunderbolts: "Which one of them would you want as a flatmate?",
  "first-steps": "Is retro the right look for them?",
  "brand-new-day": "Should he have told MJ sooner?",
  doomsday: "What happens to that last ship in Secret Wars?",
};

export const bigTable: Room = {
  slug: "big-table",
  title: "The big table",
  prompts: ["What order do you show a friend who has seen none of them?", "Which hero still needs a proper ending?", "Rank the Avengers films. Show your working."],
};
export const rooms: Room[] = [bigTable, ...films.map((f) => ({ slug: f.slug, title: f.title, film: f.slug, prompts: [openers[f.slug]] }))];
export const getRoom = (slug: string) => rooms.find((r) => r.slug === slug);

Object.keys(openers).forEach(getFilm);
if (rooms.some((r) => r.prompts.some((p) => !p))) throw new Error("Every room needs an opening question.");
