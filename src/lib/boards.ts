import { films } from "./films";
import { stories, type Story } from "./stories";

/**
 * Storyboards. The captions are the sentences of each story, in order; a board says who and what is drawn above them.
 *
 *   2 desert.dusk: -tony.kneel.shock(Is that my name on it?), missile !BOOM
 *
 * Two sentences go in this panel, in the desert, in evening light. Tony kneels, shocked, facing left, and says something.
 * `^` draws someone close up, `~` puts them behind and larger. The balloons are our own jokes, not lines from the films.
 */
const boards: Record<string, [string, string, string]> = {
  "iron-man": [
    `desert: tony.hero.smile(They’re my best sellers!), missile
     cave: ^tony.shock, ~soldier !BOOM`,
    `cave: soldier.point.angry(Build it.), tony.shrug
     cave: mk1.arms, yinsen.think.smile(It’s a bit big.) !CLANK
     tv: suit.raise(We’re closed.), camera, crowd`,
    `room.red: ^stane.smile
     lab: monger.arms, ~reactor
     city: ironman.fly, monger.fall !KRAKOOM
     tv: ^suit.smile, camera
     room.dark: fury.hero(Got a minute?), tony.shrug`],
  "incredible-hulk": [
    `gamma: bruce.shock, ~hulk.angry !RRAAA
     street.dusk: bruce.think.sad(Breathe. Just breathe.), sign`,
    `lab: bruce.shock(Oh no.), bottle !DRIP
     street: ross.point.angry, blonsky.run, hulk.punch !WHAM
     forest: bruce.run, betty.arms.smile`,
    `lab.green: blonsky.raise.angry, ~abom
     ruins: heli, bruce.fall.shock, abom.arms !AAAAH
     rays: hulk.punch.angry, betty.raise, abom.fall !KRUNCH
     bar: suit.smile(We’re putting a team together.), ross.think`],
  "iron-man-2": [
    `tv: ironman.arms, crowd !CLICK
     room.dark: ^tony.sad, reactor`,
    `street: vanko.arms.angry, zap, car.x !KRZZT
     room: tony.arms.smile(One more!), warmachine.run, pepper.shock`,
    `lab: tony.raise.smile(Thanks, Dad.), reactor
     night: vanko.arms, drone, drone.raise, ~warmachine
     night: nat.punch, ironman.punch, warmachine.punch, boom !BLAM
     desert: hammer, agent.think(Sir? We found it.)`],
  thor: [
    `hall: thor.arms.smile(Do I look like a king?), ~giant.angry
     storm: odin.point.angry, mortal.fall.shock, hammer !BE GONE`,
    `desert.dark: mortal.down, jane.kneel.shock(I hit a man with my van.)
     2 desert: mortal.kneel.angry(Why. Won’t. You.), hammer !NNNGH
     ice.cold: ^loki.shock`,
    `hall.green: hornloki.smile, giant
     street.red: destroyer, fire, ~car !FWOOSH
     storm: thor.raise.angry, bolt !KRAKOOM
     space: bridge, thor.kneel.sad
     space.dark: loki.fall.sad`],
  "first-avenger": [
    `street.old: smallsteve.raise(I can do this all day.), soldier.point
     lab.old: erskine.smile, smallsteve.think`,
    `lab.old: steve.hero, ~erskine.fall !BANG
     tv: cap.raise.smile(Buy a bond!), crowd, letter`,
    `ice: train, bucky.fall.shock, cap.point !NOOO
     space: redskull.arms.shock, cube !VWOOM
     sky.cold: jet, ^cap.sad(I’ll need a rain check on that dance.)
     city: steve.shock(What year is it?), car`],
  avengers: [
    `lab.cold: loki.arms.smile, cube, hole
     rays: ironman, cap, thor, hulk, nat
     lab.dark: ^clint, loki.smile`,
    `forest.dark: loki.raise.smile(You got me!), cap.point
     ship: suit.point.angry, steve.point.angry, fury.hero, bruce.sad
     ship.green: ^loki.smile`,
    `ship.red: coulson.down, loki.stand, fury.sad
     city.red: hole, saucer, crowd !RUUUN
     rays: hulk.punch.angry, loki.fall.shock !SMASH
     sky: hole, missile, ironman.fly
     bar: ironman.think, tray, thor.smile, cap.sad
     space.dark: ^thanos.smile`],
  "iron-man-3": [
    `lab.dark: tony.sad, suitbox, ironman
     tv.red: mandarin.point, boom, happy.fall
     street: tony.point.angry(Come and find me.), camera`,
    `sea: heli, boom, ironman.fall !KABOOM
     2 ice: harley.shock(Is that Iron Man?), tony.sad, suitbox`,
    `tv: mandarin.shrug.smile(Cheers! I do voices.), tony.shock
     lab.red: killian.arms.smile, fire
     night: ~killian, pepper.shock
     blood: pepper.punch.angry, killian.fall !FWAM
     sea.dusk: tony.raise.smile, reactor, boom`],
  "dark-world": [
    `cave.red: gauntlet.x, ~malekith
     street: jane.fall.shock, crack
     ship.red: malekith.raise.angry, warship !WAKE`,
    `hall: thor.point, jane.shock(So this is Asgard.)
     hall.red: frigga.raise.angry, malekith.arms, jane.shock
     vault.green: loki.smile(You must be desperate.), cell, thor.sad`,
    `desert.dark: thor.kneel.sad, loki.down
     white: malekith.fall.shock, thor.punch, warship !KRUNCH
     hall: odin.hero, thor.shrug
     hall.green: ^loki.smile, throne`],
  "winter-soldier": [
    `white: steve.run(On your left.), sam.run.shock, sign
     sky: warship, warship, ^steve.angry`,
    `night: winter.point, fury.fall.shock !BLAM
     room.dark: fury.point(Trust no one.), steve.think
     street: cap.run, nat.run, sam.run`,
    `vault.red: hydra.raise, agent.raise, hydra.raise
     blood: ^winter.sad
     grave: fury.shrug(I got better.), grave
     sky.red: warship, falcon.fly, cap.punch, boom !BOOM
     sea.dusk: winter.kneel.sad, steve.down`],
  guardians: [
    `forest.dark: littlepeter.raise.shock, saucer
     cave.cold: starlord.raise, orb, ~crowd`,
    `rays: gamora, drax, starlord, rocket, groot
     space: milano, ~boom !LET’S GO`,
    `space: orb, ~planet
     ruins: ronan.raise.angry, ~planet
     ship.dusk: ball, rocket.sad
     rays: quill.arms.smile(Dance-off!), ronan.shock
     room: pot, drax.shock`],
  "age-of-ultron": [
    `lab: tony.point.smile(What could go wrong?), bruce.shock
     lab.dusk: bruce.think, tony.cast, orb
     lab.red: ultron.arms, drone.fall !HELLO`,
    `ruins: ultron, wanda.cast, pietro.run
     city.red: hulk.arms.angry, wanda.cast, ironman.fly !RRAAA`,
    `lab: ultron.point.angry, cap.run, suitbox
     gold: vision.raise, hammer.x, thor.shock
     sky: city2, ultron.fly.angry
     ruins.dusk: pietro.fall, clint.kneel.shock
     sky.dusk: jet, ^hulk.sad`],
  "ant-man": [
    `street: scott.shrug(I have a degree!), cassie.arms.smile
     2 room: ants, ~door, antman.fall !SHLOOP`,
    `lab: hank.point(I left the door open for you.), scott.shock
     lab: cross.arms, vial, hank.angry
     room: hope.punch, scott.fall.shock !THWACK
     forest: antman.shrug(Do you take requests?), ants`,
    `room: cross.raise, cassie.shock, antman.run
     quantum: antman.fall
     quantum.dark: ^antman, ~cassie
     lab.dusk: hank.think.sad, ~wasp`],
  "civil-war": [
    `ruins: crowd, cap.sad, boom
     2 room: suit.point.angry(Sign it.), steve.shrug.angry(No.), letter`,
    `white.red: king.fall, boom, bucky.shock
     sky: cap.run, bucky.run, falcon.fly, ironman.punch, warmachine.punch !CHARGE
     rays: antman.arms, spidey.raise(Hey, everyone!)`,
    `ice.dark: ^zemo
     2 vault.red: tv, ^tony.sad
     ice: ironman.punch, cap.punch, shield !KLANG`],
  "doctor-strange": [
    `lab: doctor.hero.smile(You’re welcome.), crowd
     night.red: car, boom, doctor.fall !SKREEE
     temple: doctor.kneel.sad, sign`,
    `magic: ancient.punch, doctor.fall.shock, portal !WHOOSH
     temple: doctor.kneel.sad(Teach me!), door
     room.dark: strange.think, book, wong.angry(That one’s off limits.)`,
    `quantum: kaecilius.arms, monster
     night.cold: ancient.stand, strange.sad
     quantum.dark: strange.raise(I’ve come to bargain.), monster !AGAIN
     quantum: ^strange.smile
     temple.dusk: mordo.point.angry, strange.shrug`],
  "guardians-2": [
    `space: starlord.arms.smile, rocket.smile, gamora
     space.dusk: milano, boom, ayesha.point.angry !PEW PEW
     forest: ego.arms.smile(I’m your dad!), quill.shock`,
    `space: planet, ^ego.smile
     gold: quill.raise.smile, zap, ego.arms.smile
     ship.red: yondu.angry, crowd`,
    `void: ego, ~skull.x, orb
     quantum.red: ego.raise, planet
     blood: ^quill.angry
     cave.red: rocket.run, babygroot.run, boom !BOOM
     space.cold: yondu.hold.sad, quill.sad`],
  homecoming: [
    `rays: spidey.raise(Remember me?), cap.shock
     street: spidey.shrug(Is this anyone’s bike?), bike, phone
     night: spidey.kneel, toomes.point, orb`,
    `sky.dark: vulture.fly, webs
     sea: ferry, webs, spidey.arms
     roof: suit.point.angry(I’m going to need the suit back.), peter.sad`,
    `room: peter.shock, liz.smile, door
     room.red: ^toomes.smile
     ruins: homemade.arms, vulture.fall, fire !NNNGH
     city: peter.shrug.smile, suit.shock
     room: spidey.shock, may.arms.shock(What the—) !GASP`],
  ragnarok: [
    `farm: odin.sad, thor.sad, ~hela
     storm: ^hela.smile, hammer !CRACK
     space: bridge, gladiator.fall.shock !WHAAA`,
    `arena: master.arms.smile(Welcome!), gladiator.angry
     arena: hulk.arms.angry, gladiator.arms.smile(I know him!)
     ship: gladiator.point, valkyrie.hero, loki.shrug, hulk`,
    `hall.red: hela.punch.angry, gladiator.fall
     storm: ^stormthor.angry, bolt, odin !KRAKOOM
     space.red: surtur.raise, asgard, boom
     space: warship, stormthor, loki, valkyrie`],
  "black-panther": [
    `farm: sign, crowd
     wakanda: shuri.raise.smile(Welcome home.), saucer
     wakanda.dusk: tchalla.arms, crown, ramonda`,
    `night: panther.run, car, klaue.fall !SKREEE
     lab: ^killmonger, klaue
     magic: elder.sad, tchalla.shock`,
    `night.dark: smallt.sad, king
     sea: killmonger.punch.angry, tchalla.fall.shock !SPLASH
     wakanda.dusk: panther.punch, goldpanther.punch !SHNNK
     tv: tchalla.arms, crowd !AT LAST`],
  "infinity-war": [
    `space: ^thanos, planet
     void: thanos.raise, gauntlet
     ship.red: thanos.hold, thor.fall, orb`,
    `2 space.dusk: ironman, strange.cast, spidey.shrug(I’m on a school trip!), saucer
     space: thor.arms.angry, rocket.smile, axe
     wakanda: cap.run, panther.run, vision`,
    `cave.red: thanos.sad, gamora.fall.shock
     space.dusk: strange.hold.sad, orb, ironman.fall
     forest.red: witch.cast.sad, vision.raise, ~thanos
     forest.dark: ^thanos, axe !SNAP
     space.dusk: dust, spidey.fall, tony.hold.sad`],
  "ant-man-wasp": [
    `room: scott.shrug(Day 728. I’ve learned magic.), cassie.smile, door
     quantum: scott.shock, ~janet`,
    `lab: hope.point, hank.angry, scott.shock
     street: crossman.point, suitbox
     lab.cold: ghost.cast, wasp.punch !PHASE`,
    `quantum: hank.arms.smile, janet.smile
     lab: janet.cast, ghost.kneel
     room: scott.arms.smile, cassie.arms.smile
     quantum: antman.think(Guys? Pull me out.)
     roof.dusk: dust, phone`],
  "captain-marvel": [
    `space: vers.punch, kree.run
     magic: ^vers.shock, ~pilot
     street.dark: vers.fall.shock, skrull.run, tv !CRASH`,
    `room: youngfury.shrug(Aliens. Right.), carol.think
     sky: pilot.shock, letter, jet`,
    `sky.red: pilot.arms, engine, boom !BOOM
     ship.dusk: ^skrull.sad
     space: carol.fly.angry, warship, sun !FWOOM
     room: cat, youngfury.shock !HISS
     room.dusk: youngfury.think.smile, letter`],
  endgame: [
    `farm.dark: thanos.sad, stormthor.raise.angry, dust
     2 city.old: scott.arms.smile(What did I miss?), car, crowd`,
    `lab: smart.shrug, scott.shock
     room: tony.think.smile, morgan.arms.smile
     quantum: cap.run, ironman.run, antman.run, nebula.run`,
    `cave.cold: nat.fall, clint.raise.sad
     ruins: smart.raise, warship, ~thanos.angry
     storm: ^cap.angry, bolt !WORTHY
     ruins.dusk: portal, panther.run, strange, spidey, falcon.fly
     blood: ironman.raise, gauntlet, dust !SNAP
     forest.dusk: oldsteve.smile, shield, sam.shock`],
  "far-from-home": [
    `roof.dusk: peter.sad, ~ironman
     street: peter.think.smile, mj, ned.smile
     sea.cold: wave, spidey.fall.shock !SPLOOSH`,
    `sea: mysterio.cast, wave
     magic: beck.smile, peter.shock(There are other Earths?)
     night: peter.hold, glasses, beck.smile`,
    `tv.red: beck.arms.smile, camera, drone.raise
     void: ^spidey, drone, drone !TINGLE
     street.dusk: mj.smile(It was kind of obvious.), spidey.shock
     city.red: tv, spidey.shock`],
  "black-widow": [
    `farm: melina, alexei.arms.smile, littlenat, littleyel.smile
     vault.red: littlenat.sad, littleyel.sad, dreykov.point`,
    `ice: nat.run, letter
     room: yelena.punch, nat.punch !NICE TO SEE YOU
     lab.red: dreykov.smile, vial
     farm: alexei.arms.smile(Girls!), yelena.angry, nat.think`,
    `sky: city2, jet
     vault.red: ^task, nat.shock
     sky.red: nat.fall, yelena.cast, boom, city2 !CRASH
     grave: yelena.sad, grave, val.point`],
  "shang-chi": [
    `street: shaun.shrug.smile, katy.smile, car
     street.dusk: bus, shaun.punch, katy.shock(Who ARE you?) !WHAM`,
    `rays: shang.hero
     vault.cold: wenwu.arms, rings, crowd
     forest.cold: gate, wenwu.kneel.sad, ~mum`,
    `cave.dark: gate, ~monster
     forest: wenwu.cast.angry, shang.cast, rings !KLANG
     forest.red: monster, wenwu.arms.sad, shang.shock
     sky: dragon, shang.fly, monster
     bar: wong.point(You two. Come with me.), shang.shock, katy.smile`],
  eternals: [
    `desert: ikaris, sersi, ajak, thena, kingo
     city: kingo.shrug.smile, sersi.think, crowd
     forest.dark: monster, ajak.fall`,
    `night: sersi.arms.shock, orb
     cave.red: ^sersi.shock
     space.red: planet, crack, stonehead`,
    `forest.dark: ^ikaris.sad
     sea.dusk: ikaris.fly, sersi.shock
     sea: stonehead, sersi.cast !RUMBLE
     space: sun, ikaris.fly
     space.red: stonehead, planet`],
  "no-way-home": [
    `street: tv, spidey.shock, mj.shock, crowd
     magic: peter.point(Wait, except MJ!), strange.cast.angry
     magic: ^strange.angry(Stop. Talking.)`,
    `street.red: octo.arms, goblin.smile, crack
     vault: strange.point.angry, cell, peter.angry
     room: may.point, peter.think`,
    `ruins.dark: goblin.arms.smile, peter.hold.sad, may.down
     night: portal, webb.raise(Hey!), raimi.raise, spidey.shock
     night.red: crack, strange.arms, ^spidey
     street.dark: peter.sad
     bar: mj.smile, peter.sad, door`],
  "multiverse-of-madness": [
    `quantum: america.run.shock, portal
     street: monster, america.shock, bus
     farm: strange.point, wanda.think`,
    `farm.red: ^wanda.angry
     blood: witch.hold, book, boy, boy2
     temple.red: witch.cast.angry, wong.cast, hexes !FWOOM`,
    `vault.red: witch.punch.angry, reed.fall, carol.fall
     room.red: deadstrange.arms, america.point, witch.sad, boy.shock, boy2.shock
     ice.red: witch.arms.sad, book, boom
     street: ^strange.shock !UH-OH`],
  "love-and-thunder": [
    `desert: gorr.kneel.sad, god.arms.smile
     desert.dark: gorr.raise.angry, sword.x
     sky: stormthor.fly`,
    `sea.dusk: mighty.punch, monster, hammer.x
     sea: mighty.hero(Hello, you.), stormthor.shock
     lab.cold: jane.sad, hammer
     hall: god.smile, stormthor.point.angry, coins`,
    `2 storm: mighty.raise, bolt, gorr.angry !KRAKOOM
     space: ^gorr.sad, ~love
     space.dusk: stormthor.hold.sad, jane.down, gorr.kneel.sad
     farm: stormthor.smile, love.arms.smile`],
  "wakanda-forever": [
    `lab.dark: ^shuri.sad
     wakanda: ramonda.point.angry, crowd, orb`,
    `under: namor.arms, crowd
     sea.dark: namor.point, riri.shock, shuri.think`,
    `ruins.cold: wave, ramonda.hold.sad, riri.fall
     lab: rose, shuri.hold.angry
     sea: shuripanther.stand, namor.kneel
     farm.dusk: shuri.kneel.smile, smallt.raise.smile(Hi!)`],
  quantumania: [
    `street: scott.raise.smile(Signed copies!), book, teencass.angry
     lab: teencass.point, engine, hank.think
     quantum: antman.fall, wasp.fall, hank.fall.shock !SHLOOP`,
    `quantum.dark: ^janet.shock
     quantum: kang.arms, engine, ~janet
     quantum.red: kang.point.angry, teencass.shock, antman.shock`,
    `quantum: ants, hank.point.smile(Get him!)
     quantum: modok.shock, teencass.shrug
     quantum.red: wasp.punch, kang.fall, antman.punch, engine !KRAKOOM
     street: ^scott.think
     arena: kang.raise, kang.arms, kang.hero, kang.raise`],
  "guardians-3": [
    `city.red: warlock.fly.angry, rocket.fall !KRAKOOM
     lab.red: rocket.down, quill.shock, nebula.point
     space: milano, quill.angry, gamora`,
    `cave.cold: cub.smile(I want to see the sky.), otter.smile, cage
     lab.red: evo.point.angry, planet`,
    `lab.dark: ^cub.sad
     ship: rocket.arms, cage, otter.smile, crowd
     ruins: rocket.point, evo.fall
     space.dusk: quill, drax, mantis, nebula, groot
     arena: rocket.arms.smile, groot.arms.smile, drax.raise.smile, nebula.arms !MUSIC!`],
  "the-marvels": [
    `space: carol.fly, monica.shock, kamala.arms.smile(BEST. DAY. EVER.)
     room: kree.fall, carol.punch, kamala.shock !SWAP`,
    `ruins: darbenn.raise.angry
     sky.red: hole, darbenn.arms, planet`,
    `space.red: sun, darbenn.arms.angry, crack
     space: crack, monica.cast, carol.shock
     space: sun, carol.fly
     lab: monica.shock, blue.smile(Good morning.)`],
  "deadpool-wolverine": [
    `street: wade.arms.smile(What do I have to do to put you in this car?), car
     ship.dusk: paradox.point, deadpool.shock, tv`,
    `magic: portal, deadpool.point(You! No? You?)
     bar: ^logan.sad, deadpool.arms(Perfect.)
     desert: wolverine.fall, deadpool.fall, skull.x`,
    `desert.dusk: hero1.raise, hero2.punch, deadpool, nova.arms
     2 magic: deadpool.arms, wolverine.arms, engine, zap !BZZZT
     2 room: logan.think, wade.smile, tray`],
  "brave-new-world": [
    `sky: samcap.fly
     white: president.point, samcap.think
     white.red: isaiah.point.angry, president.shock, samcap.run !BLAM`,
    `vault: isaiah.sad, cell
     vault.dark: samcap.kneel, joaquin.kneel, ~sterns
     sea: warship, warship, jet`,
    `vault.green: sterns.smile, cell
     white.red: vial, president.sad
     white: redhulk.punch.angry, boom, samcap.fly !RRAAA
     white: ^redhulk.sad, samcap.raise
     vault: ross.sad, cell`],
  thunderbolts: [
    `sky.dark: ^yelena.sad(So… what’s next?)
     vault: yelena.punch, walker.punch, ghost.cast
     vault.red: ghost.point, yelena.point.angry, walker.point !WAIT`,
    `vault.red: fire, yelena.shock, walker.angry
     vault: bob.raise(Hi. I’m Bob.), yelena.think
     desert: alexei.arms.smile(I am here!), congress, car
     desert.dark: ^bob.sad`,
    `city: sentry.fly, yelena.fall, walker.fall !WHAM
     city.dark: void.arms, ~val.shock, crowd
     void: yelena.run
     void: yelena.hold.sad, bob.sad, alexei.sad, walker.sad
     tv: val.arms.smile, yelena.shock, congress, camera`],
  "first-steps": [
    `city.old: reed, sue.smile, torch, ben, crowd
     rays: ben.arms, torch.fly, reed.arms, zap
     room.old: reed.shock, sue.hold.smile`,
    `sky.old: surfer.fly, board, crowd
     space: ~galactus, reed, sue
     void: ^galactus
     tv.old: sue.hold.angry, baby, reed, camera`,
    `city.old: portal, galactus.arms, ben.punch
     city.cold: sue.cast.angry, zap, galactus.fall, surfer.fly !FWOOM
     city.dusk: baby, sue.down, reed.sad
     room.dark: franklin.smile, ~doom, sue.shock`],
  "brand-new-day": [
    `ice.dark: ^peter.sad
     grave: spidey.kneel, grave
     street: mj.smile, boyfriend.smile, ned, peter.shock`,
    `roof.dark: peter.shock, webs
     vault.dark: ^jean, agent.arms
     lab: bruce.think(Hm.), punisher, spidey.shrug`,
    `city.red: jean.raise.angry, ~agent, crowd
     magic: peter.sad, ~may.smile, jean.sad
     night.red: spidey.fall, jean.cast.shock !BLAM
     2 street: ned.raise.smile, peter.raise.smile, mj.think`],
  doomsday: [
    `space.red: planet, planet, crack
     lab: reed.point, victor.think`,
    `farm.old: steve.smile, peggy.smile, baby
     rays: cap, reed, cyclops, sue, cannon
     hall.dark: ^stormthor.sad, throne`,
    `hall.green: doom.stand, loki.down
     ruins.cold: ^victor.sad
     storm: stormthor.punch.shock, ^doom, bolt
     void: doom.arms, throne, planet
     desert.dusk: jet, tony.kneel.shock !CRASH`],
};

export type Item = { id: string; pose: string; mood: string; say?: string; flip: boolean; close: boolean; back: boolean };
export type Shot = { text: string; place: string; tone?: string; items: Item[]; sfx?: string };
export type Board = { start: Shot[]; middle: Shot[]; end: Shot[] };

const moods = ["calm", "angry", "shock", "sad", "smile"];
/** Sentences end at a full stop and a space before a capital; "S.H.I.E.L.D." and friends don't count. */
const sentences = (t: string) => t.split(/(?<=[.!?:]”|(?<!\b[A-Z])[.!?])\s+(?=[A-Z“])/);

function shots(slug: string, part: keyof Board, script: string, text: string): Shot[] {
  const lines = script.split("\n").map((l) => l.trim()).filter((l) => l.includes(":")), left = sentences(text);
  const counts = lines.map((l) => Number(/^(\d+) /.exec(l)?.[1] ?? 1)), sum = counts.reduce((a, b) => a + b, 0);
  // Any sentences the board didn't ask for join the quietest panels, so not a word of the story can go missing.
  for (let spare = left.length - sum, i = 0; spare > 0; spare--, i++) { let low = 0; counts.forEach((c, k) => { if (c < counts[low]) low = k; }); counts[low]++; }
  if (sum > left.length) throw new Error(`${slug} ${part}: ${sum} sentences drawn, ${left.length} written`);
  return lines.map((l, i) => read(l, left.splice(0, counts[i]).join(" ")));
}
function read(l: string, text: string): Shot {
    const [, place, tone, rest] = /^(?:\d+ )?([a-z]+)(?:\.([a-z]+))?: (.*)$/.exec(l)!, [cast, sfx] = rest.split(/ !(?=[A-Z])/);
    const items = [...cast.matchAll(/([~^-]*)([a-z0-9]+)((?:\.[a-z]+)*)(?:\(([^)]*)\))?/g)].map(([, how, id, more, say]) => {
      const words = more.split(".").filter(Boolean);
      return { id, say, pose: words.find((w) => !moods.includes(w) && w !== "x") ?? "stand", mood: words.find((w) => moods.includes(w)) ?? "calm", flip: how.includes("-"), close: how.includes("^"), back: how.includes("~") };
    });
    return { text, place, tone, items, sfx };
}

/** The cover of each issue: who is on it, and what they stand in front of. Nobody on a cover gives anything away. */
const covers: Record<string, string> = {
  "iron-man": "desert: ~mk1, ironman.hero", "incredible-hulk": "gamma: ~hulk.angry, bruce.shock", "iron-man-2": "night: warmachine.hero, ironman.punch, vanko.arms.angry", thor: "storm: loki, thor.raise.angry",
  "first-avenger": "ruins.old: ~redskull, cap.punch", avengers: "city: nat.hero, ironman.punch, cap.hero, hulk.arms.angry, thor.raise", "iron-man-3": "ruins: ~mandarin, tony.kneel.sad, ironman.hero", "dark-world": "space.red: loki.smile, thor.raise.angry, ~malekith",
  "winter-soldier": "white.dark: ~winter, cap.hero", guardians: "space: gamora, starlord.hero, rocket.arms.angry, drax, groot", "age-of-ultron": "blood: ~ultron, ironman.punch, cap.punch, thor.raise.angry", "ant-man": "rays: ants, antman.punch",
  "civil-war": "ruins: cap.punch, shield, ironman.punch", "doctor-strange": "magic: portal, strange.cast.angry", "guardians-2": "space: rocket.smile, starlord.hero, babygroot.arms.smile, gamora, yondu", homecoming: "city: spidey.arms, ~vulture",
  ragnarok: "arena: gladiator.angry, ~hela, hulk.arms.angry", "black-panther": "wakanda: ~killmonger, panther.cast", "infinity-war": "space.red: ironman.punch, ~thanos.angry, cap.punch, thor.raise.angry", "ant-man-wasp": "quantum: antman.hero, wasp.punch",
  "captain-marvel": "space: carol.raise.angry", endgame: "ruins.dusk: nat, thor.angry, cap.hero, ironman.hero, smart, scott", "far-from-home": "sea: ~mysterio, spidey.cast", "black-widow": "blood: nat.hero, yelena.hero", "shang-chi": "forest: ~wenwu, shang.cast.angry, dragon",
  eternals: "desert: thena, ikaris.hero, sersi.cast, ajak, kingo.smile", "no-way-home": "magic: spidey.arms, strange.cast.angry", "multiverse-of-madness": "quantum: ~witch, strange.cast.angry, america.shock", "love-and-thunder": "storm: mighty.raise, stormthor.raise.smile",
  "wakanda-forever": "sea.dusk: ~namor, shuri.angry, ramonda", quantumania: "quantum: antman.punch, ~kang, wasp.punch", "guardians-3": "space.dusk: quill, nebula, rocket.arms.angry, drax, groot", "the-marvels": "space: monica.cast, carol.hero, kamala.arms.smile",
  "deadpool-wolverine": "rays: deadpool.arms, wolverine.punch", "brave-new-world": "white: ~redhulk.angry, samcap.punch", thunderbolts: "city.dusk: walker.angry, yelena.hero, alexei.arms.smile, ghost, congress", "first-steps": "space: torch.raise, reed, sue.cast, ben.arms, ~galactus",
  "brand-new-day": "night: spidey.punch, ~punisher.angry", doomsday: "gamma.green: cap.punch, ~doom, stormthor.punch.angry",
};
export const coverFor = (slug: string): Shot => { const c = covers[slug]; if (!c) throw new Error(`No cover for ${slug}`); return read(c, ""); };

const drawn = new Map<string, Board>();
export function boardFor(slug: string): Board {
  const t: Story = stories[slug];
  if (!drawn.has(slug)) drawn.set(slug, { start: shots(slug, "start", boards[slug][0], t.start), middle: shots(slug, "middle", boards[slug][1], t.middle), end: shots(slug, "end", boards[slug][2], t.end) });
  return drawn.get(slug)!;
}
for (const f of films) if (!boards[f.slug]) throw new Error(`No storyboard for ${f.slug}`);
