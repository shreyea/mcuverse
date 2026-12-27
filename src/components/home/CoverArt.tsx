/** The cover: reality breaking into ten worlds around one punch thrown by five heroes. */
const CX = 800;
const CY = 560;
const angles = [-90, -57, -27, 2, 31, 62, 93, 125, 154, 183, 212, 241];
const mids = [390, 450, 410, 520, 430, 380, 420, 390, 510, 440, 470, 410];
const ids = ["thor", "iron-man", "hulk", "captain-america", "scarlet-witch", "black-panther", "loki", "spider-man", "doctor-strange", "black-widow"];

const at = (deg: number, r: number) => {
  const t = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(t)).toFixed(1)},${(CY + r * Math.sin(t)).toFixed(1)}`;
};

const shards = angles.flatMap((a, i) => {
  const n = (i + 1) % angles.length;
  const b = angles[n] + (n === 0 ? 360 : 0);
  const m = (a + b) / 2;
  return [
    { key: `o${i}`, points: [at(a, mids[i]), at(m, mids[i] * 0.88), at(b, mids[n]), at(b, 1500), at(a, 1500)].join(" "), fill: ids[i % ids.length] },
    { key: `i${i}`, points: [at(a, 150), at(b, 150), at(b, mids[n]), at(m, mids[i] * 0.88), at(a, mids[i])].join(" "), fill: ids[(i * 3 + 5) % ids.length] },
  ];
});

const burst = Array.from({ length: 36 }, (_, i) => at(i * 10 - 90, i % 2 ? 268 : 352 + ((i * 37) % 60))).join(" ");

export function CoverArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <g stroke="#0c0c0d" strokeWidth="13" strokeLinejoin="round">
        {shards.map((s) => <polygon key={s.key} points={s.points} fill={`url(#p-${s.fill})`} />)}
      </g>
      <g fill="none" stroke="#fff" strokeWidth="4">
        {angles.map((a, i) => <path key={a} d={`M${at(a, 200)} L${at(a, mids[i] + 90)}`} />)}
      </g>
      <polygon points={burst} fill="#0c0c0d" transform="translate(12 16)" />
      <polygon points={burst} fill="#fff" stroke="#0c0c0d" strokeWidth="11" strokeLinejoin="round" />
      <polygon points={burst} fill="#ffd51f" transform={`translate(${CX} ${CY}) scale(.84) translate(${-CX} ${-CY})`} />
      <polygon points={burst} fill="url(#p-dots)" opacity=".28" transform={`translate(${CX} ${CY}) scale(.84) translate(${-CX} ${-CY})`} />
      <g stroke="#0c0c0d" strokeWidth="11" strokeLinejoin="round">
        {/* wrist and heel of the hand */}
        <path fill="#d9232a" d="M690 770l236-14 44 150-318 14z" />
        <path fill="#fff" d="M676 820l268-16 14 44-294 18z" />
        <path fill="#193b74" d="M640 640l394-20c6 60-20 104-52 134-18 18-34 30-60 34l-214 12c-30 0-50-30-68-66z" />
        {/* index: armoured */}
        <path fill="#f0b53c" d="M604 478l22-62 84-12 12 70z" />
        <path fill="#b9191e" d="M598 488c0-14 8-22 22-24l84-8c14 0 22 8 22 22l-2 152c0 16-10 26-26 26h-68c-16 0-26-8-28-24z" />
        {/* middle: gamma green */}
        <path fill="#8fd257" d="M728 466l10-74 86-2 10 72z" />
        <path fill="#4e9a2f" d="M724 478c0-16 10-26 24-26h72c16 0 24 10 24 24v158c0 16-10 26-26 26h-68c-16 0-26-10-26-26z" />
        {/* ring: webbed */}
        <path fill="#f2514f" d="M848 466l2-68 80 8 14 66z" />
        <path fill="#d9232a" d="M846 480c0-16 10-24 24-24h62c16 0 24 8 26 24l2 148c0 16-8 26-24 26h-66c-14 0-24-10-24-24z" />
        {/* little: vibranium */}
        <path fill="#4a3d78" d="M962 488l-6-58 58 14 22 52z" />
        <path fill="#211a3a" d="M962 502c0-14 8-20 20-20h44c14 0 22 8 22 22l-4 106c0 14-10 24-24 24h-38c-12 0-20-8-20-20z" />
      </g>
      {/* finger detail */}
      <g fill="none" strokeLinecap="round">
        <path d="M612 520h100M612 594h100M640 520v74M688 520v74" stroke="#ffcf5e" strokeWidth="6" />
        <path d="M614 482h40M612 498v8" stroke="#ff8d7f" strokeWidth="7" />
        <path d="M744 530c22-10 58-10 82 2M752 590c20-8 46-8 64 0M770 480l-8 22M806 482l6 18" stroke="#1d4a10" strokeWidth="7" />
        <path d="M742 482h26" stroke="#c4f294" strokeWidth="7" />
        <path d="M900 460v190M850 512c34 16 68 16 106 0M850 566c34 18 70 18 108 0M852 616c34 16 68 16 106 0M864 462l-14 40M940 462l16 40M880 460l-10 190M926 460l12 190" stroke="#5e0a10" strokeWidth="4" />
        <path d="M978 520l26 20 28-20M978 556l26 20 28-20M978 592l26 18 26-18" stroke="#a877ff" strokeWidth="6" />
      </g>
      {/* thumb: the shield bearer */}
      <g stroke="#0c0c0d" strokeWidth="11" strokeLinejoin="round">
        <path fill="#2f64b8" d="M598 640c-14 44 4 88 46 106 34 14 74 6 108-14l116-46c30-12 44-34 36-60-8-24-34-32-62-24l-112 30c-24 6-40 0-58-14-26-20-62-10-74 22z" />
        <path fill="#1c4384" strokeWidth="0" d="M606 690c10 26 24 40 46 48 30 10 62 2 92-16l118-46c18-8 30-18 34-32-2 22-14 36-36 44l-114 46c-36 20-74 28-108 14-20-8-32-28-32-58z" />
        <path fill="#fff" strokeWidth="6" d="M664 652l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" />
      </g>
      <path d="M786 634l58-15c16-4 28 0 34 12M742 648c8 8 10 18 8 28" fill="none" stroke="#8fb8f2" strokeWidth="8" strokeLinecap="round" />
      {/* skyline, tiny under all of it */}
      <path fill="#0c0c0d" d="M0 1000V890h60v-50h50v70h40V800h20v-40h12v40h22v130h50v-76h70v50h30V830h64v90h50v-60h44v84h70v-40h60v56h90v-34h70v30h80v-44h60v24h50v-64h54v80h40v-120h26v-30h10v30h26v90h56v-60h60v80h30V810h50v70h60v-40h56v70h40v-96h52v60h64V1000z" />
      <g fill="#ffd51f">{Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${20 + ((i * 197) % 1560)} ${948 + ((i * 13) % 36)}h9v12h-9z`} />)}</g>
    </svg>
  );
}
