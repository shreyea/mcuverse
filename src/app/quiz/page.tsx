import type { Metadata } from "next";
import { Show } from "@/components/quiz/Show";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "The time loop", description: "You’re trapped in a time loop with something the size of a planet. Ten Marvel questions stand between it and the Earth." };
export default function QuizPage() {
  return <><main id="main" data-world="quiz"><Show /></main><SiteFooter next={{ href: "/facts", label: "Fact machine", line: "Study for next time" }} /></>;
}
