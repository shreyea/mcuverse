import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { Vault } from "@/components/vault/Vault";

export const metadata: Metadata = { title: "The vault", description: "Crack a safe door, then handle the relics of the MCU in 3D: who made them, who held them, and what they do when you touch them." };

export default function VaultPage() {
  return <><main id="main" data-world="vault"><Vault /></main><SiteFooter next={{ href: "/timeline", label: "The Sacred Timeline", line: "See them in use" }} /></>;
}
