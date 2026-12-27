import type { Metadata } from "next";
import { Console } from "@/components/jarvis/Console";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "J.A.R.V.I.S.", description: "Ask about any MCU film, suit or song. He answers from this site's own archive and covers the spoilers." };

export default function JarvisPage() {
  return (
    <>
      <Console />
      <SiteFooter next={{ href: "/heroes/iron-man", label: "Iron Man", line: "Meet the man who built him" }} />
    </>
  );
}
