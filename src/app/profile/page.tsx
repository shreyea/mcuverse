import type { Metadata } from "next";
import { ProfileDesk } from "@/components/profile/ProfileDesk";
import { SiteFooter } from "@/components/SiteFooter";
import { Peek } from "@/components/stubs/Peek";

export const metadata: Metadata = { title: "Your TVA card", description: "Make your own variant identification card and set your spoiler shield." };

export default function ProfilePage() {
  return (
    <>
      <main id="main" data-world="profile"><ProfileDesk /><Peek /></main>
      <SiteFooter next={{ href: "/timeline", label: "The Timeline", line: "Papers in order? Proceed to" }} />
    </>
  );
}
