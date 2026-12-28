import type { Metadata } from "next";
import { Shrunk, WaysBack } from "@/components/Shrunk";

export const metadata: Metadata = { title: "That page has shrunk" };

export default function NotFound() {
  return <Shrunk big="404" title="That page has shrunk"><p>It’s down there somewhere, about the size of an ant’s lunch. Mind your feet, and try one of these.</p><WaysBack /></Shrunk>;
}
