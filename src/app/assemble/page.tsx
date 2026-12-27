import type { Metadata } from "next";
import { Hall } from "@/components/assemble/Hall";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Assemble", description: "Pull up a chair. Theories, table votes and rewatch nights for every MCU film, with the spoilers covered." };

export default function AssemblePage() {
  return <><Hall /><SiteFooter next={{ href: "/jarvis", label: "J.A.R.V.I.S.", line: "Settle an argument" }} /></>;
}
