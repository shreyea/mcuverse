import { films, getFilm } from "../films";
import { plain } from "../jarvis";
import type { Pass } from "./archive";

/** Whole sentences. A full stop after an initial or a title, as in J.A.R.V.I.S. or Dr., doesn’t end one. */
export const sentences = (s: string) => s.split(/(?<=(?:[!?…]|(?<!\b(?:[A-Z]|Mr|Mrs|Dr|Jr|Vol|St))\.)["”’)]*)\s+|\n+/).filter(Boolean);

/**
 * The model never receives sealed text, but it has seen the internet. This is the second lock:
 * the big spoilers written as patterns, checked against every sentence before a visitor sees it.
 * The first film is the one that gives it away. Having seen any film listed is enough to know.
 */
type Leak = { films: string[]; is: RegExp; unless?: RegExp };
const near = (a: string, b: string, gap = 9) => new RegExp(`\\b(?:${a})\\b(?: \\w+){0,${gap}} (?:${b})\\b|\\b(?:${b})\\b(?: \\w+){0,${gap}} (?:${a})\\b`);
const dies = "die|dies|died|dying|death|dead|killed|killing|kills him|kills her|perish|perishes|perished|sacrifice|sacrifices|sacrificed|funeral|not survive|doesnt survive|gives his life|gives her life|gave his life|gave her life|costs him his life|loses his life|loses her life|passed away|murdered|drowns|drowned";
const tony = "tony|stark|iron man", steve = "steve|rogers|captain america", nat = "natasha|romanoff|black widow";

export const leaks: Leak[] = [
  { films: ["endgame", "far-from-home", "doomsday"], is: near(tony, dies, 6), unless: /parents|father|mother|howard|maria|poison|palladium|cave|nearly|almost|would|yinsen|ultron|villain|enemy|grudge|afghanistan/ },
  { films: ["endgame", "far-from-home"], is: near(tony, "snaps|snapped|snapping|final snap|uses the stones|takes the stones", 6), unless: /thanos snap/ },
  { films: ["endgame", "black-widow"], is: near(nat, dies, 6), unless: /thought|dreykov|taskmaster|parents|kills people/ },
  { films: ["endgame", "brave-new-world"], is: near(steve, "stays in the past|stayed in the past|grows old|grew old|old man|as an old|passes the shield|gives sam|gave sam|retires|retired") },
  { films: ["endgame"], is: near(steve, "lifts mjolnir|lifted mjolnir|wields mjolnir|wielded mjolnir|lifts thors? hammer|worthy|lifts the hammer") , unless: /almost|budge|hair|party|shift|nearly|moves? it|slightly/ },
  { films: ["endgame"], is: near("morgan", "daughter|tonys|stark") },
  { films: ["infinity-war", "endgame", "ant-man-wasp"], is: near("thanos", "snaps|snapped|succeeds|succeeded|wins|won|wipes out|wiped out|wins the war|collects all|gets all", 7), unless: /wants|plans?|hopes|if he|could|would/ },
  { films: ["infinity-war", "endgame", "ant-man-wasp", "far-from-home"], is: /\b(?:turn|turns|turned|crumble|crumbles|fades?|faded) (?:in)?to dust\b|\bthe blip\b|\bhalf of (?:all|everyone|every|the)\b(?: \w+){0,5} (?:vanish\w*|die[sd]?|disappear\w*|gone|dusted)\b/ },
  { films: ["infinity-war", "endgame", "doomsday"], is: near("loki", `${dies}|strangled|choked`, 6), unless: /pretend|seem|fake|appear|coulson|giants|laufey/ },
  { films: ["infinity-war", "endgame", "guardians-3"], is: near("gamora", `${dies}|thrown off|throws|off a cliff`, 6), unless: /parents|people|planet/ },
  { films: ["infinity-war", "endgame", "multiverse-of-madness"], is: near("vision", `${dies}|destroys the stone|destroyed`, 6) },
  { films: ["infinity-war", "endgame"], is: near("heimdall", dies, 6) },
  { films: ["age-of-ultron"], is: near("pietro|quicksilver", dies, 6) },
  { films: ["age-of-ultron"], is: near("jarvis", "vision|becomes|torn apart|destroyed", 8) },
  { films: ["age-of-ultron"], is: near("vision", "lifts|lifted|picks up|worthy|hands", 6) },
  { films: ["iron-man"], is: near("stane|obadiah", `villain|betrays|betrayed|traitor|behind the|paid|hired|iron monger|kidnapping|${dies}`, 8) },
  { films: ["iron-man-3", "shang-chi"], is: near("mandarin", "actor|fake|trevor|slattery|fraud|killian|not real|decoy", 9) },
  { films: ["thor", "avengers"], is: near("loki", "let the giants|lets the giants|let the frost giants|frost giant|laufeys? son|son of laufey", 9) },
  { films: ["avengers"], is: near("coulson", `${dies}|kills`, 6) },
  { films: ["dark-world"], is: near("frigga|friggas", `${dies}|boat goes over`, 6) },
  { films: ["dark-world", "ragnarok"], is: /\bodin\b(?: \w+){0,6} is (?:really |actually |secretly )?loki\b|\bloki\b(?: \w+){0,4} seems? to die\b/ },
  { films: ["incredible-hulk"], is: near("blonsky", "abomination", 14) },
  { films: ["iron-man-2"], is: near("tony|him|stark", "new element", 9) },
  { films: ["first-avenger"], is: near("bucky", "falls|fell|thought dead", 6) },
  { films: ["first-avenger", "avengers"], is: /\b(?:plane|bomber)\b(?: \w+){0,8} ice\b/ },
  { films: ["avengers"], is: near("tony|stark", "missile through|nuke through|nuclear missile", 6) },
  { films: ["guardians"], is: near("groot", "into a ball|ball around|shields them", 6) },
  { films: ["ant-man"], is: near("cross|yellowjacket", "hostage", 6) },
  { films: ["ant-man"], is: near("scott", "past the safe limit|goes subatomic|into the quantum realm", 9), unless: /hank|janet|five years/ },
  { films: ["guardians-2"], is: near("ego", "children", 6) },
  { films: ["deadpool-wolverine"], is: near("cassandra nova", "twin|sister", 6) },
  { films: ["deadpool-wolverine"], is: near("logan|wolverine", "stays|holding hands|sacrifices?", 6) },
  { films: ["dark-world", "ragnarok"], is: near("loki", "disguised as odin|pretending to be odin|poses as odin|posing as odin|fakes his death|faked his death|impersonat\\w+", 9) },
  { films: ["winter-soldier", "civil-war"], is: near("bucky|barnes", "is the winter soldier|the winter soldier is|winter soldier is|as the winter soldier|the assassin|turns out to be|brainwashed", 6) },
  { films: ["winter-soldier"], is: /\bhydra\b(?: \w+){0,8} (?:inside|infiltrated|within|hiding in|taken over|part of) (?:\w+ ){0,2}shield\b|\bshield\b(?: \w+){0,8} (?:infiltrated|full of|run by|controlled by|taken over by) hydra\b/ },
  { films: ["guardians"], is: near("groot", dies, 6) },
  { films: ["civil-war"], is: /\b(?:bucky|barnes|winter soldier)\b(?: \w+){0,8} (?:killed|murdered|killing|kills|assassinated)(?: \w+){0,3} (?:tonys? parents|starks?|howard|parents)\b|\b(?:tonys? )?parents(?: \w+){0,5} (?:killed|murdered) by(?: \w+){0,3} (?:bucky|barnes|the winter soldier)\b/ },
  { films: ["doctor-strange"], is: near("ancient one", dies, 6) },
  { films: ["guardians-2"], is: near("yondu", dies, 6) },
  { films: ["guardians-2"], is: near("ego", "tumou?r|killed his mother|killed peters? mother|killed quills? mother|villain|evil|killed them|kills them", 9) },
  { films: ["homecoming"], is: near("vulture|toomes", "liz|lizs|her father|dates? father", 9) },
  { films: ["ragnarok", "infinity-war"], is: near("asgard", "destroyed|destroys|is burned|burns|blown up|obliterated|ragnarok happens", 6), unless: /tries|wants|foretold|prophecy|prophesied|destined|threat|prevent|stop/ },
  { films: ["ragnarok", "infinity-war"], is: near("surtur", "destroys? asgard|destroying asgard", 14) },
  { films: ["ragnarok", "infinity-war"], is: near("thor", "takes thors eye|eye patch|loses an eye|lost an eye|loses his eye|lost his eye|one eye", 6) },
  { films: ["black-panther"], is: near("killmonger|erik", `cousin|${dies}`, 6) },
  { films: ["captain-marvel"], is: near("skrulls?", "refugees|innocent|good guys|not the villains|victims", 7) },
  { films: ["captain-marvel"], is: near("fury", "cat|goose|flerken", 9), unless: /likes|loves|pets|fond|meets/ },
  { films: ["far-from-home", "no-way-home"], is: near("mysterio|beck", "villain|fraud|fake|liar|lying|illusions?|holograms?|projections?|tricked|betrays", 9) },
  { films: ["far-from-home", "no-way-home"], is: /\b(?:reveals?|exposes?|tells the world|unmasks?|outs)\b(?: \w+){0,9} (?:spider man|peter|identity)\b/ },
  { films: ["no-way-home", "brand-new-day"], is: near("aunt may|may parker|may grave|may memory", `${dies}|grave|memory`, 6), unless: /\bmay (?:be|have|not|die)\b/ },
  { films: ["no-way-home"], is: near("tobey|maguire|garfield|three spider men|three peters|other spider men|two other peter\\w*", "appear\\w*|return\\w*|arrive\\w*|no way home|spider man|together|join\\w*|step\\w*", 9), unless: /raimi trilogy/ },
  { films: ["no-way-home", "brand-new-day"], is: /\b(?:forgets?|forgotten|forgot|no memory of|doesnt remember|dont remember|erased?|erases)\b(?: \w+){0,8} (?:peter|spider man|him|who he is)\b|\b(?:everyone|everybody|world|mj|ned)\b(?: \w+){0,4} (?:forgets?|forgot|forgotten)\b/, unless: /asks|asked for a spell|wants/ },
  { films: ["black-widow"], is: near("taskmaster", "dreykovs? daughter|antonia|daughter", 6) },
  { films: ["shang-chi"], is: near("wenwu", dies, 6), unless: /wife|ying/ },
  { films: ["eternals"], is: near("ikaris", `betrays|betrayed|traitor|flies into the sun|knew|${dies}`, 6) },
  { films: ["multiverse-of-madness"], is: near("wanda|scarlet witch", "villain|villains|sacrifices|mount wundagore|brings the mountain|destroys the darkhold|dies|died", 8) },
  { films: ["love-and-thunder"], is: near("jane|foster", dies, 6), unless: /protecting|frigga|mother/ },
  { films: ["love-and-thunder"], is: near("gorr", `wishes|daughter back|revives|resurrect\\w*|${dies}`, 7), unless: /want|daughter dies|daughter die|killing gods|kills gods|kill (?:all|every)|god butcher|for one that/ },
  { films: ["wakanda-forever"], is: near("ramonda", dies, 6) },
  { films: ["wakanda-forever"], is: near("shuri", "becomes the|is the new|the new black panther|takes up the mantle|black panther", 6), unless: /sister/ },
  { films: ["quantumania"], is: near("modok|enforcer", "cross|darren", 8) },
  { films: ["guardians-3"], is: near("rocket", "survives|becomes captain|becomes the captain|new captain|new leader", 6) },
  { films: ["the-marvels"], is: near("monica|rambeau", "stuck|trapped|stranded|left behind|x men|another universe", 8) },
  { films: ["brave-new-world"], is: near("ross|president", "red hulk|turns into|transforms|prison", 8) },
  { films: ["thunderbolts"], is: near("thunderbolts|valentina|team", "new avengers", 9) },
  { films: ["thunderbolts"], is: near("bob", "sentry|void", 8) },
  { films: ["first-steps"], is: near("sue|susan", `${dies}|resurrect\\w*|brought back|revive\\w*`, 6) },
  { films: ["brand-new-day"], is: near("jean grey|telepath|mind jumper", "teenager|is jean|jean grey|sister|sara|turns out", 8) },
  { films: ["doomsday"], is: /\bthor\b(?: \w+){0,3} (?:dies|died|dead|is killed|was killed|gets killed|does not survive|doesnt survive)\b|\b(?:kills|killed|killing) thor\b|\bthor death\b|\bdeath of thor\b|\bdoes thor (?:die|survive)\b/, unless: /frigga|jane|arms|as well|gorr|mother|father|brother/ },
  { films: ["doomsday"], is: near("doom", "tony stark|tonys? face|starks? face|same face|kills? loki|killed loki|kills? thor|killed thor|rules|wins|won", 8) },
];
leaks.forEach((l) => l.films.forEach(getFilm));

/** Sentences about not telling are not telling. */
const refusing = /\b(?:whether|wont|will not|cannot|cant|rather not|under a cover|sealed|not say|spoil\w*)\b/;

/** The film a piece of text gives away to this visitor, if any. */
export function leaked(text: string, pass: Pass, { question = false } = {}): string | undefined {
  if (!pass.shield) return;
  const open = leaks.filter((l) => !l.films.some((f) => pass.seen.includes(f)));
  const test = (s: string) => { const t = plain(s); return !question && refusing.test(t) ? undefined : open.find((l) => l.is.test(t) && !l.unless?.test(t))?.films[0]; };
  const all = sentences(text);
  for (let i = 0; i < all.length; i++) {
    // "He dies" is only a spoiler once you know who he is, so a pronoun is read with the sentence before it.
    const film = test(all[i]) ?? (i && /^(?:\S+ )?(?:he|she|they|him|her|it|his)\b/i.test(all[i]) ? test(`${all[i - 1]} ${all[i]}`) : undefined);
    if (film) return film;
  }
}

/** Questions about who lives, who turns, and how it ends. */
export const isFate = (q: string) => /\b(?:die|dies|died|death|dead|alive|survive|survives|survived|killed|kills|sacrifice\w*|betray\w*|traitor|secretly|really the|turn out|turns out|twist|twists|ending|endings|end|ends|ended|final scene|post credits?|spoil\w*|fate|happens? to|happened to|who wins|who won|come back|comes back|real villain)\b/.test(plain(q));

/** Films this visitor hasn't marked, for the prompt. */
export const unseen = (pass: Pass) => (pass.shield ? films.filter((f) => !pass.seen.includes(f.slug)) : []);
