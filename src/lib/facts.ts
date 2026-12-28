import { getFilm } from "./films";

/** Checked against each film's Wikipedia article and plot summary, December 2026. `set` means it happened behind the camera. */
export type Fact = { id: string; film: string; kind: "story" | "set"; text: string; spoils?: string };

export const facts: Fact[] = [
  { id: "ad-lib", film: "iron-man", kind: "set", spoils: "iron-man", text: "Robert Downey Jr. made up the last line of the first film on the day: “I am Iron Man.”" },
  { id: "student-film", film: "iron-man", kind: "set", text: "Iron Man started filming without a finished script. Jeff Bridges called it “a $200 million student film”." },
  { id: "jarvis-vision", film: "age-of-ultron", kind: "set", spoils: "age-of-ultron", text: "Paul Bettany was only a voice for years, as J.A.R.V.I.S. Then he got a body, a cape and a face full of paint, as Vision." },
  { id: "shawarma", film: "avengers", kind: "set", text: "The shawarma scene in The Avengers was filmed the day after the world premiere. Chris Evans had grown a beard, so he wore a false jaw to hide it." },
  { id: "shawarma-sales", film: "avengers", kind: "set", text: "After The Avengers came out, shawarma sales were reported to jump in Los Angeles, St. Louis and Boston." },
  { id: "puny", film: "avengers", kind: "set", text: "The Hulk’s roar mixes several voices, and one belongs to Lou Ferrigno, who played him on television. His one line, “Puny god,” is all Mark Ruffalo." },
  { id: "work-friend", film: "ragnarok", kind: "set", text: "“He’s a friend from work!” was suggested by a child visiting the set with the Make-A-Wish charity." },
  { id: "goldblum", film: "ragnarok", kind: "set", text: "In the comics the Grandmaster is blue. He isn’t in the film, partly because Jeff Goldblum had already played a blue alien elsewhere." },
  { id: "groot", film: "guardians", kind: "set", text: "Vin Diesel recorded his “I am Groot”s for the first film in one day. He wanted to know exactly what Groot meant by each one." },
  { id: "mixtape", film: "guardians", kind: "set", text: "The Guardians’ mixtape went to number one in America. It was the first soundtrack made only of old songs ever to do that." },
  { id: "nebula", film: "guardians", kind: "set", text: "Karen Gillan shaved her head to play Nebula. The make-up then took about four and a half hours." },
  { id: "two-rockets", film: "guardians", kind: "set", text: "Rocket is two actors. Bradley Cooper does the voice, and Sean Gunn, the director’s brother, crouched down and played him on set." },
  { id: "oscars", film: "black-panther", kind: "set", text: "Black Panther was the first superhero film nominated for the Oscar for Best Picture. It won three others." },
  { id: "xhosa", film: "black-panther", kind: "set", text: "Most Wakandans speak Xhosa, a real South African language. M’Baku’s mountain tribe speak a version of Igbo, from Nigeria." },
  { id: "goose", film: "captain-marvel", kind: "set", text: "Goose the cat was played by four cats: Reggie, Archie, Rizzo and Gonzo. Brie Larson is allergic, so some of the time she held a puppet." },
  { id: "dormammu", film: "doctor-strange", kind: "set", text: "Benedict Cumberbatch also plays Dormammu, so Doctor Strange spends the end of his first film arguing with himself." },
  { id: "makkari", film: "eternals", kind: "set", text: "Makkari, the fastest of the Eternals, is the first deaf superhero in these films. So is the actor who plays her, Lauren Ridloff." },
  { id: "r-rated", film: "deadpool-wolverine", kind: "set", text: "Deadpool & Wolverine is the first of these films with an R rating, and made more money than any R-rated film before it." },
  { id: "box-office", film: "endgame", kind: "set", text: "Endgame overtook Avatar as the biggest film ever, then lost the record. A return to cinemas in 2026 won it back." },
  { id: "stan-lee", film: "endgame", kind: "set", text: "Stan Lee’s last film appearance is in Endgame. He drives past in 1970, made younger by computer." },
  { id: "first-thanos", film: "avengers", kind: "set", text: "The first actor to play Thanos wasn’t Josh Brolin. It was Damion Poitier, in the few seconds after The Avengers." },
  { id: "two-banners", film: "incredible-hulk", kind: "set", text: "Bruce Banner changed actors. Edward Norton played him once, in 2008, and Mark Ruffalo has had the job since 2012." },
  { id: "rudd", film: "ant-man", kind: "set", text: "Paul Rudd didn’t only star in Ant-Man. He is one of its writers." },
  { id: "garfield", film: "no-way-home", kind: "set", spoils: "no-way-home", text: "For months Andrew Garfield told reporters he had not been asked to be in No Way Home. He was in No Way Home." },
  { id: "short-long", film: "the-marvels", kind: "set", text: "The Marvels is the shortest film, at an hour and 45 minutes. Endgame, the longest, runs three hours and a minute." },
  { id: "nebula-voice", film: "guardians", kind: "set", text: "Nebula’s voice was built as an impression of Marilyn Monroe and Clint Eastwood at the same time." },
  { id: "heart-rate", film: "incredible-hulk", kind: "story", text: "In his own film, Bruce Banner turns into the Hulk when his heart goes above 200 beats a minute." },
  { id: "first-in-time", film: "first-avenger", kind: "story", text: "In story order, Captain America’s film comes first. It is mostly set in the 1940s, before any of the others." },
  { id: "knowhere", film: "guardians", kind: "story", text: "Knowhere, the mining town in Guardians of the Galaxy, is inside the cut-off head of a giant." },
  { id: "fury-eye", film: "captain-marvel", kind: "story", spoils: "captain-marvel", text: "Nick Fury let everyone think he lost his eye in battle. A cat scratched it. In fairness, it was an alien cat." },
  { id: "avenger-name", film: "captain-marvel", kind: "story", spoils: "captain-marvel", text: "The Avengers are named after Carol Danvers. “Avenger” was her call sign as a pilot." },
  { id: "odds", film: "infinity-war", kind: "story", text: "Doctor Strange looks at 14,000,605 possible futures before the fight with Thanos. The heroes win in one." },
  { id: "five-hours", film: "endgame", kind: "story", text: "Scott Lang is stuck in the quantum realm for five years. For him it is five hours." },
  { id: "singing-planet", film: "the-marvels", kind: "story", text: "On the planet Aladna people talk by singing. Captain Marvel is married to its prince, on paper." },
  { id: "bus", film: "shang-chi", kind: "story", text: "The man filming the fight on the bus in Shang-Chi also sells food in the street in Spider-Man: Homecoming. Same actor, Zach Cherry." },
  { id: "damage", film: "homecoming", kind: "story", text: "The Vulture began as an ordinary builder who was hired to clear up after The Avengers, then lost the job to a government office." },
  { id: "samuel-sterns", film: "brave-new-world", kind: "story", spoils: "brave-new-world", text: "The villain of Captain America: Brave New World waited 17 years. He was last seen, with something dripping in his head, in The Incredible Hulk." },
  { id: "vibranium", film: "first-avenger", kind: "story", text: "Captain America’s shield is made of vibranium, the metal that Wakanda is built on." },
  { id: "slattery", film: "shang-chi", kind: "story", spoils: "iron-man-3", text: "Trevor, the actor who pretended to be the Mandarin, was later kidnapped by the real one, who kept him as a kind of jester." },
  { id: "dog", film: "guardians", kind: "story", text: "The dog in the space suit is Cosmo. She turns up after the first Guardians film, and is a member of the team by the end of the third." },
];
if (new Set(facts.map((f) => f.id)).size !== facts.length) throw new Error("Fact ids must be different.");
facts.forEach((f) => { getFilm(f.film); if (f.spoils) getFilm(f.spoils); });
