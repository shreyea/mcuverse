import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Architects_Daughter, Barlow, Barlow_Condensed, Big_Shoulders, Bodoni_Moda, Bowlby_One, Bungee, Chango, Courier_Prime, Gochi_Hand, Grenze, Grenze_Gotisch, League_Gothic, Libre_Caslon_Text, Lilita_One, New_Rocker, Metamorphous, Permanent_Marker, Righteous, Saira_Semi_Condensed, Share_Tech_Mono, Spectral, Staatliches, Stardos_Stencil, Unbounded, Yellowtail, Zilla_Slab } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { Host } from "@/components/host/Host";
import { Float } from "@/components/jarvis/Float";
import { Teleport } from "@/components/jarvis/Teleport";
import { home, site } from "@/lib/site";
import "./globals.css";

const masthead = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--f-masthead" });
const ui = Barlow_Condensed({ weight: ["500", "600", "800"], subsets: ["latin"], variable: "--f-ui" });
const uiBody = Barlow({ weight: ["400", "600"], subsets: ["latin"], variable: "--f-ui-body" });
// World typefaces are only downloaded on the pages that use them.
const slab = Alfa_Slab_One({ weight: "400", subsets: ["latin"], variable: "--f-slab", preload: false });
const typewriter = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-typewriter", preload: false });
const crt = Share_Tech_Mono({ weight: "400", subsets: ["latin"], variable: "--f-crt", preload: false });
const industrial = Big_Shoulders({ weight: ["700", "900"], subsets: ["latin"], variable: "--f-industrial", preload: false, adjustFontFallback: false });
const drafting = Architects_Daughter({ weight: "400", subsets: ["latin"], variable: "--f-drafting", preload: false });
const mystic = Metamorphous({ weight: "400", subsets: ["latin"], variable: "--f-mystic", preload: false });
const book = Spectral({ weight: ["400", "600"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-book", preload: false });
const signage = Bungee({ weight: "400", subsets: ["latin"], variable: "--f-signage", preload: false });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], variable: "--f-marker", preload: false });
const poster = Staatliches({ weight: "400", subsets: ["latin"], variable: "--f-poster", preload: false });
const stencil = Stardos_Stencil({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-stencil", preload: false });
const press = Zilla_Slab({ weight: ["400", "600"], subsets: ["latin"], variable: "--f-press", preload: false });
const butler = Saira_Semi_Condensed({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--f-butler", preload: false });
const shop = Lilita_One({ weight: "400", subsets: ["latin"], variable: "--f-shop", preload: false });
const neon = Yellowtail({ weight: "400", subsets: ["latin"], variable: "--f-neon", preload: false });
const hand = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--f-hand", preload: false });
const stereo = Righteous({ weight: "400", subsets: ["latin"], variable: "--f-stereo", preload: false });
const ticket = Chango({ weight: "400", subsets: ["latin"], variable: "--f-ticket", preload: false });
const auction = Bodoni_Moda({ weight: ["500", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-auction", preload: false });
const saga = Grenze_Gotisch({ weight: ["600", "700"], subsets: ["latin"], variable: "--f-saga", preload: false, adjustFontFallback: false });
const skald = Grenze({ weight: "500", subsets: ["latin"], variable: "--f-skald", preload: false, adjustFontFallback: false });
const headline = League_Gothic({ subsets: ["latin"], variable: "--f-headline", preload: false, adjustFontFallback: false });
const column = Libre_Caslon_Text({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-column", preload: false });
const showtime = New_Rocker({ weight: "400", subsets: ["latin"], variable: "--f-showtime", preload: false });
const cosmic = Unbounded({ weight: "800", subsets: ["latin"], variable: "--f-cosmic", preload: false });

const line = "Every MCU film in order, and a different world for every hero. An unofficial fan project.";
export const metadata: Metadata = {
  metadataBase: new URL(home),
  title: { default: `${site.name}: an unofficial MCU fan archive`, template: `%s | ${site.name}` },
  description: line,
  applicationName: site.name,
  openGraph: { siteName: site.name, type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [masthead, ui, uiBody, slab, typewriter, crt, industrial, drafting, mystic, book, signage, marker, poster, stencil, press, butler, shop, neon, hand, stereo, ticket, auction, cosmic, saga, skald, headline, column, showtime].map((f) => f.variable).join(" ");
  return <html lang="en" className={fonts}><body><SiteNav /><Float />{children}<Host /><Teleport /></body></html>;
}
