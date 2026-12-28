/** Just the head and shoulders, for identity cards and small spaces. */
export const portrait = (who: string) => `/ink/${who}-stand-calm-b.webp`;
export function Portrait({ who }: { who: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={portrait(who)} alt="" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />;
}
