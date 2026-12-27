import type { Metadata } from "next";
import { Mixtape } from "@/components/mixtape/Mixtape";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "The mixtape", description: "The songs of all 39 MCU films, on a cassette you can wind by hand. Then make a tape of your own and send it to a friend." };

export default function MixtapePage() {
  return (
    <>
      <main id="main" data-world="mixtape"><Mixtape /></main>
      <SiteFooter next={{ href: "/assemble", label: "Assemble", line: "Defend your favourite soundtrack" }} />
    </>
  );
}
