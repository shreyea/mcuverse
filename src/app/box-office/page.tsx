import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { BoxOffice } from "@/components/boxoffice/BoxOffice";

export const metadata: Metadata = { title: "The box office", description: "Say when you are free, and Auntie Meridiem fits all 39 MCU films around your week. Save the plan to your calendar." };

export default function BoxOfficePage() {
  return <><main id="main" data-world="box-office"><BoxOffice /></main><SiteFooter next={{ href: "/mixtape", label: "The mixtape", line: "Something to play in the interval" }} /></>;
}
