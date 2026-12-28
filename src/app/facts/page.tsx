import type { Metadata } from "next";
import { Machine } from "@/components/facts/Machine";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "The fact machine", description: "Turn the handle and a capsule drops out with a true, small, surprising thing about the Marvel films." };
export default function FactsPage() {
  return <><main id="main" data-world="facts"><Machine /></main><SiteFooter next={{ href: "/quiz", label: "The time loop", line: "Pockets full? Use them" }} /></>;
}
