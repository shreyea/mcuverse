import Link from "next/link";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Reactor, Stops } from "@/components/jarvis/Float";
import s from "@/components/jarvis/float.module.css";

/** J.A.R.V.I.S. greets everyone first: say where, and he sends you there. */
export function Butler() {
  return (
    <section className={s.welcome} aria-labelledby="butler">
      <SceneCanvas scene="core" className={s.big} label="J.A.R.V.I.S. as a blue arc reactor inside turning rings of light" fallback={<Reactor />} />
      <div>
        <h2 id="butler">Where shall I send you?</h2>
        <p>I’m J.A.R.V.I.S. Pick a hero or a room and I’ll teleport you there. I float along on every page, so just call.</p>
        <Stops />
        <Link href="/jarvis" className={s.full}>Or sit down and ask me something</Link>
      </div>
    </section>
  );
}
