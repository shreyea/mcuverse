import type { Wire } from "./types";
export * from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let wire: Promise<Wire> | null = null;
/** Supabase when it's connected, otherwise this site's own server. Either is only fetched when somebody sits down. */
export const getWire = () => (wire ??= url && key
  ? Promise.all([import("@supabase/supabase-js"), import("./supabase")]).then(([s, w]) => w.throughSupabase(s.createClient(url, key, { auth: { persistSession: false } })))
  : import("./own").then((m) => m.own));
