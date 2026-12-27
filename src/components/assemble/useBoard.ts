"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BoardError, getBoard, pageSize, type Board, type Post, type Who } from "@/lib/board";

const every = 25_000;
const sorry = (e: unknown) => (e instanceof BoardError ? e.message : "The kitchen isn’t answering. Check your connection and try again.");

/** Tickets for one room, or the latest from all of them, kept fresh while the page is in view. */
export function useBoard(room?: string) {
  const [who, setWho] = useState<Who | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [now, setNow] = useState(0);
  const [more, setMore] = useState(false);
  const alive = useRef(true);
  const turn = useRef(0);

  const load = useCallback(async () => {
    const mine = ++turn.current;
    try {
      const b = await getBoard();
      const [w, fresh, n] = await Promise.all([b.who(), b.list(room), b.counts()]);
      if (!alive.current || mine !== turn.current) return;
      const oldest = fresh.length < pageSize ? 0 : fresh[fresh.length - 1].id;
      setWho(w);
      // Keep anything older that was already opened with "More tickets".
      setPosts((had) => [...fresh, ...(had ?? []).filter((p) => p.id < oldest)]);
      setMore((was) => was || fresh.length === pageSize);
      setCounts(n);
      setNow(Date.now());
    } catch (e) {
      if (!alive.current || mine !== turn.current) return;
      setNote(sorry(e));
      setPosts((had) => had ?? []);
      setWho((had) => had ?? { signedIn: false, seat: null });
    }
  }, [room]);

  useEffect(() => {
    alive.current = true;
    let off = () => {};
    getBoard().then((b) => { if (alive.current) off = b.onChange(load); }, () => {});
    const start = setTimeout(load);
    const look = () => { if (document.visibilityState === "visible") load(); };
    const timer = setInterval(look, every);
    document.addEventListener("visibilitychange", look);
    return () => { alive.current = false; clearTimeout(start); clearInterval(timer); document.removeEventListener("visibilitychange", look); off(); };
  }, [load]);

  /** Does something, says how it went, then refreshes. True if it worked. */
  const act = useCallback(async (job: (b: Board) => Promise<void>, done = "") => {
    setNote("");
    try {
      await job(await getBoard());
      setNote(done);
      await load();
      return true;
    } catch (e) {
      setNote(sorry(e));
      return false;
    }
  }, [load]);

  const older = useCallback(async () => {
    try {
      const last = posts?.[posts.length - 1];
      if (!last) return;
      const next = await (await getBoard()).list(room, last.id);
      setPosts((had) => [...(had ?? []), ...next.filter((p) => !had?.some((h) => h.id === p.id))]);
      setMore(next.length === pageSize);
    } catch (e) { setNote(sorry(e)); }
  }, [posts, room]);

  return { who, posts, counts, note, now, more, act, older };
}
export type Act = ReturnType<typeof useBoard>["act"];
