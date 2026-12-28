import { getFilm } from "./films";

/**
 * Every hero fills in this same shape, so nobody gets a thinner page than anyone else.
 * Only the art direction differs, and that lives in each hero's own components.
 */
export type Character = {
  slug: string;
  name: string;
  realName: string;
  intro: string;
  origin: { title: string; text: string }[];
  forms: { id: string; name: string; film: string; text: string; spoils?: string }[];
  powers: { name: string; text: string }[];
  moments: { title: string; place: string; film: string; text: string }[];
  /** `spoils` names the film whose ending the text gives away. */
  relationships: { name: string; role: string; text: string; spoils?: string }[];
  films: string[];
  music: { title: string; artist: string; film: string; text: string }[];
};

export const ironMan: Character = {
  slug: "iron-man",
  name: "Iron Man",
  realName: "Tony Stark",
  intro: "Engineer, show-off, worrier. He solves every problem by building something, including the problems he built last time.",
  origin: [
    { title: "The convoy", text: "Tony Stark demonstrates a missile in Afghanistan. Minutes later his convoy is hit, and the shrapnel in his chest comes from a shell with his own name on it." },
    { title: "The cave", text: "Ho Yinsen keeps him alive with an electromagnet wired to a car battery. Told to build a missile, the two of them build a suit instead." },
    { title: "The press conference", text: "Back home, he shuts down the weapons division. Handed a cover story to read about the armoured man in the news, he puts the cards down and tells the truth." },
  ],
  forms: [
    { id: "mark-1", name: "Mark I", film: "iron-man", text: "Hammered out of missile parts in a cave with Yinsen. Flamethrowers, a bare back and knees, one short burst of flight and exactly one job: the front door." },
    { id: "mark-2", name: "Mark II", film: "iron-man", text: "The bare-metal flight prototype, and the first with a proper display and repulsors. It ices up at altitude. Rhodey later flies off in it." },
    { id: "mark-3", name: "Mark III", film: "iron-man", text: "Gold-titanium alloy to beat the ice, wrist missiles, shoulder guns, and a little hot-rod red. The one that made the name." },
    { id: "mark-4", name: "Mark IV", film: "iron-man-2", text: "The one he drops into the Stark Expo wearing, and the one he wears to his own disastrous birthday party." },
    { id: "mark-5", name: "Mark V", film: "iron-man-2", text: "The suitcase suit. Light, red and silver, and folded small enough to carry to a racetrack in Monaco." },
    { id: "mark-6", name: "Mark VI", film: "iron-man-2", text: "Built around the new element, which is why the light in the chest is a triangle. Laser cutters in the arms, good for one use." },
    { id: "mark-7", name: "Mark VII", film: "avengers", text: "Locks on to a pair of bracelets and assembles around him in mid-air, after Loki throws him out of a window. It carries a missile into space the same day." },
    { id: "mark-17", name: "Mark XVII, Heartbreaker", film: "iron-man-3", text: "One of the Iron Legion, with an oversized chest reactor built for one enormous blast." },
    { id: "mark-33", name: "Mark XXXIII, Silver Centurion", film: "iron-man-3", text: "Red and silver, with blades in the arms. He jumps into it halfway through the fight at the docks." },
    { id: "mark-38", name: "Mark XXXVIII, Igor", film: "iron-man-3", text: "The big blue one. A heavy lifter with a hunched back, which arrives and holds up a collapsing rig." },
    { id: "mark-42", name: "Mark XLII", film: "iron-man-3", text: "Every piece flies to him on its own, called by chips in his arms. Most of the time, anyway. More gold than red." },
    { id: "mark-43", name: "Mark XLIII", film: "age-of-ultron", text: "The same idea, finished properly. In sentry mode it stands guard with nobody inside." },
    { id: "mark-44", name: "Mark XLIV, Hulkbuster", film: "age-of-ultron", text: "A suit for his suit. Designed with Bruce Banner to stop Bruce Banner, and delivered from orbit by a satellite called Veronica." },
    { id: "mark-45", name: "Mark XLV", film: "age-of-ultron", text: "Rounder, redder, with a six-sided reactor. The first with F.R.I.D.A.Y. in his ear, because J.A.R.V.I.S. is no longer there." },
    { id: "mark-46", name: "Mark XLVI", film: "civil-war", text: "The helmet folds away by itself. Worn at the airport, and in Siberia, where a shield ends the argument." },
    { id: "mark-47", name: "Mark XLVII", film: "homecoming", text: "Silver, red and gold. He sends it to fish Peter out of a lake, and dials in from a party." },
    { id: "mark-48", name: "Mark XLVIII, Hulkbuster 2.0", film: "infinity-war", text: "Sleeker, and works without a suit underneath. Banner drives it in Wakanda when the Hulk refuses to come out." },
    { id: "mark-50", name: "Mark L", film: "infinity-war", text: "Nanotech stored in the chest housing. It becomes blades, shields and thrusters, and heals itself until there is none left." },
    { id: "mark-85", name: "Mark LXXXV", film: "endgame", spoils: "endgame", text: "The last one. Nanotech with gold sleeves, tough enough to take a lightning strike from Thor and spend it. It can also hold six stones." },
  ],
  powers: [
    { name: "Repulsors", text: "Built as flight stabilisers. They turned out to be good at knocking people through walls." },
    { name: "Unibeam", text: "Straight from the chest reactor. The biggest hit he has, and the most expensive." },
    { name: "Flight", text: "Boot thrusters for lift, palms for steering. The first indoor test ended on the ceiling." },
    { name: "Onboard AI", text: "J.A.R.V.I.S. first, then F.R.I.D.A.Y. They fly, scan, calculate and talk back." },
    { name: "Nanotech", text: "Blades, shields, thrusters and patches, all from one housing, until the supply runs out." },
    { name: "Tony himself", text: "Take away the suit and he still has a garage, a hardware store and a very bad idea that works." },
  ],
  moments: [
    { title: "“I am Iron Man”", place: "Los Angeles", film: "iron-man", text: "Four words that end the secret identity before it starts." },
    { title: "A one-way trip", place: "Above Manhattan", film: "avengers", text: "He carries a nuclear missile through the portal without knowing if he will come back." },
    { title: "The barrel of monkeys", place: "Air Force One", film: "iron-man-3", text: "Thirteen people falling, and a suit that can carry four." },
    { title: "The lost element", place: "Malibu", film: "iron-man-2", text: "His father hid an atom in the layout of a model city. He knocks holes in his own walls to build it." },
    { title: "The suit of armour around the world", place: "Avengers Tower", film: "age-of-ultron", text: "He tries to end the fight for good, without asking anyone. It wakes up and disagrees." },
    { title: "Siberia", place: "A Hydra bunker", film: "civil-war", text: "A tape from December 1991. He isn’t angry about the Accords any more." },
    { title: "Titan", place: "Titan", film: "infinity-war", text: "He fights Thanos almost alone, and gets one drop of blood for it." },
    { title: "The last snap", place: "Avengers Compound", film: "endgame", text: "The same four words, and this time he knows what they cost." },
  ],
  relationships: [
    { name: "Pepper Potts", role: "Partner", text: "Ran the company, then ran the rest of it too." },
    { name: "James Rhodes", role: "Best friend", text: "Borrowed a suit once. Never really gave it back." },
    { name: "Happy Hogan", role: "Head of security", text: "Driver, bodyguard, and very keen on name badges." },
    { name: "Peter Parker", role: "Protégé", spoils: "endgame", text: "The reason he tried one more time." },
    { name: "Steve Rogers", role: "Friend and rival", text: "They agreed about what mattered and argued about everything else." },
    { name: "Morgan Stark", role: "Daughter", spoils: "endgame", text: "Holds the family record for loving someone: three thousand." },
    { name: "Howard Stark", role: "Father", text: "Never said he was proud. Left it on a reel of film instead, for someone to find." },
    { name: "Bruce Banner", role: "Science partner", text: "The only other person who speaks the language. Also the reason for the Hulkbuster." },
    { name: "Ho Yinsen", role: "The first to save him", text: "Told him not to waste his life." },
  ],
  films: ["iron-man", "incredible-hulk", "iron-man-2", "avengers", "iron-man-3", "age-of-ultron", "civil-war", "homecoming", "infinity-war", "endgame"],
  music: [
    { title: "Back in Black", artist: "AC/DC", film: "iron-man", text: "Playing in the Humvee as the film opens." },
    { title: "Iron Man", artist: "Black Sabbath", film: "iron-man", text: "Straight into the credits." },
    { title: "Driving With the Top Down", artist: "Ramin Djawadi", film: "iron-man", text: "The guitar-led score of the first film." },
    { title: "Shoot to Thrill", artist: "AC/DC", film: "iron-man-2", text: "His entrance at the Stark Expo." },
    { title: "Can You Dig It", artist: "Brian Tyler", film: "iron-man-3", text: "The theme, dressed as a 1970s cop show." },
  ],
};

export const doctorStrange: Character = {
  slug: "doctor-strange",
  name: "Doctor Strange",
  realName: "Stephen Strange",
  intro: "A surgeon who could fix anyone but himself. He went looking for his old hands and came back with a much larger job.",
  origin: [
    { title: "Steady hands", text: "Stephen Strange is the best neurosurgeon in New York, and he picks his patients by what they will do for his record." },
    { title: "The road", text: "He looks at a scan while driving too fast in the rain. The car goes over the edge. Eleven steel pins hold his hands together, and they never stop shaking." },
    { title: "The door", text: "With his money gone, he knocks at Kamar-Taj hoping for medicine. The Ancient One pushes his spirit out of his body and lets him think again." },
  ],
  forms: [
    { id: "cloak", name: "Cloak of Levitation", film: "doctor-strange", text: "It chose him, not the other way round. It flies, fights and wipes away tears whether he likes it or not." },
    { id: "eye", name: "Eye of Agamotto", film: "doctor-strange", text: "An amulet that held the Time Stone. It can rewind an apple, a city, or an argument." },
    { id: "sling-ring", name: "Sling ring", film: "doctor-strange", text: "Two fingers, one clear picture of where you want to be, and a circle drawn in the air." },
    { id: "darkhold", name: "The Darkhold", film: "multiverse-of-madness", spoils: "multiverse-of-madness", text: "A book of answers that damages whoever reads it. He read it." },
  ],
  powers: [
    { name: "Eldritch shields", text: "Discs of orange light, worn on the forearms. They block, they cut, and they look very good." },
    { name: "Portals", text: "A door from anywhere to anywhere, provided he can picture it and finish the circle." },
    { name: "Mirror Dimension", text: "A copy of the world where nothing breaks for real, so the streets can fold up." },
    { name: "Astral form", text: "His spirit steps out while his body rests. Useful for reading late, and for fights in hospitals." },
    { name: "Time magic", text: "With the Time Stone he could loop a moment or look ahead. He gave it away for a reason." },
    { name: "Dreamwalking", text: "Borrowing the body of another Stephen in another universe. Even a dead one." },
  ],
  moments: [
    { title: "The folding city", place: "New York", film: "doctor-strange", text: "A chase through Manhattan while the streets turn over like pages." },
    { title: "“I’ve come to bargain”", place: "The Dark Dimension", film: "doctor-strange", text: "He cannot beat Dormammu, so he traps them both in one moment until Dormammu gives in." },
    { title: "One in 14,000,605", place: "Titan", film: "infinity-war", text: "He looks at every way the war could go and finds a single win. Then he hands over the stone." },
    { title: "Every door at once", place: "Avengers Compound", film: "endgame", text: "Portals open across the field and everybody walks through." },
    { title: "The spell that slipped", place: "New York Sanctum", film: "no-way-home", text: "Six changes in the middle of one casting, and the multiverse comes knocking." },
  ],
  relationships: [
    { name: "Wong", role: "Friend, librarian, boss", spoils: "no-way-home", text: "Sorcerer Supreme on a technicality, and the better at paperwork." },
    { name: "The Ancient One", role: "Teacher", text: "Told him it was not about him." },
    { name: "Christine Palmer", role: "The one he lost", text: "Knew exactly who he was, in more than one universe." },
    { name: "Karl Mordo", role: "Ally turned enemy", spoils: "doctor-strange", text: "Believed in the rules until he saw who was breaking them." },
    { name: "America Chavez", role: "Student", text: "Can open the doors he only reads about." },
    { name: "Peter Parker", role: "The favour", text: "Asked for one spell. It did not go well." },
  ],
  films: ["doctor-strange", "ragnarok", "infinity-war", "endgame", "no-way-home", "multiverse-of-madness", "doomsday"],
  music: [
    { title: "Shining Star", artist: "Earth, Wind & Fire", film: "doctor-strange", text: "His choice for the operating theatre." },
    { title: "Feels So Good", artist: "Chuck Mangione", film: "doctor-strange", text: "He names the song and its year in the middle of surgery." },
    { title: "Interstellar Overdrive", artist: "Pink Floyd", film: "doctor-strange", text: "On the car stereo before the crash." },
    { title: "The Master of the Mystic End Credits", artist: "Michael Giacchino", film: "doctor-strange", text: "Harpsichord, sitar and a lot of nerve." },
    { title: "Multiverse of Madness score", artist: "Danny Elfman", film: "multiverse-of-madness", text: "Including a duel fought with the notes themselves." },
  ],
};

export const spiderMan: Character = {
  slug: "spider-man",
  name: "Spider-Man",
  realName: "Peter Parker",
  intro: "A kid from Queens who could be home finishing his homework. He is out here instead, because somebody has to be.",
  origin: [
    { title: "The kid from Queens", text: "Peter Parker already has the powers, a hoodie and a pair of home-made goggles when Tony Stark turns up on May’s sofa asking about a video." },
    { title: "The airport", text: "He is flown to Germany in a new suit, steals Captain America’s shield, helps bring down a giant and is sent home with a story he can’t tell anyone." },
    { title: "Close to the ground", text: "Back in Queens he waits for a call that doesn’t come. So he finds lost bikes, gives directions, and gets a churro for his trouble." },
  ],
  forms: [
    { id: "homemade", name: "Homemade suit", film: "civil-war", text: "A hoodie, a pair of goggles that help him focus, and web fluid he mixed at school." },
    { id: "stark", name: "Stark suit", film: "civil-war", text: "Lenses that move when he does, hundreds of web settings, and a training-wheels mode he was not supposed to find." },
    { id: "iron-spider", name: "Iron Spider", film: "infinity-war", text: "Nanotech, four extra legs, and just enough air to follow a spaceship out of the sky." },
    { id: "stealth", name: "Stealth suit", film: "far-from-home", text: "Black tactical gear for a school trip. The European press called him Night Monkey." },
    { id: "upgraded", name: "Upgraded suit", film: "far-from-home", text: "Red and black, designed by Peter himself on a jet, with Happy choosing the music." },
    { id: "swing", name: "The hand-sewn suit", film: "no-way-home", spoils: "no-way-home", text: "Bright red, bright blue, made alone at a sewing machine. Nobody paid for it but him." },
    { id: "new-day", name: "The full-time suit", film: "brand-new-day", spoils: "brand-new-day", text: "Four years on, with a larger spider across the chest. By now the webs come from his own wrists, which was not part of the design." },
  ],
  powers: [
    { name: "Web-shooters", text: "His own invention. The strength came from the spider; the chemistry is all Peter." },
    { name: "Spider-sense", text: "The hairs on his arm know first. May calls it the Peter tingle, and he wishes she wouldn’t." },
    { name: "Wall-crawling", text: "Brick, glass, the outside of a plane. Shoes included, and nobody asks how." },
    { name: "Strength", text: "Enough to hold a ferry together for a moment. Almost enough, anyway." },
    { name: "Agility", text: "He dodges first and works out what he dodged second." },
    { name: "Never shutting up", text: "Talks through every fight. It annoys them and it steadies him." },
  ],
  moments: [
    { title: "“Come on, Spider-Man”", place: "A warehouse in Queens", film: "homecoming", text: "Pinned under concrete with no fancy suit, he sees half a mask in a puddle and lifts." },
    { title: "The ferry", place: "Staten Island Ferry", film: "homecoming", text: "He webs a splitting ship together, ninety-eight percent of the way." },
    { title: "“I don’t want to go”", place: "Titan", film: "infinity-war", text: "He feels it coming before anyone else does, and holds on to Tony." },
    { title: "Eyes closed", place: "Tower Bridge, London", film: "far-from-home", text: "He stops trusting what he sees, shuts his eyes and walks through the illusion." },
    { title: "The coffee shop", place: "New York", film: "no-way-home", text: "He has the speech written down. She is safe and happy, so he folds it up and orders a coffee." },
    { title: "The letter he didn’t send", place: "Peter’s apartment", film: "brand-new-day", text: "Four years later he has written to MJ again, and still not posted it. Someone else finds it first." },
    { title: "Calming the Hulk", place: "Damage Control headquarters", film: "brand-new-day", text: "Bruce Banner helped him keep his own body under control. Now he has to do the same for Bruce." },
    { title: "The handshake", place: "New York", film: "brand-new-day", text: "He stops doing it all alone. He finds Ned, introduces himself, and their hands remember the rest." },
  ],
  relationships: [
    { name: "Aunt May", role: "Home", text: "Runs the kitchen, the charity drive and, when needed, the lecture." },
    { name: "MJ", role: "Noticed everything", spoils: "far-from-home", text: "Worked out who he was, and was only sixty-seven percent sure when she said it." },
    { name: "The telepath", role: "A voice in other people’s heads", spoils: "brand-new-day", text: "Jean Grey, hunting for her sister Sara. He is the one mind she can’t walk into, until he lets her." },
    { name: "Frank Castle", role: "The other vigilante", spoils: "brand-new-day", text: "They disagree about nearly everything, including whether Peter should have stood in the way of that shot." },
    { name: "Ned Leeds", role: "Guy in the chair", text: "Best friend, Lego partner, and the first to find out by accident." },
    { name: "Tony Stark", role: "The one who believed it", text: "Gave him a suit, took it back, and meant well both times." },
    { name: "Happy Hogan", role: "Reluctant contact", text: "Four hundred voicemails about churros. He listened to them." },
    { name: "Doctor Strange", role: "The favour", spoils: "no-way-home", text: "Cast the last spell because Peter asked him to." },
  ],
  films: ["civil-war", "homecoming", "infinity-war", "endgame", "far-from-home", "no-way-home", "brand-new-day", "doomsday"],
  music: [
    { title: "Spider-Man: Homecoming Suite", artist: "Michael Giacchino", film: "homecoming", text: "A theme that keeps tripping over its own feet, on purpose." },
    { title: "Blitzkrieg Bop", artist: "Ramones", film: "homecoming", text: "Queens’ own band, for Queens’ own hero." },
    { title: "Back in Black", artist: "AC/DC", film: "far-from-home", text: "On the jet, while he designs the suit. He gets the band wrong." },
    { title: "I Zimbra", artist: "Talking Heads", film: "no-way-home", text: "The scramble home once everybody knows his name." },
    { title: "The Magic Number", artist: "De La Soul", film: "no-way-home", text: "Over the credits. The number is three." },
    { title: "Suite New Day", artist: "Michael Giacchino", film: "brand-new-day", text: "His fourth Spider-Man score, with the old theme taken apart and rebuilt sadder." },
  ],
};

export const captainAmerica: Character = {
  slug: "captain-america",
  name: "Captain America",
  realName: "Steve Rogers",
  intro: "The army said he was too small, too sick and too stubborn. They were right about the last one.",
  origin: [
    { title: "4F", text: "Steve Rogers tries to enlist again and again, from a different town each time. A doctor, Abraham Erskine, asks if he wants to kill Nazis. He says he doesn’t like bullies." },
    { title: "Project Rebirth", text: "One serum, one machine, one volunteer. Erskine asks him to stay who he is: not a perfect soldier, but a good man." },
    { title: "The star-spangled man", text: "They put him in tights and send him round the country selling bonds. Then he hears that Bucky’s unit has been captured, and stops performing." },
  ],
  forms: [
    { id: "stage", name: "The stage shield", film: "first-avenger", text: "Painted steel for the bond tour. It stopped more tomatoes than bullets, until the night he walked into a Hydra base with it." },
    { id: "vibranium", name: "The vibranium shield", film: "first-avenger", text: "Howard Stark had it under a table and called it a prototype. It was all the vibranium they had." },
    { id: "stealth", name: "Stealth paint", film: "winter-soldier", text: "Blue and silver for S.H.I.E.L.D. night work. He goes back to the old colours when he stops taking orders." },
    { id: "scratched", name: "Clawed and left behind", film: "civil-war", spoils: "civil-war", text: "Scored by the Black Panther’s claws. Tony says it doesn’t belong to him, so he puts it down." },
    { id: "broken", name: "Half a shield", film: "endgame", spoils: "endgame", text: "Broken by Thanos. He tightens the strap over what is left and stands up again." },
    { id: "sam", name: "Sam’s shield", film: "brave-new-world", spoils: "endgame", text: "Sam Wilson carries it now, with wings and no serum. It felt like someone else’s, until it didn’t." },
  ],
  powers: [
    { name: "The shield", text: "Vibranium takes the hit and gives nothing back. It also comes back, which nobody has explained." },
    { name: "Super soldier", text: "The most a human body can do, on purpose, all day." },
    { name: "Tactics", text: "He reads a room, a street or an army, and gives everyone a job in one breath." },
    { name: "Healing", text: "Fast enough that he cannot get drunk. He has tried." },
    { name: "Endurance", text: "Seventy years in the ice, and on your left by breakfast." },
    { name: "Doing the right thing", text: "Even when it is against orders. Particularly then." },
  ],
  moments: [
    { title: "The dummy grenade", place: "Camp Lehigh", film: "first-avenger", text: "Everyone else runs. The smallest man in camp lies down on top of it." },
    { title: "A date at the Stork Club", place: "Over the Arctic", film: "first-avenger", text: "He puts the plane in the water and keeps Peggy talking about dancing until the radio goes quiet." },
    { title: "The elevator", place: "The Triskelion", film: "winter-soldier", text: "It fills up, floor by floor. He asks if anyone would like to get out first." },
    { title: "“I’m with you till the end of the line”", place: "Above the Potomac", film: "winter-soldier", text: "He drops the shield and refuses to fight his friend." },
    { title: "Worthy", place: "Avengers Compound", film: "endgame", text: "The hammer lifts off the ground, and it isn’t Thor who called it." },
    { title: "The hammer stays down", place: "Doom’s fortress, Latveria", film: "doomsday", text: "He came back with Peggy to stop a war between worlds. When Thor falls he reaches for the hammer again, and this time it won’t move. Doom already has his son." },
  ],
  relationships: [
    { name: "Peggy Carter", role: "The dance he owed", text: "Saw him before the serum and never needed to look again." },
    { name: "Bucky Barnes", role: "Oldest friend", text: "Pulled him out of alleys in Brooklyn. Steve returned the favour, many times." },
    { name: "Sam Wilson", role: "The one he trusts", text: "Met on a morning run, being overtaken." },
    { name: "Natasha Romanoff", role: "Partner", text: "Taught him to lie a little. He taught her the opposite." },
    { name: "Tony Stark", role: "Friend and rival", text: "Agreed on what mattered. Fought about how." },
    { name: "Thor", role: "Brother in arms", spoils: "endgame", text: "Always suspected Steve could lift it. Was delighted to be right." },
    { name: "Abraham Erskine", role: "The man who chose him", text: "Asked for a good man and pointed at his heart." },
  ],
  films: ["first-avenger", "avengers", "winter-soldier", "age-of-ultron", "civil-war", "infinity-war", "endgame", "brave-new-world", "doomsday"],
  music: [
    { title: "Star Spangled Man", artist: "Alan Menken", film: "first-avenger", text: "The bond-tour number, high kicks included." },
    { title: "Captain America March", artist: "Alan Silvestri", film: "first-avenger", text: "Brass, snare drum, chin up." },
    { title: "Trouble Man", artist: "Marvin Gaye", film: "winter-soldier", text: "Sam’s pick. Everything he missed, in one album." },
    { title: "It’s Been a Long, Long Time", artist: "Harry James and His Orchestra", film: "winter-soldier", text: "On the record player when he gets home and somebody is already there." },
    { title: "The Winter Soldier", artist: "Henry Jackman", film: "winter-soldier", text: "Metal scraping on metal, and a scream underneath." },
  ],
};

export const thor: Character = {
  slug: "thor",
  name: "Thor",
  realName: "Thor Odinson",
  intro: "Fifteen hundred years old, and still finding out what he’s for. He was sent to Earth as a punishment, and kept coming back because he liked the people.",
  origin: [
    { title: "A prince", text: "He grows up in Asgard with a brother, a throne waiting for him and a hammer that wins every argument. On the day he is to be crowned, Frost Giants break into the vault." },
    { title: "A war by lunchtime", text: "Told to leave it alone, he takes his friends to Jotunheim and starts a fight a thousand years of peace had been holding off. Odin has to come and fetch him." },
    { title: "Nobody", text: "Odin takes his power, his armour and his hammer, and throws him to Earth. He lands in New Mexico, where a scientist hits him with her car." },
  ],
  forms: [
    { id: "mjolnir", name: "Mjolnir", film: "thor", text: "Uru metal, from the heart of a dying star. Odin whispers a rule to it on the way down: whoever holds this hammer, if they be worthy, shall have the power of Thor." },
    { id: "swords", name: "Borrowed swords", film: "ragnarok", text: "No hammer, no hair, no cape. On Sakaar he goes into the arena with whatever is on the rack, and finds out who the champion is." },
    { id: "shards", name: "Mjolnir, in pieces", film: "ragnarok", spoils: "ragnarok", text: "Hela stops it with one hand and closes her fingers. The pieces lie in the grass on a Norwegian cliff for years." },
    { id: "stormbreaker", name: "Stormbreaker", film: "infinity-war", spoils: "infinity-war", text: "He holds a star’s furnace open with his bare hands while Eitri pours the metal. Groot gives his own arm for the handle. It calls the Bifröst, too." },
    { id: "mended", name: "Mjolnir, mended", film: "love-and-thunder", spoils: "love-and-thunder", text: "He once asked it to look after Jane, and it did as it was told. The cracks still glow, and the pieces can fly apart and come back." },
    { id: "thunderbolt", name: "Zeus’s Thunderbolt", film: "love-and-thunder", spoils: "love-and-thunder", text: "Taken from Zeus after a short disagreement. He uses it to lend his power to a crowd of kidnapped children, one teddy bear included." },
  ],
  powers: [
    { name: "Lightning", text: "He used to call it down through the hammer. Later it comes straight from him." },
    { name: "Flight, more or less", text: "He throws the hammer very hard and doesn’t let go. It looks better than it sounds." },
    { name: "Strength", text: "He can trade punches with the Hulk, and will tell anyone who asks that he won." },
    { name: "Taking a beating", text: "He has stood in the full blast of a star and lived. He wouldn’t recommend it." },
    { name: "The call", text: "He holds out a hand and waits. Whatever is in the way is about to have a door in it." },
    { name: "A very long life", text: "Around fifteen centuries so far. He describes most of the last ten as his youth." },
  ],
  moments: [
    { title: "It won’t move", place: "Puente Antiguo, New Mexico", film: "thor", text: "He fights through a whole S.H.I.E.L.D. camp in the rain to reach the hammer. It stays exactly where it is, and he kneels down in the mud." },
    { title: "The Bifröst breaks", place: "Asgard", film: "thor", text: "He smashes the bridge to save the Frost Giants he once wanted dead, and with it his only way back to Jane." },
    { title: "Funeral boats", place: "Asgard", film: "dark-world", text: "Frigga’s boat goes over the edge of the world, and the whole city lets its lights go up after her." },
    { title: "A friend from work", place: "The arena, Sakaar", film: "ragnarok", text: "The champion comes through the gate, and Thor is the only person in the building who is delighted." },
    { title: "“I’m still worthy”", place: "Asgard, 2013", film: "endgame", text: "He goes back to the day his mother died. She knows who he is at once. He holds out his hand, and the hammer still comes." },
    { title: "Uncle Thor", place: "Everywhere they’re needed", film: "love-and-thunder", text: "Pancakes first. Then he and Gorr’s daughter go off to save somebody, and she carries the axe." },
  ],
  relationships: [
    { name: "Loki", role: "Brother", spoils: "infinity-war", text: "Betrayed him more times than either could count, and died saving him. Thor never really stopped looking for him." },
    { name: "Odin", role: "Father", text: "Took everything away to teach him something. Annoyingly, it worked." },
    { name: "Frigga", role: "Mother", spoils: "endgame", text: "“Everyone fails at who they’re supposed to be.” He needed fifteen hundred years and a time machine to hear it." },
    { name: "Jane Foster", role: "The one he should have called", spoils: "love-and-thunder", text: "Hit him with a car, twice, then changed what he wanted. In the end she was Thor as well, and died in his arms." },
    { name: "Valkyrie", role: "The last of the Valkyries", spoils: "endgame", text: "He gave her his throne because she was already doing the job." },
    { name: "Bruce Banner", role: "Friend from work", text: "The strongest Avenger. Thor would like that recount." },
    { name: "Rocket", role: "The rabbit", spoils: "infinity-war", text: "Gave him an eye, a lift to a dying star, and somebody to say it all out loud to." },
    { name: "Heimdall", role: "The one who sees", spoils: "infinity-war", text: "Kept the gate, broke the rules when it mattered, and used his last breath to send Hulk home." },
    { name: "Love", role: "The family he chose", spoils: "love-and-thunder", text: "Gorr’s daughter, brought back by Eternity. She calls him Uncle Thor." },
  ],
  films: ["thor", "avengers", "dark-world", "age-of-ultron", "ragnarok", "infinity-war", "endgame", "love-and-thunder", "doomsday"],
  music: [
    { title: "Immigrant Song", artist: "Led Zeppelin", film: "ragnarok", text: "Written after a trip to Iceland. It mentions the hammer of the gods, so this was only a matter of time." },
    { title: "Earth to Asgard", artist: "Patrick Doyle", film: "thor", text: "The first theme: homesick, in both directions." },
    { title: "Into Eternity", artist: "Brian Tyler", film: "dark-world", text: "A choir for the funeral boats." },
    { title: "Ragnarok Suite", artist: "Mark Mothersbaugh", film: "ragnarok", text: "Norse gods and an old synthesiser. It should not work." },
    { title: "Sweet Child O’ Mine", artist: "Guns N’ Roses", film: "love-and-thunder", text: "The last big one, for him and for Love." },
  ],
};

export const hulk: Character = {
  slug: "hulk",
  name: "Hulk",
  realName: "Bruce Banner",
  intro: "Seven PhDs and one bad temper. Bruce Banner spent years looking for a way to be rid of the Hulk, and it turned out the Hulk was looking for a way to be rid of him.",
  origin: [
    { title: "The dose", text: "Dr Bruce Banner is told he is working on a way to survive radiation. It is really an old army project to build a better soldier. Sure that it’s safe, he sits down in the chair himself." },
    { title: "The morning after", text: "The lab is wrecked, people are hurt, and Betty is in hospital. He remembers almost none of it. General Ross calls him army property, and he runs." },
    { title: "One drop", text: "In Rio he works in a soda factory and keeps his heart rate down. He cuts his finger, one drop falls into one bottle, and the bottle goes to America." },
  ],
  forms: [
    { id: "shorts", name: "The purple ones", film: "incredible-hulk", text: "He needs something that stretches. Betty comes back from the shop with a huge pair of purple shorts. He would rather take his chances." },
    { id: "borrowed", name: "A security guard’s trousers", film: "avengers", text: "He falls out of the sky, through a warehouse roof, and wakes up with nothing on. The guard is very decent about it, and asks if he’s an alien." },
    { id: "headphones", name: "The big headphones", film: "age-of-ultron", text: "For the flight home after a fight. A blanket round his shoulders, opera in his ears, and nobody speaks to him until he looks up." },
    { id: "champion", name: "The champion’s kit", film: "ragnarok", spoils: "ragnarok", text: "Shoulder armour, a crested helmet, a hammer the size of a car and an axe to go with it. The first clothes anybody made for the Hulk." },
    { id: "duran", name: "Tony’s spare clothes", film: "ragnarok", spoils: "ragnarok", text: "All he can find on the Quinjet. A Duran Duran T-shirt, a jacket, and trousers cut for a man who never needs to sit down." },
    { id: "buster", name: "The Hulkbuster", film: "infinity-war", spoils: "infinity-war", text: "The suit he helped design to stop himself. With the Hulk on strike, he has to wear it, and he trips over in the first field." },
    { id: "cardigan", name: "A cardigan, size enormous", film: "endgame", spoils: "endgame", text: "Reading glasses, soft knitwear, and good manners at the breakfast table. This is what peace looks like at eight feet tall." },
    { id: "inhibitor", name: "The inhibitor", film: "brand-new-day", spoils: "brand-new-day", text: "A small device that keeps the Hulk asleep while Professor Banner teaches. It works perfectly for as long as it is attached." },
  ],
  powers: [
    { name: "Getting angry", text: "The angrier he gets, the stronger he gets. Nobody has found the top of the scale, and nobody has volunteered to look." },
    { name: "The thunderclap", text: "He claps once and the air does the rest. He has put out a burning helicopter with it, to save Betty." },
    { name: "The leap", text: "He can’t fly. He jumps, and the ground takes it personally." },
    { name: "Not dying", text: "Bullets flatten on him. Bruce once tried to end it himself, and the other guy spat the bullet out." },
    { name: "Seven PhDs", text: "None of them is in flying alien spaceships. He did mention that." },
    { name: "Coming back", text: "However far he goes, he can be talked down. It takes the right voice and a lot of nerve." },
  ],
  moments: [
    { title: "Out of the helicopter", place: "Harlem, New York", film: "incredible-hulk", text: "He isn’t sure it will work. He looks at Betty, falls backwards out of the door, and hits the street before anything green happens." },
    { title: "“I’m always angry”", place: "Park Avenue, New York", film: "avengers", text: "Steve suggests that now might be a good time to get angry. Bruce tells him his secret over his shoulder, and stops a flying whale with one fist." },
    { title: "Veronica", place: "Johannesburg", film: "age-of-ultron", text: "Tony drops a bigger suit from orbit and keeps apologising while he uses it. When the dust clears, the Hulk sees the faces in the street." },
    { title: "The long way down", place: "Asgard", film: "ragnarok", text: "Bruce knows that if he changes again he may never come back. He jumps anyway, and lands on his face on the rainbow bridge, still Bruce." },
    { title: "“No”", place: "New York", film: "infinity-war", text: "Aliens in the street, everyone watching, and Bruce straining until he goes a bit green around the neck. Then a very deep voice says no." },
    { title: "Everybody comes home", place: "Avengers Compound", film: "endgame", text: "Nobody else would survive it. He puts on all six stones and clicks his fingers, and outside the window the birds are back." },
  ],
  relationships: [
    { name: "Betty Ross", role: "The one who isn’t scared", text: "She walks up to him in the rain, in a cave, and tells him it’s all right. For her, it always was." },
    { name: "General Ross", role: "Her father", text: "Built the problem, then spent years hunting it with tanks." },
    { name: "Natasha Romanoff", role: "The sun’s getting low", spoils: "endgame", text: "Held out a hand to him when he was at his worst. When she didn’t come home he picked up a bench and threw it across the lake." },
    { name: "Tony Stark", role: "Poked him with a stick", text: "Everyone else spoke to Bruce carefully. Tony gave him an electric shock to see what would happen, and offered him a job." },
    { name: "Thor", role: "Friend from work", spoils: "ragnarok", text: "Told each of them that he preferred him to the other one. They compared notes." },
    { name: "Valkyrie", role: "Angry Girl", spoils: "ragnarok", text: "His best friend on Sakaar. They have both been drinking to forget a planet." },
    { name: "Jennifer Walters", role: "Cousin", text: "A car crash, a cut, and some of his blood gets into hers. She had the anger under control on the first day, and explained why." },
    { name: "Skaar", role: "From Sakaar", text: "Bruce brings him to a family barbecue at the end of She-Hulk. There is a good deal to catch up on." },
    { name: "Peter Parker", role: "Student", spoils: "brand-new-day", text: "Bruce taught him to keep his own body in check. Then Peter had to hang off a building and do the same for Bruce." },
  ],
  films: ["incredible-hulk", "avengers", "iron-man-3", "age-of-ultron", "ragnarok", "infinity-war", "captain-marvel", "endgame", "shang-chi", "brand-new-day", "doomsday"],
  music: [
    { title: "Hulk Theme", artist: "Craig Armstrong", film: "incredible-hulk", text: "Two notes, like something large on the stairs." },
    { title: "Bruce Goes Home", artist: "Craig Armstrong", film: "incredible-hulk", text: "Borrows the sad piano from the old television series, the one he always walked away to." },
    { title: "Casta Diva", artist: "Maria Callas", film: "age-of-ultron", text: "What’s playing in the big headphones." },
    { title: "Hulkbuster", artist: "Brian Tyler", film: "age-of-ultron", text: "Two very heavy things, meeting." },
  ],
};

for (const c of [ironMan, doctorStrange, spiderMan, captainAmerica, thor, hulk]) {
  [...c.films, ...c.moments.map((m) => m.film), ...c.music.map((m) => m.film), ...c.forms.map((f) => f.film)].forEach(getFilm);
}

export function listenUrl(title: string, artist: string) {
  return `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`)}`;
}

/** The first ten heroes. `href` is set once a hero's world is open. */
export const roster = [
  { id: "iron-man", name: "Iron Man", world: "Blueprints that build themselves", href: "/heroes/iron-man" },
  { id: "doctor-strange", name: "Doctor Strange", world: "A city that folds", href: "/heroes/doctor-strange" },
  { id: "captain-america", name: "Captain America", world: "1940s enlistment posters", href: "/heroes/captain-america" },
  { id: "thor", name: "Thor", world: "Rune carvings and storms", href: "/heroes/thor" },
  { id: "hulk", name: "Hulk", world: "Walls that crack", href: "/heroes/hulk" },
  { id: "black-widow", name: "Black Widow", world: "Redacted files" },
  { id: "spider-man", name: "Spider-Man", world: "Halftone and web lines", href: "/heroes/spider-man" },
  { id: "black-panther", name: "Black Panther", world: "Woven vibranium" },
  { id: "scarlet-witch", name: "Scarlet Witch", world: "A sitcom, glitching" },
  { id: "loki", name: "Loki", world: "Paperwork and variants" },
] as const satisfies readonly { id: string; name: string; world: string; href?: string }[];
