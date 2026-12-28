"use client";
import { Shrunk, WaysBack } from "@/components/Shrunk";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <Shrunk big="Oops" title="Something just broke"><p>Not your fault. Try it once more, and if it breaks again, try another room.</p><button type="button" onClick={() => retry()}>Try again</button><WaysBack /></Shrunk>;
}
