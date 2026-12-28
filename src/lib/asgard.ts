/** The deeper Thor file. Dates follow Wikipedia's "Thor (Marvel Cinematic Universe)". `spoils` names the film an entry gives away. */
export const life: { year: string; title: string; text: string; spoils?: string }[] = [
  { year: "About 1,500 years ago", title: "Born in Asgard", text: "First son of Odin and Frigga, or so everyone tells him. He is raised beside Loki and taught that a wise king never seeks out war. He hears the word war." },
  { year: "2011", title: "Banished", text: "Three days in New Mexico without his powers. He learns to carry the plates in, and then he offers his life for a small town, and the hammer comes back.", spoils: "thor" },
  { year: "2012", title: "Six against an army", text: "He comes to take his brother home and stays to fight beside five strangers. There is a disagreement with a green one on the flying aircraft carrier." },
  { year: "2013", title: "The Dark Elves", text: "Malekith attacks Asgard looking for Jane, and Frigga dies protecting her. Thor stops him in Greenwich, then turns down the throne. He would rather be a good man than a great king.", spoils: "dark-world" },
  { year: "2015", title: "A bad dream", text: "Wanda shows him Asgard dead. He looks for the meaning in a pool of water, finds the Infinity Stones, and brings Vision to life with one large bolt." },
  { year: "2017", title: "Ragnarök", text: "In one week he loses his father, his hammer, his hair and an eye, and gains an older sister. To stop her he lets Asgard burn. Asgard isn’t a place, he decides. It’s the people.", spoils: "ragnarok" },
  { year: "2018", title: "The axe", text: "Thanos kills Heimdall, then Loki, then half of everyone. Thor makes a new weapon in the heart of a star and puts it in Thanos’s chest. It should have been the head.", spoils: "infinity-war" },
  { year: "2018–23", title: "New Asgard", text: "Five years of beer, video games and not talking about it. His mother puts him right in about four minutes. He fights Thanos as he is, and gives his crown to Valkyrie.", spoils: "endgame" },
  { year: "2025", title: "Two Thors", text: "Someone is killing gods. Jane has his hammer, and an illness it can’t cure. He loses her, and comes home with a daughter to look after.", spoils: "love-and-thunder" },
  { year: "2028", title: "Worlds collide", text: "He finds Loki dead at the end of time. He prays to Odin and is given the Odinforce, and it is enough to beat Doom. Then he takes off the mask, sees a friend’s face, and stops. He dies holding Stormbreaker, and turns to gold.", spoils: "doomsday" },
];

/** Everyone who has tried to pick up Mjolnir. `lift` is how far it went, 0 to 100. */
export const lifts: { who: string; how: string; text: string; lift: number; film: string; spoils?: boolean }[] = [
  { who: "A man with a pickup truck", how: "Didn’t move", text: "He tied a chain to it and drove off. The back of the truck stayed.", lift: 0, film: "thor" },
  { who: "Loki", how: "Didn’t move", text: "He tried when he was sure nobody was watching.", lift: 0, film: "thor" },
  { who: "Hulk", how: "Didn’t move", text: "He pulled so hard that the floor gave way first.", lift: 0, film: "avengers" },
  { who: "Tony and Rhodey", how: "Didn’t move", text: "Two armoured gloves, one plan: Tony would rule Asgard if it worked.", lift: 0, film: "age-of-ultron" },
  { who: "Natasha", how: "Didn’t try", text: "She said it wasn’t a question she needed answered.", lift: 0, film: "age-of-ultron" },
  { who: "Steve, at the party", how: "A hair", text: "It shifted. Only one person in the room stopped smiling.", lift: 5, film: "age-of-ultron" },
  { who: "Vision", how: "All the way", text: "He passed it to Thor as if it were a coat, which settled the argument about trusting him.", lift: 100, film: "age-of-ultron", spoils: true },
  { who: "Steve, at the end", how: "All the way", text: "It went past Thanos’s head and into his hand. Thor said he knew it.", lift: 100, film: "endgame", spoils: true },
  { who: "Jane Foster", how: "All the way", text: "It put itself back together for her.", lift: 100, film: "love-and-thunder", spoils: true },
];

export const foes: { name: string; wants: string; end: string; film: string; spoils?: boolean }[] = [
  { name: "Laufey", wants: "His Casket back, and Asgard cold", end: "Killed by the son he abandoned.", film: "thor", spoils: true },
  { name: "The Destroyer", wants: "Nothing. It’s a suit of armour full of fire", end: "Taken apart in a tornado on the main street.", film: "thor", spoils: true },
  { name: "Malekith", wants: "The lights off, everywhere, for good", end: "Flattened by his own ship.", film: "dark-world", spoils: true },
  { name: "Surtur", wants: "To burn Asgard, as foretold", end: "Beaten once, then asked back to finish the job.", film: "ragnarok", spoils: true },
  { name: "Hela", wants: "The throne, and the empire Odin gave up", end: "Went down with the city she wouldn’t leave.", film: "ragnarok", spoils: true },
  { name: "The Grandmaster", wants: "A good show", end: "Overthrown. He’d like credit for his part in it.", film: "ragnarok" },
  { name: "Thanos", wants: "Half", end: "Thor went for the head.", film: "endgame", spoils: true },
  { name: "Zeus", wants: "To stay out of it, and to hear applause", end: "Hit with his own Thunderbolt. Lived, and is sending his son.", film: "love-and-thunder", spoils: true },
  { name: "Gorr", wants: "Every god dead, for one that let his daughter die", end: "Given one wish, he asked for her instead.", film: "love-and-thunder", spoils: true },
  { name: "Doctor Doom", wants: "To write a new world with his family in it", end: "Still standing. Thor isn’t.", film: "doomsday", spoils: true },
];
