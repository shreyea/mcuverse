import type { Metadata } from "next";
import { Lobby } from "@/components/assemble/Lobby";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Assemble", description: "Live chat rooms for every MCU film. Join the big table, meet one other fan, or open a private room for your friends." };

export default function AssemblePage() {
  return <><Lobby /><SiteFooter next={{ href: "/jarvis", label: "J.A.R.V.I.S.", line: "Settle an argument" }} /></>;
}
