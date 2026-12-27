/** One ring of the folding city. Drawn once as a wedge, then mirrored around the circle. */
type Kind = "city" | "windows" | "seal";

const block = (x: number, w: number, y0: number, y1: number, fill: string, lit: string, k: number) => (
  <g key={k}>
    <path d={`M${x} ${y0}h${w}v${y1 - y0}h${-w}z`} fill={fill} stroke="#031513" strokeWidth="3" />
    {Array.from({ length: Math.floor((y1 - y0 - 24) / 26) }, (_, r) =>
      Array.from({ length: Math.max(1, Math.floor(w / 16)) }, (_, c) => (r * 5 + c * 3 + k) % 4 !== 0 && (
        <path key={`${r}-${c}`} d={`M${x + 6 + c * 15} ${y0 + 16 + r * 26}h7v13h-7z`} fill={lit} />
      )),
    )}
  </g>
);

const wedges: Record<Kind, { n: number; art: React.ReactNode }> = {
  city: {
    n: 12,
    art: (
      <>
        <path d="M-2 0L150 -560H-2z" transform="scale(1 -1)" fill="#0c5a53" />
        {block(88, 60, 330, 560, "#0a3f3b", "#5fc0a8", 1)}
        {block(-2, 44, 250, 560, "#8a2a26", "#ffd9a0", 2)}
        <path d="M8 250l10-42 10 42z" fill="#8a2a26" stroke="#031513" strokeWidth="3" />
        {block(44, 42, 304, 560, "#d9c39a", "#3a2a1c", 3)}
        {block(20, 40, 400, 560, "#12716a", "#ffe9c9", 4)}
        {block(74, 46, 446, 560, "#e0772e", "#4b1610", 5)}
        <path d="M-2 520h152v18H-2z" fill="#031513" /><path d="M0 529h16M32 529h16M64 529h16M96 529h16M128 529h16" stroke="#ffd9a0" strokeWidth="3" />
      </>
    ),
  },
  windows: {
    n: 16,
    art: (
      <>
        <path d="M0 380H110V560H0z" fill="#5c1518" /><path d="M0 396h110M0 540h110" stroke="#ffb868" strokeWidth="5" />
        <path d="M10 530v-70c0-30 14-44 26-52 12 8 26 22 26 52v70z" fill="#ffcf8a" stroke="#2b0709" strokeWidth="5" />
        <path d="M36 410v120M12 470h48M12 500h48" stroke="#2b0709" strokeWidth="4" />
        <circle cx="84" cy="440" r="10" fill="#ff9a3c" /><path d="M84 460v70" stroke="#ff9a3c" strokeWidth="5" />
      </>
    ),
  },
  seal: {
    n: 8,
    art: (
      <g fill="none" stroke="#ffab52" strokeWidth="7">
        <path d="M0 548H230M0 500H210M0 548L214 336M0 336L200 520M0 230L98 236M0 336L140 336M0 130L54 130L0 230" />
        <circle cx="0" cy="430" r="34" fill="#052422" /><circle cx="0" cy="430" r="12" fill="#ffe0ae" />
        <path d="M60 300l30 40-30 40-30-40z" fill="#8a2a26" />
      </g>
    ),
  },
};

export function KaleidoRing({ kind, className }: { kind: Kind; className?: string }) {
  const { n, art } = wedges[kind];
  const half = Math.PI / n;
  const id = `wedge-${kind}`;
  return (
    <svg viewBox="-560 -560 1120 1120" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}><path d={`M0 0V560A560 560 0 00${(Math.sin(half) * 560).toFixed(2)} ${(Math.cos(half) * 560).toFixed(2)}z`} /></clipPath>
        <g id={id} clipPath={`url(#${id}-clip)`}>{art}</g>
      </defs>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`rotate(${(360 / n) * i})`}>
          <use href={`#${id}`} /><use href={`#${id}`} transform="scale(-1 1)" />
        </g>
      ))}
    </svg>
  );
}
