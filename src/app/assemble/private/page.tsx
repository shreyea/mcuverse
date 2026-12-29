import type { Metadata } from "next";
import { PrivateRoom } from "@/components/assemble/PrivateRoom";
import s from "@/components/assemble/assemble.module.css";

export const metadata: Metadata = { title: "Private room", robots: { index: false } };

export default function PrivatePage() {
  return <main id="main" data-world="assemble" className={s.floor}><PrivateRoom /></main>;
}
