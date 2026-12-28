"use client";
import { createStore } from "./store";

export type Owner = { who: string; text: string; film: string; spoils?: boolean };
export type Lot = {
  id: string; name: string; line: string; wall: string; ink: string;
  made: string; by: string; estimate: string; condition: string; owners: Owner[];
  /** The one thing you can do to it. `back` is the button that undoes it; without one it settles by itself after `hold` seconds. */
  act: string; back?: string; hold?: number; after: string; spoils?: string;
};

/** Who held what is taken from each film's plot. Estimates and condition notes are the auctioneer's own. */
export const lots: Lot[] = [
  { id: "mjolnir", name: "Mjölnir", line: "A hammer with opinions about people.", wall: "#8fa3b5", ink: "#0e161f", made: "Uru", by: "The dwarves of Nidavellir", estimate: "Not for sale to most of you", condition: "Weathered by lightning. The porters could not move it, so the room was built around it.",
    act: "Try to lift it", hold: 2.6, after: "It did not move. Not even slightly.",
    owners: [
      { who: "Hela", text: "Carried it long before Thor did. The family kept that quiet.", film: "ragnarok", spoils: true },
      { who: "Odin", text: "Put a rule on it before throwing it to Earth after his son: only the worthy may lift it.", film: "thor" },
      { who: "Vision", text: "Picked it up and passed it over, which settled whether to trust him.", film: "age-of-ultron", spoils: true },
      { who: "Steve Rogers", text: "Called it across a battlefield. It came.", film: "endgame", spoils: true },
      { who: "Jane Foster", text: "It had been in pieces. It put itself back together for her.", film: "love-and-thunder", spoils: true },
    ] },
  { id: "shield", name: "Captain America’s shield", line: "Two and a half feet of the rarest metal on Earth.", wall: "#e9dfc4", ink: "#16203c", made: "Vibranium", by: "Howard Stark", estimate: "One dance, long overdue", condition: "Scratches consistent with being thrown at everything.",
    act: "Strike it", hold: 2.4, after: "It takes the blow and gives back a note.",
    owners: [
      { who: "Steve Rogers", text: "Chose it over everything else on Howard Stark’s bench.", film: "first-avenger" },
      { who: "The Arctic", text: "Kept it in the ice with him until a search team found them both.", film: "first-avenger", spoils: true },
      { who: "Tony Stark", text: "Was left holding it, after a fight neither of them won.", film: "civil-war", spoils: true },
      { who: "Sam Wilson", text: "Was handed it by an old man on a bench.", film: "endgame", spoils: true },
    ] },
  { id: "tesseract", name: "The Tesseract", line: "A blue cube that is really a door.", wall: "#07142e", ink: "#dcebff", made: "Unknown", by: "Nobody the house can name", estimate: "One planet, or part exchange", condition: "Hums. Warm on one side. Please do not hold it with bare hands.",
    act: "Wake it up", back: "Let it settle", after: "Somewhere very far away, something is looking back.",
    owners: [
      { who: "Tønsberg, Norway", text: "Hidden there until Johann Schmidt came for it in March 1942.", film: "first-avenger" },
      { who: "Howard Stark", text: "Found it on the sea bed while he was looking for a friend.", film: "first-avenger", spoils: true },
      { who: "Goose", text: "Swallowed it whole. It was returned some time later, on Nick Fury’s desk.", film: "captain-marvel", spoils: true },
      { who: "Loki", text: "Used it to open the sky over New York.", film: "avengers", spoils: true },
      { who: "Thanos", text: "Crushed the cube and kept what was inside: the Space Stone.", film: "infinity-war", spoils: true },
    ] },
  { id: "scepter", name: "Loki’s scepter", line: "It asks nicely, then stops asking.", wall: "#1f4f57", ink: "#e8f7f5", made: "Gilded metal and one blue gem", by: "The house would rather not say", estimate: "Your free will", condition: "Excellent. Staff who polished it have asked to polish it again.",
    act: "Touch the blade", hold: 4.2, after: "You feel fine. You feel wonderful. You would like to bid.",
    owners: [
      { who: "Loki", text: "Arrived with it, and took Clint Barton and Erik Selvig as his own.", film: "avengers" },
      { who: "Baron Strucker", text: "Ran experiments on people with it, in a castle in Sokovia.", film: "age-of-ultron" },
      { who: "Vision", text: "Wears the gem. It was the Mind Stone all along.", film: "age-of-ultron", spoils: true },
    ] },
  { id: "orb", name: "The Orb", line: "Everyone wants it. Nobody asks what is in it.", wall: "#3a1a55", ink: "#f3e6ff", made: "Unknown alloy", by: "Unknown", estimate: "Four billion units, last time", condition: "Sealed. The last person to open it at an auction house no longer has an auction house.",
    act: "Twist it open", back: "Close it, quickly", after: "Inside is the Power Stone. That would explain the last auction house.", spoils: "guardians",
    owners: [
      { who: "Morag", text: "Left in a ruin on an abandoned planet.", film: "guardians" },
      { who: "Peter Quill", text: "Danced his way in and stole it in 2014.", film: "guardians" },
      { who: "Ronan", text: "Set the Stone into his hammer and aimed it at Xandar.", film: "guardians", spoils: true },
      { who: "The Nova Corps", text: "Locked it away safely, until Thanos went to Xandar.", film: "infinity-war", spoils: true },
    ] },
  { id: "eye", name: "The Eye of Agamotto", line: "Best worn by someone who reads the warnings first.", wall: "#16382a", ink: "#eef7e2", made: "Brass, cord and time", by: "Named for Agamotto", estimate: "Fourteen million, six hundred and five", condition: "Good. Good. Good. The clerk seems to be repeating himself.",
    act: "Open the eye", back: "Close the eye", after: "You have read this sentence before.",
    owners: [
      { who: "Kamar-Taj", text: "Kept on a stand in the library, in plain sight of the students.", film: "doctor-strange" },
      { who: "Stephen Strange", text: "Borrowed it, bent time, and trapped Dormammu in the same few moments until he gave up.", film: "doctor-strange", spoils: true },
      { who: "Thanos", text: "Was given the Time Stone from inside it, in exchange for Tony Stark’s life.", film: "infinity-war", spoils: true },
    ] },
  { id: "stormbreaker", name: "Stormbreaker", line: "Forged in a hurry, in the heart of a star.", wall: "#c8683a", ink: "#1c0b03", made: "Uru, with a wooden handle", by: "Eitri and Thor, at Nidavellir", estimate: "Whatever you paid for the other one, doubled", condition: "Handle still sprouts in spring.",
    act: "Call the Bifröst", back: "Send it back", after: "Mind the lawn. It always ruins the lawn.",
    owners: [
      { who: "Groot", text: "Cut off his own arm to make the handle when there was no time to find one.", film: "infinity-war", spoils: true },
      { who: "Thor", text: "Buried it in Thanos’s chest, one moment too late.", film: "infinity-war", spoils: true },
      { who: "Gorr", text: "Stole it, because it could open the way to Eternity.", film: "love-and-thunder", spoils: true },
      { who: "Love", text: "Swings it now. She is small, and it suits her.", film: "love-and-thunder", spoils: true },
    ] },
  { id: "stones", name: "Six stones, sold as a set", line: "Space, Mind, Reality, Power, Time and Soul.", wall: "#0d0b12", ink: "#f4f0fb", made: "What was left after the universe began", by: "No maker recorded", estimate: "Half of everything", condition: "Complete. The house accepts no liability for clicking of the fingers.",
    act: "Bring them together", back: "Pull them apart", after: "Every light in the building went out for a second there.",
    owners: [
      { who: "Reality", text: "A red fluid called the Aether. It chose Jane Foster before anyone could stop it.", film: "dark-world", spoils: true },
      { who: "Soul", text: "Waited on Vormir for someone willing to lose the person they loved.", film: "infinity-war", spoils: true },
      { who: "All six", text: "Thanos collected them, used them once, and then used them to destroy themselves.", film: "endgame", spoils: true },
      { who: "All six, again", text: "Borrowed from the past by the Avengers, and put back by Steve Rogers.", film: "endgame", spoils: true },
    ] },
  { id: "rings", name: "The ten rings", line: "Five for each arm, and a thousand years to practise.", wall: "#a3201d", ink: "#fff0dc", made: "Not vibranium, and not uru either", by: "Unknown", estimate: "Eternal life, less commission", condition: "No wear at all, which worries our specialist.",
    act: "Let them fly", back: "Call them home", after: "They seem to be calling someone.",
    owners: [
      { who: "Xu Wenwu", text: "Found them a thousand years ago and stopped growing old.", film: "shang-chi" },
      { who: "A locked box", text: "He put them away for love, and took them out again for grief.", film: "shang-chi", spoils: true },
      { who: "Shang-Chi", text: "Was given them by his father, at the very end.", film: "shang-chi", spoils: true },
    ] },
  { id: "pym", name: "One vial of Pym Particles", line: "Handle with care, then look for it on the carpet.", wall: "#efece4", ink: "#1d1b1c", made: "Red fluid, sealed glass", by: "Hank Pym", estimate: "Surprisingly small", condition: "Size may vary from the photograph.",
    act: "Shake the vial", hold: 5.2, after: "It is still there. Look closer. Now step back.",
    owners: [
      { who: "Hank Pym", text: "Walked out of S.H.I.E.L.D. in 1989 and promised to hide it for as long as he lived.", film: "ant-man" },
      { who: "Scott Lang", text: "Cracked a safe for it, and found what looked like an old motorcycle suit.", film: "ant-man" },
      { who: "The Avengers", text: "Used it to visit their own past.", film: "endgame", spoils: true },
    ] },
  { id: "carrier", name: "One cat carrier, occupied", line: "The private sale. Only for those who cracked the door themselves.", wall: "#f0a63a", ink: "#261300", made: "Plastic, wire and nerve", by: "A pet shop, 1990s", estimate: "Free to a good home. Please.", condition: "Scratched, from the inside.",
    act: "Open the little door", hold: 4, after: "That is not a cat.", spoils: "captain-marvel",
    owners: [
      { who: "Wendy Lawson", text: "Goose’s first person. A scientist with a secret engine.", film: "captain-marvel" },
      { who: "Nick Fury", text: "Loved this cat. It cost him an eye.", film: "captain-marvel", spoils: true },
    ] },
];

/** Three numbers, each one a question. */
export const combination = [
  { n: 45, clue: "The year Steve Rogers went into the ice. Last two digits." },
  { n: 6, clue: "How many Infinity Stones there are." },
  { n: 12, clue: "The year the Avengers first assembled. Last two digits." },
];
/** Films stamped on the timeline before the hammer will consider you. */
export const WORTHY = 10;

type Vault = { open: boolean; cracked: boolean; mine: readonly string[] };
const shut: Vault = { open: false, cracked: false, mine: [] };
const store = createStore<Vault>("splash-page:vault", shut, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return { open: r.open === true, cracked: r.cracked === true, mine: Array.isArray(r.mine) ? lots.map((l) => l.id).filter((id) => (r.mine as unknown[]).includes(id)) : [] };
});
export const useVault = store.use;
export const openVault = (cracked: boolean) => store.update((v) => ({ ...v, open: true, cracked: v.cracked || cracked }));
export const lockVault = () => store.update((v) => ({ ...v, open: false }));
export const toggleMine = (id: string) => store.update((v) => ({ ...v, mine: v.mine.includes(id) ? v.mine.filter((x) => x !== id) : [...v.mine, id] }));
