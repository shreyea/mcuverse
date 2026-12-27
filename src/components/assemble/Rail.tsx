"use client";
import { useState } from "react";
import { connected, toggleMuted, useMuted, type Kind } from "@/lib/board";
import { Ticket } from "./Ticket";
import type { useBoard } from "./useBoard";
import s from "./assemble.module.css";

const filters: { id: Kind | "all"; label: string }[] = [{ id: "all", label: "Everything" }, { id: "talk", label: "Talk" }, { id: "theory", label: "Theories" }, { id: "vote", label: "Votes" }, { id: "rewatch", label: "Rewatches" }];

/** The steel rail over the pass, with every ticket hanging from it. */
export function Rail({ board, title, away }: { board: ReturnType<typeof useBoard>; title: string; away?: boolean }) {
  const [kind, setKind] = useState<Kind | "all">("all");
  const muted = useMuted();
  const all = (board.posts ?? []).filter((p) => !muted.includes(p.author.id));
  const shown = kind === "all" ? all : all.filter((p) => p.kind === kind);
  return (
    <section className={s.pass} aria-labelledby="rail">
      <div className={s.passHead}>
        <h2 id="rail">{title}</h2>
        {all.length > 0 && <fieldset className={s.filters}><legend className="vh">Show</legend>{filters.map((f) => <label key={f.id}><input type="radio" name="filter" checked={kind === f.id} onChange={() => setKind(f.id)} /><span>{f.label}</span></label>)}</fieldset>}
      </div>
      {board.posts === null ? <p className={s.quietRail}>Checking the rail.</p>
        : shown.length === 0 ? <p className={s.quietRail}>{all.length ? "None of those on the rail yet." : away ? "The rail is empty. Pick a film from the menu, or start at the big table." : "Nobody has ordered yet. Yours would be the first ticket."}</p>
        : <ul className={s.rail}>{shown.map((p) => <Ticket key={p.id} post={p} now={board.now} seated={!!board.who?.seat} live={connected} act={board.act} away={away} />)}</ul>}
      {board.more && <button type="button" className={s.moreTickets} onClick={board.older}>More tickets</button>}
      {muted.length > 0 && <p className={s.mutedNote}>You’ve hidden {muted.length} {muted.length === 1 ? "person" : "people"}. <button type="button" onClick={() => muted.forEach(toggleMuted)}>Show everyone again</button></p>}
    </section>
  );
}
