import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { StarMap } from "@/components/starmap/StarMap";

export const metadata: Metadata = { title: "The star map", description: "Every world and every pin on Earth from 39 MCU films, on one inked map. Choose a film and fly its route." };

export default function StarMapPage() {
  return <><main id="main" data-world="star-map"><StarMap /></main><SiteFooter next={{ href: "/vault", label: "The vault", line: "See what they brought back" }} /></>;
}
