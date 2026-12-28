import { films, getFilm } from "./films";

/**
 * Short reads. Plot points were checked against each film's Wikipedia plot summary in December 2026; the words are our own.
 * `start` and `middle` stop before the twists. `end` gives the ending away and always sits behind a spoiler cover.
 */
export type Story = {
  /** Why someone who has never seen a Marvel film might like this one. */
  pitch: string;
  start: string;
  middle: string;
  end: string;
  /** What the cover says it is hiding, without giving it away. */
  hides: string;
  /** Films worth seeing first. None means you can start here. */
  first?: string[];
};

export const stories: Record<string, Story> = {
  "iron-man": {
    pitch: "A funny, fast story about a man who has to face what he sells. No homework needed.",
    start: "Tony Stark is rich, brilliant and sells missiles. In Afghanistan one of his own goes off beside him, and he wakes in a cave with shrapnel near his heart and an electromagnet keeping it out.",
    middle: "His captors want a missile. He and a fellow prisoner, Yinsen, build a suit of armour and a small power source instead. Home again, Tony shuts down the weapons business and starts on a better suit.",
    end: "Obadiah Stane, his father’s old partner, had paid for the kidnapping. He takes the reactor out of Tony’s chest and builds a bigger suit. Pepper overloads the factory reactor and Stane falls into it. Told to keep quiet, Tony tells the press: “I am Iron Man.” Then Nick Fury turns up to talk about a team.",
    hides: "who set Tony up",
  },
  "incredible-hulk": {
    pitch: "A chase film. The man running is far more dangerous than the people chasing him.",
    start: "An army experiment went wrong, and now Bruce Banner turns into the Hulk when his heart passes 200 beats a minute. He hides in Rio, learns to breathe slowly, and looks for a cure.",
    middle: "One drop of his blood in a soda bottle gives him away. General Ross sends soldiers, among them Emil Blonsky, who loses to the Hulk and decides he wants to be one. Bruce runs home to Betty Ross, the general’s daughter.",
    end: "Blonsky forces a scientist to inject him with Banner’s blood and becomes the Abomination. As he tears up Harlem, Bruce jumps out of a helicopter and hopes the Hulk shows up. He does, and he wins, and he stops when Betty asks. Later Tony Stark finds Ross in a bar and mentions a team.",
    hides: "what Blonsky becomes",
  },
  "iron-man-2": {
    pitch: "What happens after you tell the world your secret. Racing cars, bad parties and Black Widow’s first fight.",
    start: "Everyone knows Tony is Iron Man, and everyone wants his suit. He isn’t telling them that the reactor in his chest is slowly poisoning him.",
    middle: "Ivan Vanko, whose father helped invent that reactor, attacks Tony in the middle of a race in Monaco. Tony makes Pepper head of the company, wrecks his own birthday party, and Rhodey flies off in one of his suits.",
    end: "Hidden in his father’s model of the Stark Expo, Tony finds the design for a new element, and it cures him. Vanko hijacks an army of drones and Rhodey’s suit. Natasha, who had been posing as Tony’s assistant, gets Rhodey free, and the two friends beat Vanko together. In New Mexico, somebody finds a hammer.",
    hides: "how Tony is cured",
    first: ["iron-man"],
  },
  thor: {
    pitch: "A god with no manners gets dropped in a small town. Half Shakespeare, half comedy.",
    start: "Thor is about to become king of Asgard when Frost Giants break in. He starts a fight he was told not to, so his father Odin takes his powers, throws him to Earth and sends his hammer after him.",
    middle: "He lands in New Mexico in front of Jane Foster, a scientist who was looking for exactly this kind of thing. He finds the hammer. It won’t move. At home, his brother Loki learns he was born a Frost Giant.",
    end: "Loki let the giants in. Now king, he sends the Destroyer, a suit of armour full of fire, to finish Thor. Thor offers his own life to save the town, and the hammer decides he is worthy. He breaks the rainbow bridge to stop Loki destroying the giants’ world, which cuts him off from Jane. Loki lets go and falls.",
    hides: "who let the giants in",
  },
  "first-avenger": {
    pitch: "A war adventure with a big heart. The hero is decent before he is strong, and that is the point.",
    start: "In the 1940s, Steve Rogers is small, ill and turned away by the army again and again. Dr Erskine sees something better than muscle in him and picks him for an experiment.",
    middle: "It works, then Erskine is murdered and the formula is lost. Steve is sent on tour to sell war bonds, until he hears that his best friend Bucky has been captured, and goes to get him.",
    end: "Bucky falls from a train and is thought dead. Steve boards a bomber to stop the Red Skull, who picks up the Tesseract and vanishes into space. With no safe way to land, Steve says goodbye to Peggy over the radio and puts the plane down in the ice. He wakes almost seventy years later, in New York.",
    hides: "how the war ends for Steve",
  },
  avengers: {
    pitch: "Six people who don’t get on have to save a city. The jokes are as good as the fights.",
    start: "Loki steps out of a portal and steals the Tesseract, a cube of enormous power. Nick Fury calls in everyone he has: Iron Man, Captain America, Thor, the Hulk, Black Widow and Hawkeye. Hawkeye is already under Loki’s control.",
    middle: "They catch Loki rather easily. On a flying aircraft carrier they argue with each other, and with Fury, whose agency has been planning weapons with the cube. Loki was counting on that.",
    end: "Loki escapes and kills Agent Coulson, and that finally makes them a team. An alien army pours through a hole above New York. The Hulk swings Loki around like a rug. Tony carries a nuclear missile through the hole and falls back just before Natasha shuts it. Then they eat shawarma. Somewhere far away, Loki’s backer smiles.",
    hides: "how the team wins",
  },
  "iron-man-3": {
    pitch: "A detective story with a hero who can’t sleep. It works even if you only know the name.",
    start: "Since New York, Tony has panic attacks and builds suits instead of sleeping. A terrorist called the Mandarin is bombing America, and one blast puts Tony’s friend Happy in a coma. Tony gives his home address on television.",
    middle: "Helicopters knock the house into the sea. Everyone thinks he is dead. He is in Tennessee with a broken suit, a hardware shop and a boy called Harley.",
    end: "The Mandarin is an actor. The man behind him is Aldrich Killian, whose Extremis treatment heals people and sometimes makes them explode. Killian takes Pepper and uses it on her. She falls, survives, and kills him herself. Tony blows up his suits, has the shrapnel removed and throws the old reactor into the sea.",
    hides: "who the Mandarin is",
    first: ["avengers"],
  },
  "dark-world": {
    pitch: "Brothers who can’t trust each other on a doomed errand. Come for Loki.",
    start: "A weapon called the Aether was hidden long ago. In London, Jane Foster falls through a hole between worlds and it climbs inside her. That wakes Malekith, who wants it to put out every light there is.",
    middle: "Thor takes Jane to Asgard. Malekith attacks, and Thor’s mother Frigga dies protecting Jane. The only one who knows a secret way out is Loki, and he is in prison.",
    end: "Loki helps, tricks Malekith and seems to die in Thor’s arms. The last fight falls through one world after another over Greenwich until Malekith is crushed by his own ship. Thor turns down the throne. The Odin he says it to is Loki.",
    hides: "what Loki is up to",
    first: ["thor", "avengers"],
  },
  "winter-soldier": {
    pitch: "A proper spy thriller that happens to have a shield in it. Many fans’ favourite.",
    start: "Steve works for S.H.I.E.L.D. in Washington and is trying to catch up on seventy years. His bosses are about to launch three flying warships that can shoot people before they do anything wrong.",
    middle: "Nick Fury gets suspicious and is shot in Steve’s flat by a masked killer with a metal arm. Steve is told to trust no one. He goes on the run with Natasha and a new friend, Sam Wilson.",
    end: "S.H.I.E.L.D. has been full of Hydra, the enemy from the war, for decades. The killer is Bucky, frozen and wiped again and again. Fury faked his death. They bring down the ships and leak every secret. Steve stops fighting and lets Bucky hit him, and Bucky pulls him out of the river, then walks away.",
    hides: "who the assassin is",
    first: ["first-avenger"],
  },
  guardians: {
    pitch: "A space comedy with a perfect 70s soundtrack. You need to know nothing.",
    start: "Peter Quill was taken from Earth as a boy, on the night his mother died. All grown up, he steals a silver orb and finds that everyone in the galaxy wants it.",
    middle: "In prison he meets the rest of the worst team possible: Gamora, an assassin; Drax, who takes everything literally; Rocket, who is not a raccoon if you ask him; and Groot, a tree with three words. They break out together.",
    end: "Inside the orb is an Infinity Stone. Ronan puts it in his hammer to destroy a planet. Groot grows himself into a ball around his friends and dies. Quill challenges Ronan to a dance-off, grabs the stone, and survives because the others hold his hands. A twig of Groot goes in a pot, and starts to dance.",
    hides: "who doesn’t make it",
  },
  "age-of-ultron": {
    pitch: "The team at its most tired and most fun, against a robot with their own sense of humour.",
    start: "Tony wants a machine that can guard the world so the Avengers can stop. He and Bruce use the gem in Loki’s sceptre to make one. It wakes up, reads everything about us, and decides people are the problem.",
    middle: "Ultron teams up with the twins Wanda and Pietro. Wanda gets into the Avengers’ heads, the Hulk is set loose on a city, and the team has to hide at a farmhouse that belongs to Hawkeye’s secret family.",
    end: "Ultron builds himself a perfect body, and the Avengers steal it. J.A.R.V.I.S. goes in and Vision comes out, and he can lift Thor’s hammer. Ultron raises a whole city to drop it on the Earth. They break it up in the air, but Pietro dies saving Hawkeye. The Hulk flies off alone.",
    hides: "who Vision is, and who dies",
    first: ["avengers", "winter-soldier"],
  },
  "ant-man": {
    pitch: "A small, silly heist film. The final battle takes place on a child’s train set.",
    start: "Scott Lang is out of prison and wants to see his daughter Cassie, but nobody will employ him. He burgles an old man’s safe and finds only a strange motorbike suit. He tries it on and shrinks.",
    middle: "The old man, Hank Pym, wanted him to steal it. Pym’s former pupil Darren Cross is about to sell a shrinking weapon, and Pym needs a burglar. Pym’s daughter Hope teaches Scott to punch. He also has to learn to talk to ants.",
    end: "The job goes wrong and Cross takes Cassie hostage. The only way into his suit is to shrink past the safe limit, into the quantum realm, which nobody has come back from. Scott does it, and hears Cassie, and gets home. Hank starts to wonder about his wife, who vanished there in 1987.",
    hides: "how Scott beats Cross",
  },
  "civil-war": {
    pitch: "No monsters. Just friends who are both right, and a fight you don’t want anybody to win.",
    start: "Another mission kills innocent people, and 117 countries want the Avengers under the control of the United Nations. Tony, full of guilt about Ultron, says yes. Steve says no.",
    middle: "A bomb kills the king of Wakanda, and Bucky is blamed. Steve protects him, and the team splits in two and fights at a German airport. Each side brings a new face: Ant-Man for Steve, and a teenager from Queens for Tony.",
    end: "It was all arranged by Zemo, whose family died in Sokovia. He shows Tony a tape of Bucky, under Hydra’s control, killing Tony’s parents in 1991. Steve had known. The fight that follows is the worst in the series, and Steve walks off and leaves his shield behind.",
    hides: "what is on the tape",
    first: ["winter-soldier", "age-of-ultron"],
  },
  "doctor-strange": {
    pitch: "Buildings fold, fights run backwards, and the hero wins by being annoying. Start here if you like magic.",
    start: "Stephen Strange is a brilliant surgeon, and unbearable. A car crash ruins his hands. When medicine can’t fix them he spends his last money on a rumour about a place called Kamar-Taj.",
    middle: "The Ancient One pushes his soul out of his body to make a point. He begs to learn. He is good at it, and too curious, and he starts reading books that he was told to leave alone.",
    end: "Kaecilius opens the way for Dormammu, a being from a place without time. The Ancient One dies. Strange brings time with him in a loop and lets Dormammu kill him again and again, until Dormammu begs him to stop. The price is that he leaves Earth alone. Mordo, disgusted by the broken rules, walks out.",
    hides: "how Strange wins the bargain",
  },
  "guardians-2": {
    pitch: "A family argument in space. It is the funny one that makes people cry.",
    start: "The Guardians are famous, and broke. Rocket steals from a very proud golden race, and they are being shot out of the sky when a stranger saves them. He is Quill’s father, and his name is Ego.",
    middle: "Ego is a living planet. He shows Peter powers he never knew he had, and they play catch with a ball of light. Meanwhile Yondu, the pirate who raised Peter, loses his crew to a mutiny.",
    end: "Ego has had thousands of children and killed the ones without his power. He needs Peter to spread himself over every world. He also gave Peter’s mother the tumour that killed her. The Guardians blow up his brain. Yondu gives Peter the only space suit and dies: “He may have been your father, boy, but he wasn’t your daddy.”",
    hides: "what Ego wants",
    first: ["guardians"],
  },
  homecoming: {
    pitch: "A school comedy with a superhero in it. The scariest scene is a lift to a dance.",
    start: "Peter Parker is fifteen and has fought beside the Avengers once. Now he waits for Tony Stark to call, and stops bicycle thieves in Queens. Then he finds men selling weapons made of alien scrap.",
    middle: "Their boss is Adrian Toomes, a builder with metal wings. Peter goes after him against Tony’s orders, and a ferry full of people is split in half. Tony takes the suit back.",
    end: "Peter arrives to collect his date, Liz, and her father opens the door. It’s Toomes. In his old homemade suit, Peter lifts a building off himself, crashes a plane and pulls Toomes out of the fire. He turns down a place in the Avengers. Aunt May walks in at the wrong moment.",
    hides: "who opens the door",
  },
  ragnarok: {
    pitch: "The loudest, brightest and funniest of the lot. It also happens to be about losing your home.",
    start: "Odin is dying, and his death frees Hela, the sister nobody told Thor about. She catches his hammer in one hand and crushes it. Thor is knocked out of the rainbow bridge and lands on a planet made of rubbish.",
    middle: "He is sold to a cheerful tyrant as a gladiator. The champion he has to fight is the Hulk, who has been there for two years and rather likes it. To get home, Thor needs him, a hard-drinking Valkyrie, and Loki.",
    end: "Hela takes Thor’s eye. A vision of Odin reminds him that the hammer was never where his power came from, and he brings down the storm. It isn’t enough, so he lets Surtur, the fire giant from the prophecy, destroy Asgard with Hela in it. Asgard is its people, and he has them on a ship.",
    hides: "what happens to Asgard",
    first: ["thor", "avengers"],
  },
  "black-panther": {
    pitch: "A royal drama in a country you will wish was real, with a villain who has a point.",
    start: "Wakanda looks poor from outside. Inside, it is the most advanced country on Earth, built on a metal called vibranium. T’Challa goes home to be crowned after his father’s death.",
    middle: "He chases an arms dealer to South Korea and loses him to a young American soldier, Erik Killmonger. Erik wears a ring he shouldn’t have. T’Challa asks the elders about it and learns what his father did.",
    end: "Erik is his cousin, left behind in Oakland as a boy after T’Challa’s father killed his. He wins the throne in combat, throws T’Challa off a waterfall and starts sending weapons to the world. T’Challa comes back and stops him, then shows him the sunset. After that, he opens Wakanda to everyone.",
    hides: "who Killmonger is",
  },
  "infinity-war": {
    pitch: "Ten years of heroes against one villain. Watch a few of the others first, then clear the evening.",
    start: "Thanos believes there are too many people in the universe. With six Infinity Stones he could remove half of them by snapping his fingers. He already has one, and he takes the second from Thor’s ship.",
    middle: "The heroes split up. Tony, Strange and Peter go to Thanos’s home world. Thor goes to have a new axe made. Steve and the others take Vision, who has a stone in his forehead, to Wakanda.",
    end: "Thanos throws his daughter Gamora off a cliff to earn the Soul Stone. Strange gives up the Time Stone to save Tony’s life. Wanda destroys Vision’s stone, and him, and Thanos winds back time and takes it. Thor’s axe is in his chest when he snaps. Half of everyone turns to dust, Peter in Tony’s arms.",
    hides: "whether they stop him",
    first: ["avengers", "civil-war", "guardians", "ragnarok"],
  },
  "ant-man-wasp": {
    pitch: "A light, quick chase with a building that shrinks to the size of a suitcase.",
    start: "Scott has been under house arrest for two years, with three days left. Then he dreams he is Janet van Dyne, Hank’s wife, who was lost in the quantum realm in 1987.",
    middle: "Hope and Hank think she is alive, and kidnap him to help. A crook wants their lab. So does Ava, called Ghost, who passes through walls and is dying of it.",
    end: "Hank goes into the quantum realm and brings Janet home. She gives Ava some of her energy to ease the pain. Scott gets home in time for his ankle tag to come off. On a last trip into the quantum realm he asks to be pulled back out, and nobody answers. Hank, Janet and Hope have turned to dust.",
    hides: "whether Janet is found",
    first: ["ant-man"],
  },
  "captain-marvel": {
    pitch: "A 1990s mystery about a woman who has forgotten who she is. With a cat.",
    start: "Vers is a soldier for the alien Kree. She has nightmares about a woman she can’t name. While fighting the shape-shifting Skrulls she crash-lands on Earth in 1995, through the roof of a video shop.",
    middle: "A young Nick Fury, who still has both eyes, helps her look for answers. She finds a photo of herself in a US Air Force uniform.",
    end: "She is Carol Danvers, a test pilot. Her powers came from an engine she blew up to keep it from the Kree, who then lied to her for six years. The Skrulls are refugees. She removes the chip that held her back, and wins easily. The cat scratches out Fury’s eye. He names a team after her call sign: Avenger.",
    hides: "who is lying to her",
  },
  endgame: {
    pitch: "The finale of twenty-two films. Don’t start here. Do get here.",
    start: "The survivors find Thanos, and it’s too late: he has destroyed the stones. Five years go by. Then Scott Lang comes out of the quantum realm, and says that it was only five hours for him.",
    middle: "So time travel might work. Tony, who now has a daughter, solves it over a sink of washing-up. The team goes back to their own past to borrow the stones, and each of them meets someone they had lost.",
    end: "Natasha gives her life for the Soul Stone. Bruce brings everybody back, but an earlier Thanos follows them home. Steve lifts Thor’s hammer. Portals open and everyone arrives. Tony takes the stones and snaps, and it kills him. Steve returns the stones, stays in the past with Peggy, and comes back old to give Sam the shield.",
    hides: "who doesn’t come home",
    first: ["infinity-war"],
  },
  "far-from-home": {
    pitch: "A teenage summer holiday that keeps going wrong, with a very good liar in it.",
    start: "Peter misses Tony and wants a rest. He has a plan for the school trip: buy MJ a necklace, tell her he likes her. Then a monster made of water attacks Venice.",
    middle: "A caped man, Quentin Beck, beats it. He says he comes from another Earth. Peter likes him so much that he hands over E.D.I.T.H., the glasses Tony left him, which control an army of drones.",
    end: "Beck is a fraud. He used to make holograms for Stark, and the monsters are projections. Peter shuts his eyes, trusts his senses and beats him in London. MJ had already guessed who he is. Then a news clip shows Beck’s last trick: he tells the world that Spider-Man is Peter Parker.",
    hides: "what Beck is hiding",
    first: ["homecoming", "endgame"],
  },
  "black-widow": {
    pitch: "A spy film about a fake family that turns out to be the only one she had.",
    start: "In 1995 two Russian agents pretend to be a family in Ohio, with two borrowed daughters, Natasha and Yelena. After the job, both girls are sent to the Red Room and trained to kill.",
    middle: "In 2016 Natasha is on the run after Civil War. A parcel leads her to Yelena in Budapest. The man who ran the Red Room is alive, and he now controls his agents with a chemical. They need their fake parents to find him.",
    end: "The Red Room is in the sky. Its best fighter, Taskmaster, is Dreykov’s daughter, the child Natasha thought she had killed. Natasha breaks her own nose to beat his control, Yelena frees the others, and the whole place falls out of the clouds. Later, Yelena stands at Natasha’s grave and is handed a target: Clint Barton.",
    hides: "who Taskmaster is",
    first: ["civil-war"],
  },
  "shang-chi": {
    pitch: "The best hand-to-hand fights in the series, one of them on a bus. A clean place to start.",
    start: "Shaun parks cars in San Francisco with his best friend Katy. Then men attack him on the bus for his mother’s pendant, and Katy finds out that he can fight like nobody she has ever seen.",
    middle: "He is Shang-Chi. His father Wenwu has ten rings, a private army and a thousand years behind him. Wenwu hears his dead wife calling from behind a gate in her hidden village, and he wants his children to help him open it.",
    end: "The voice is a trap set by a soul-eating monster. Father and son fight, and Shang-Chi wins without killing him. When the monster gets out, Wenwu saves his son, gives him the rings and dies. With a dragon’s help Shang-Chi ends it. Then Wong comes to a bar to collect him and Katy.",
    hides: "what is behind the gate",
  },
  eternals: {
    pitch: "Slow, beautiful and strange. Immortals argue about whether we are worth it.",
    start: "Ten immortals came to Earth seven thousand years ago to protect people from monsters. They finished, stayed, and drifted apart. Now the monsters are back, and their leader Ajak is dead.",
    middle: "Sersi, who loves people, is chosen to replace her. She learns the true job. A giant called a Celestial is growing inside the Earth, and when it is born, the planet will break.",
    end: "Ikaris, the strongest of them, knew, and had let Ajak die to protect the plan. At the last moment he can’t bring himself to kill Sersi. She turns the Celestial to stone as it rises from the sea. Ikaris flies into the sun. Then the biggest Celestial arrives to judge whether we deserved it.",
    hides: "who betrays them",
  },
  "no-way-home": {
    pitch: "Pure joy if you grew up with any Spider-Man, and heartbreaking if you didn’t.",
    start: "Everyone knows Peter Parker is Spider-Man, and it is ruining his friends’ lives. He asks Doctor Strange for a spell to make the world forget. He interrupts it, over and over.",
    middle: "The broken spell pulls in people from other universes who know his name: villains from older Spider-Man films. Strange wants to send them home, where they will die. Aunt May tells Peter to help them.",
    end: "The Green Goblin kills May. Two other Peter Parkers step through a portal, and three Spider-Men cure the villains together. But the sky is tearing open, and the only fix is for everyone to forget Peter. He agrees. He finds MJ in the café, sees that she is safe, and leaves without telling her.",
    hides: "who arrives to help",
    first: ["far-from-home"],
  },
  "multiverse-of-madness": {
    pitch: "The nearest thing here to a horror film, and it is having a wonderful time.",
    start: "America Chavez can open doors between universes, though only when she is frightened. Something keeps sending monsters after her. Strange rescues her and goes to a friend for help: Wanda Maximoff.",
    middle: "Wanda sent them. A cursed book has shown her other worlds where she still has her two boys, and she wants America’s power to reach them. She tears through a fortress of sorcerers to get it.",
    end: "On another Earth she kills its heroes in minutes. Strange steers his own dead body to reach her, but it is America who ends it, by showing Wanda her boys, who are terrified of her. Wanda brings the mountain down on herself and destroys every copy of the book. Strange wakes up with a third eye.",
    hides: "how Wanda is stopped",
    first: ["doctor-strange", "no-way-home"],
  },
  "love-and-thunder": {
    pitch: "Screaming goats, rock guitars, and a story about cancer that is kinder than you expect.",
    start: "Gorr’s daughter dies while their god laughs at them. He finds a sword that can kill gods, and starts using it. Thor hears about it, and hurries home to New Asgard.",
    middle: "Somebody is already defending the town with his old hammer. It’s Jane, his ex. The hammer makes her mighty, and she has stage four cancer. Gorr steals the town’s children, and the other gods are too comfortable to help.",
    end: "Each time Jane lifts the hammer it takes her strength to fight the illness. She does it once more, to save Thor. Gorr reaches Eternity, who grants one wish, and he asks for his daughter back. Jane dies in Thor’s arms, and Gorr dies too. Thor brings up the girl, whose name is Love.",
    hides: "what Gorr wishes for",
    first: ["thor", "ragnarok", "endgame"],
  },
  "wakanda-forever": {
    pitch: "A film about grief, made by people who were grieving. The undersea kingdom is astonishing.",
    start: "T’Challa dies of an illness that his sister Shuri could not cure in time. A year later the world wants Wakanda’s metal, and somebody else turns out to have it too.",
    middle: "Namor rules Talokan, a hidden city under the sea. He wants the student who built a vibranium detector, Riri Williams, dead, and offers Shuri a choice: join him against the surface, or be first to fall.",
    end: "Namor floods the capital, and Queen Ramonda drowns saving Riri. Shuri remakes the lost herb, becomes the Black Panther and goes for revenge. With Namor beaten on a beach, she offers him peace instead. In Haiti she meets T’Challa’s son, whose name is also T’Challa.",
    hides: "who becomes the Panther",
    first: ["black-panther"],
  },
  quantumania: {
    pitch: "A strange, crowded trip to a world smaller than atoms. Best if you like Scott.",
    start: "Scott has written a book about himself, and his daughter Cassie is now a teenager with a cause. She has built a signal into the quantum realm. It answers, and pulls in the whole family.",
    middle: "Janet knows this place, and who rules it. Kang is a conqueror from another time, exiled here, and she helped trap him. He takes Cassie, and tells Scott to steal back the engine he needs to leave.",
    end: "Hank’s ants have had a thousand years of progress, and come to help. Kang’s big-headed enforcer turns out to be Darren Cross, who changes sides. Hope comes back for Scott, and they throw Kang into his own engine. Scott walks home happy, then wonders whether he has made it all worse. A stadium of other Kangs says yes.",
    hides: "what happens to Kang",
    first: ["ant-man-wasp", "endgame"],
  },
  "guardians-3": {
    pitch: "Bring tissues. It is the end of the Guardians’ story, and it is about animals.",
    start: "Adam Warlock crashes into the Guardians’ home and leaves Rocket dying. They can’t treat him, because something inside him will kill him if they try. They have two days to find the code.",
    middle: "We see Rocket as a cub, in a cage with an otter, a walrus and a rabbit who dream about the sky. Their maker, the High Evolutionary, wants a perfect world, and he wants Rocket’s brain back.",
    end: "He had killed all of Rocket’s friends. The Guardians get the code, Rocket’s heart starts again, and they stay to free every child and animal on the ship. Rocket spares his maker. The whole team lives. Peter goes home to his grandfather, Rocket becomes captain, and everybody dances.",
    hides: "whether Rocket lives",
    first: ["guardians", "guardians-2"],
  },
  "the-marvels": {
    pitch: "The shortest and silliest. There is a planet where everyone sings, and a great many kittens.",
    start: "Carol Danvers, astronaut Monica Rambeau and teenage superfan Kamala Khan suddenly swap places every time they use their powers. It is hardest on Kamala’s living room.",
    middle: "The cause is Dar-Benn, leader of the Kree. Her world is dying because of something Carol did, and she is stealing air and water from planets that Carol loves.",
    end: "Dar-Benn goes for Earth’s sun, uses more power than she can hold, and tears a hole in reality. Monica closes it from the other side and is stuck there. Carol relights the Kree’s sun. Kamala starts recruiting a young team, and Monica wakes in a world with a familiar blue doctor in it.",
    hides: "who gets left behind",
    first: ["captain-marvel", "endgame"],
  },
  "deadpool-wolverine": {
    pitch: "Very rude, very violent, and oddly sweet about old superhero films. Adults only.",
    start: "Wade Wilson has given up being Deadpool and sells used cars. The TVA, who manage time, tell him that his universe is dying because its Wolverine is dead.",
    middle: "He steals a gadget and shops through other universes for a new Wolverine. He gets the worst one, a drunk who let his world down. Both of them are thrown into the Void, where unwanted heroes end up.",
    end: "They meet some of those heroes, forgotten faces from older films, who help them past Cassandra Nova, Charles Xavier’s twin. Back home, stopping her machine should kill whoever does it. They do it together, holding hands, and live. Logan stays. Wade’s world is saved.",
    hides: "how they save Wade’s world",
  },
  "brave-new-world": {
    pitch: "A political thriller with wings, for people who liked The Winter Soldier.",
    start: "Sam Wilson is Captain America now, with no super strength. The new president, Thaddeus Ross, wants him to rebuild the Avengers. At the White House a song plays, and Sam’s old friend Isaiah tries to shoot the president.",
    middle: "Isaiah remembers nothing. Sam and Joaquin, the new Falcon, follow the trail to a secret prison and a man with a huge mind and a grudge. Meanwhile America and Japan are close to war over a new metal, adamantium.",
    end: "Samuel Sterns, last seen in The Incredible Hulk, was locked away by Ross for years. His pills kept Ross alive and slowly filled him with gamma radiation. On live television Ross turns into a red Hulk and takes the White House apart. Sam talks him down under the cherry trees. Ross resigns and goes to prison.",
    hides: "what happens to the president",
    first: ["civil-war", "endgame", "incredible-hulk"],
  },
  thunderbolts: {
    pitch: "Sad, funny and about mental health. A team of leftovers saves New York with a hug.",
    start: "Yelena does dirty jobs for the head of the CIA, Valentina, and feels nothing. Her last job takes her to a vault, where three other agents have been sent as well. Each has orders to kill another.",
    middle: "The survivors work out that they are the evidence being burned. With them is Bob, a confused man in hospital clothes. They get out with help from Yelena’s loud father and from Bucky, now a congressman. Bob gets left behind.",
    end: "Valentina turns Bob into the Sentry, strong enough to beat them all. When she tries to switch him off, his depression takes over as the Void, and New York vanishes into shadow. Yelena walks in after him. They don’t beat it; they hold on to him until he comes back. Valentina calls them the New Avengers.",
    hides: "who Bob is",
    first: ["black-widow"],
  },
  "first-steps": {
    pitch: "A bright 1960s space adventure in a world of its own. Nothing to catch up on.",
    start: "On another Earth, in 1964, the Fantastic Four are the most loved family alive. Reed stretches, Sue vanishes, Johnny burns and Ben is made of rock. Reed and Sue have just found out that they’re having a baby.",
    middle: "A silver woman arrives on a board and says that Earth will be eaten by Galactus. They fly out to talk to him. He will spare the planet if they give him their child. They say no, and have to tell the world.",
    end: "They lure Galactus to New York to push him through a portal. Sue holds him with everything she has, and the Silver Surfer, whom Johnny has reached with her own language, finishes it. Sue dies, and baby Franklin brings her back. Four years later she finds him with a man in a green cloak, mask in hand.",
    hides: "what it costs Sue",
  },
  "brand-new-day": {
    pitch: "A lonely Spider-Man gets friends again. Tender, and a bit icky.",
    start: "Four years have passed since everybody forgot Peter Parker. He is a full-time Spider-Man and talks mostly to May’s grave. Then MJ and Ned move back to New York, and she has a boyfriend.",
    middle: "Peter’s body starts to change: sharper senses, webs from his own wrists, a temper he can’t hold. Someone who can jump from mind to mind is attacking government sites. He gets help from Bruce Banner, and from the Punisher, Frank Castle.",
    end: "The mind-jumper is a teenager, Jean Grey, looking for the sister that the department took and let die. Peter lets her into his head, and May’s memory calms them both. He takes a bullet meant for her, and she keeps him alive. MJ still doesn’t remember him. He starts over with Ned, using their old handshake.",
    hides: "who the mind-jumper is",
    first: ["no-way-home"],
  },
  doomsday: {
    pitch: "The big crossover: Avengers, X-Men and the Fantastic Four in one film. See some others first.",
    start: "Universes are crashing into each other and only three are left: the Avengers’, the X-Men’s and the Fantastic Four’s. Reed Richards has a plan to hold them apart, and needs help from an old friend, Victor von Doom.",
    middle: "Steve Rogers has been living quietly on Reed’s Earth with Peggy and their son. He brings the teams together, and they split up to place a cannon on each world. Thor, worried by a dream, goes to look for Loki.",
    end: "Loki is dead, and Doom killed him to start all this. Doom’s wife and son died because Steve and Peggy came to his world. Thor nearly beats him, sees Tony Stark’s face under the mask, stops, and is killed. Doom makes one new world out of the last two and rules it as a god. Then a small ship crashes, with another Tony inside.",
    hides: "how it ends, and who dies",
    first: ["endgame", "first-steps", "thunderbolts", "brave-new-world"],
  },
};

for (const f of films) if (!stories[f.slug]) throw new Error(`No story for ${f.slug}`);
for (const s of Object.values(stories)) s.first?.forEach(getFilm);

/** Hero stories: one life, told film by film. `show` names a series, for parts that didn't happen in a cinema. */
export type Life = { id: string; line: string; safe: string; chapters: { film?: string; show?: string; text: string }[] };

export const lives: Life[] = [
  { id: "iron-man", line: "The man who couldn’t stop fixing things.", safe: "Tony Stark sells weapons until he sees where they go. He spends the rest of his life trying to protect everybody, usually without asking them.", chapters: [
    { film: "iron-man", text: "Captured, he builds a suit to escape, then tells the world it was him." },
    { film: "iron-man-2", text: "Slowly being poisoned by his own reactor, he finds the cure in his father’s old work." },
    { film: "avengers", text: "He carries a missile into space for a city he expected never to see again." },
    { film: "iron-man-3", text: "He can’t sleep. He learns that he is Iron Man without the suit, and blows up the collection." },
    { film: "age-of-ultron", text: "He builds a guard for the whole planet. It tries to wipe it out." },
    { film: "civil-war", text: "Guilt makes him choose rules. Then he learns who killed his parents, and that Steve knew." },
    { film: "homecoming", text: "He becomes the strict father figure he never had, for a boy from Queens." },
    { film: "infinity-war", text: "He meets the enemy he has dreaded for six years, and loses Peter." },
    { film: "endgame", text: "He has a daughter and a quiet life. He gives it up, solves time travel and takes the stones himself. “I am Iron Man.”" },
  ] },
  { id: "captain-america", line: "A good man, a long way from home.", safe: "Steve Rogers was brave long before he was strong. He loses his own time, wakes in ours, and keeps doing what he thinks is right, even when it costs him friends.", chapters: [
    { film: "first-avenger", text: "Too small for the army, he becomes its symbol, saves his friend, and goes down with a plane in the ice." },
    { film: "avengers", text: "Seventy years late, he is asked to lead people who don’t like being led." },
    { film: "winter-soldier", text: "The agency he works for is rotten, and the killer it sends is Bucky." },
    { film: "civil-war", text: "He picks Bucky over the law, and over Tony. He leaves the shield behind." },
    { film: "infinity-war", text: "He comes back with a beard and no title, and holds Thanos’s hand open for one second." },
    { film: "endgame", text: "He lifts the hammer, gets his dance, and hands the shield to Sam as an old man." },
    { film: "doomsday", text: "The life he took with Peggy turns out to have hurt somebody. Doom takes his son for it, and makes him a gladiator." },
  ] },
  { id: "thor", line: "He lost everything except the point.", safe: "Thor begins as a spoiled prince with a big hammer. One by one he loses the hammer, his home and his family, and finds out what is left.", chapters: [
    { film: "thor", text: "Thrown out for his pride, he becomes worthy by offering his life for a small town." },
    { film: "avengers", text: "He tries to bring his brother home, and has to fight him first." },
    { film: "dark-world", text: "His mother is killed. He turns down the crown." },
    { film: "ragnarok", text: "No hammer, one eye, a sister he never knew about. He lets Asgard burn to save its people." },
    { film: "infinity-war", text: "He loses Loki and half of what is left, and hits Thanos in the chest when he needed to hit the head." },
    { film: "endgame", text: "Five years of guilt and beer. His mother tells him to be who he is, and the hammer still comes." },
    { film: "love-and-thunder", text: "He gets a last while with Jane, and then a daughter." },
    { film: "doomsday", text: "He almost beats Doom, sees a friend’s face, and stops. His soul goes to Valhalla." },
  ] },
  { id: "hulk", line: "Two people, one body, no privacy.", safe: "Bruce Banner spends years trying to get rid of the Hulk. It goes better once they start talking.", chapters: [
    { film: "incredible-hulk", text: "On the run and out of cures, he lets the Hulk out on purpose for the first time." },
    { film: "avengers", text: "“That’s my secret, Captain. I’m always angry.”" },
    { film: "age-of-ultron", text: "Wanda sets the Hulk loose on a city. He leaves Natasha, and Earth, so it can’t happen again." },
    { film: "ragnarok", text: "Two years as a champion gladiator. The Hulk can talk, and doesn’t want to go home." },
    { film: "infinity-war", text: "Thanos beats him so badly that the Hulk refuses to come out." },
    { film: "endgame", text: "They have settled it: Banner’s mind in the Hulk’s body. He brings everybody back, and it burns his arm." },
    { film: "brand-new-day", text: "He has a device to keep the Hulk quiet, and shows Peter how it works, until somebody takes it off him." },
  ] },
  { id: "black-widow", line: "She had red in her ledger. She wiped it out.", safe: "Natasha Romanoff was raised to be a weapon. She changes sides, finds a family, and puts them before herself.", chapters: [
    { film: "iron-man-2", text: "Tony’s new assistant is a spy, and takes out a corridor of guards to prove it." },
    { film: "avengers", text: "She brings Clint back from Loki’s control, and closes the hole in the sky." },
    { film: "winter-soldier", text: "She publishes every secret of S.H.I.E.L.D., including her own." },
    { film: "civil-war", text: "She signs, then lets Steve go anyway, and has to run." },
    { film: "black-widow", text: "She finds her sister, and ends the place that made them." },
    { film: "endgame", text: "She holds the team together for five years. On Vormir she makes sure that it is her and not Clint." },
  ] },
  { id: "doctor-strange", line: "The surgeon who learned to lose.", safe: "Stephen Strange can’t bear to fail. Magic teaches him that winning sometimes means being beaten over and over.", chapters: [
    { film: "doctor-strange", text: "He loses his hands, finds sorcery, and traps a god in a loop until it gives up." },
    { film: "infinity-war", text: "He looks at 14,000,605 futures. They win in one." },
    { film: "endgame", text: "He holds up a finger to Tony. This is the one." },
    { film: "no-way-home", text: "He breaks a spell for a boy he likes, and then has to help the world forget him." },
    { film: "multiverse-of-madness", text: "He learns to trust somebody else with the knife. The book he used leaves him a third eye." },
  ] },
  { id: "spider-man", line: "The youngest one pays the most.", safe: "Peter Parker wants to be an Avenger and pass Spanish. Each film takes something from him, and he keeps helping people anyway.", chapters: [
    { film: "civil-war", text: "Tony Stark finds him in Queens, and he steals Captain America’s shield." },
    { film: "homecoming", text: "He loses the suit, wins without it, and chooses to stay in the neighbourhood." },
    { film: "infinity-war", text: "He goes into space against orders. “I don’t want to go.”" },
    { film: "endgame", text: "He comes back in time to say goodbye to Tony." },
    { film: "far-from-home", text: "He trusts the wrong man, and the whole world learns his name." },
    { film: "no-way-home", text: "He loses May. To save everybody, he lets them all forget him." },
    { film: "brand-new-day", text: "Four years alone, and a body that keeps changing. He lets Ned back in." },
  ] },
  { id: "black-panther", line: "A name that gets handed on.", safe: "T’Challa, king of Wakanda, has to decide what his hidden country owes to everyone else. After him, his sister Shuri has to decide what it owes to her.", chapters: [
    { film: "civil-war", text: "His father is murdered. He hunts the wrong man, then catches the right one and refuses to kill him." },
    { film: "black-panther", text: "He loses the throne to a cousin his family wronged, wins it back, and opens the doors." },
    { film: "infinity-war", text: "Wakanda fights Thanos’s army on its own grass, and T’Challa turns to dust." },
    { film: "endgame", text: "He is the first one through the portals." },
    { film: "wakanda-forever", text: "T’Challa dies of an illness. Shuri takes the mantle in anger, and lets the anger go." },
  ] },
  { id: "scarlet-witch", line: "Grief with the power to change the world.", safe: "Wanda Maximoff loses her parents, her brother and the man she loves. She is also one of the most powerful people alive, and that is a bad mix.", chapters: [
    { film: "age-of-ultron", text: "She joins Ultron to hurt Tony Stark, sees his real plan, and changes sides. Her twin Pietro dies." },
    { film: "civil-war", text: "Her mistake in Lagos starts the whole argument." },
    { film: "infinity-war", text: "She destroys Vision to save everyone. Thanos rewinds it, and she watches him die twice." },
    { show: "WandaVision", film: "endgame", text: "In a series of her own, she turns a town into a sitcom so that she can have Vision back, and two sons. She has to let them go." },
    { film: "multiverse-of-madness", text: "A cursed book tells her she can have the boys back. She does terrible things, sees herself through their eyes, and pulls the mountain down." },
    { film: "doomsday", text: "Doom has her as a prisoner, and uses her magic." },
  ] },
  { id: "loki", line: "The villain who wanted a hug.", safe: "Loki grew up in his brother’s shadow and wanted a throne to make up for it. He betrays almost everyone, some of them twice, and people love him for it.", chapters: [
    { film: "thor", text: "He learns that he is adopted, and a Frost Giant, and tries to win his father’s love with a war." },
    { film: "avengers", text: "He tries to rule Earth, and meets the Hulk." },
    { film: "dark-world", text: "He grieves for his mother in a cell, fakes his death, and takes the throne at last." },
    { film: "ragnarok", text: "He puts on plays about himself. When it counts, he comes back for his brother." },
    { film: "infinity-war", text: "He tries to stab Thanos, and is killed in front of Thor." },
    { film: "endgame", text: "The heroes’ time travel lets an earlier Loki escape with the Tesseract." },
    { show: "Loki", film: "endgame", text: "In a series of his own, the TVA arrests that Loki. He makes real friends, and ends up alone on a throne after all, holding every timeline together." },
    { film: "doomsday", text: "Doom kills him there, and the timelines start to fall." },
  ] },
];
for (const l of lives) l.chapters.forEach((c) => c.film && getFilm(c.film));

/** The whole thing, for someone who has never seen any of it. */
export const primer: { title: string; text: string; spoils?: string }[] = [
  { title: "It’s one long story", text: "Since 2008 Marvel has made 39 films that share a world. A person from one can walk into another. You don’t need all of them, and you can stop when you like." },
  { title: "It starts with one man in a cave", text: "Tony Stark builds a suit to escape, becomes Iron Man, and says so out loud. After that, heroes start turning up everywhere: a soldier from the 1940s, a Norse god, a scientist with a temper." },
  { title: "They become the Avengers", text: "A government agent called Nick Fury puts them in a room. They argue. Then aliens attack New York, and they stop arguing." },
  { title: "Six stones run through everything", text: "The Infinity Stones are left over from the start of the universe: space, mind, reality, power, time and soul. For ten years, many of the films are secretly about one of them." },
  { title: "Thanos wants all six", text: "He thinks the universe is too full, and that with the stones he could remove half of everyone with a snap of his fingers." },
  { title: "He gets them", spoils: "infinity-war", text: "He snaps. Half of all life turns to dust, heroes included. Five years later the survivors use time travel to bring everybody back, and Tony Stark dies to finish Thanos." },
  { title: "Then it all gets wider", spoils: "endgame", text: "The next films are about what is left, and about the multiverse: other universes, with other versions of the same people. An office called the TVA tries to keep them tidy." },
  { title: "Now the worlds are colliding", spoils: "doomsday", text: "In Avengers: Doomsday only three universes are left, and Victor von Doom wants to make a new one with himself as its god. That story isn’t over." },
];

/** Three ways in, for three kinds of evening. */
export const doors: { name: string; line: string; films: string[] }[] = [
  { name: "Make me laugh", line: "Colour, music and very little homework.", films: ["guardians", "ragnarok", "ant-man"] },
  { name: "Give me a real thriller", line: "Spies, secrets and a man with a metal arm.", films: ["first-avenger", "winter-soldier", "civil-war"] },
  { name: "Just the big one", line: "The shortest road to the famous ending.", films: ["iron-man", "avengers", "infinity-war", "endgame"] },
];
doors.forEach((d) => d.films.forEach(getFilm));
