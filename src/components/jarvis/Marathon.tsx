"use client";
import Link from "next/link";
import { calendar, length, schedule, type Plan } from "@/lib/marathon";
import s from "./jarvis.module.css";

/** A finished plan: the first few evenings, and a file for any calendar app. */
export function Marathon({ plan }: { plan: Plan }) {
  const days = schedule(plan), first = days.slice(0, 5), rest = days.length - first.length;
  const save = () => {
    const url = URL.createObjectURL(new Blob([calendar(days)], { type: "text/calendar" })), a = document.createElement("a");
    a.href = url; a.download = "marathon.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className={s.plan}>
      <ol>{first.map((d) => <li key={+d.date}><time dateTime={d.date.toLocaleDateString("en-CA")}>{d.date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</time><span>{d.films.map((f) => f.title).join(", then ")}</span><em>{length(d.minutes)}</em></li>)}</ol>
      {rest > 0 && <p>And {rest} more {rest === 1 ? "day" : "days"} after that.</p>}
      <button type="button" className={s.go} onClick={save}>Save to my calendar</button> <Link href="/box-office" className={s.more}>Change it at the box office</Link>
    </div>
  );
}
