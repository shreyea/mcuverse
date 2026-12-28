import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { Marquee } from "@/components/boxoffice/Marquee";
import { TimelineExplorer } from "@/components/timeline/TimelineExplorer";

export const metadata: Metadata = {
  title: "The Sacred Timeline",
  description: "All 39 MCU films on one thread. Switch between release order and story order.",
};

export default function TimelinePage() {
  return (
    <>
      <main id="main" data-world="timeline"><TimelineExplorer /><Marquee /></main>
      <SiteFooter next={{ href: "/heroes/iron-man", label: "Iron Man", line: "Next world" }} />
    </>
  );
}
