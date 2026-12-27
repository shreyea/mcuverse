import s from "./assemble.module.css";

/** The back wall: a hole where the window was, a cracked wall, and lamps still swinging. */
export function ShopFront() {
  return (
    <div className={s.wall} aria-hidden="true">
      <svg className={s.window} viewBox="0 0 560 330" preserveAspectRatio="xMaxYMid slice">
        <defs>
          <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24324f" /><stop offset=".5" stopColor="#b1543f" /><stop offset=".85" stopColor="#f5b15a" /></linearGradient>
          <clipPath id="a-hole"><path d="M26 26H534V304H26z" /></clipPath>
        </defs>
        <path d="M6 6H554V324H6z" fill="#8f979b" /><path d="M6 6H554V324H6z" fill="none" stroke="#4d5559" strokeWidth="6" />
        <g clipPath="url(#a-hole)">
          <path d="M26 26H534V304H26z" fill="url(#a-sky)" />
          <path d="M26 190h40v-46h36v28h30V96h16V76h8v20h18v104h28v-50h44v70h26V120l26-14v114h34V60h10V40h6v20h12v150h30v-64h52v44h24v-70h40v90h50v104H26z" fill="#20283d" />
          <path d="M330 60l-9-20 20 6 5-24 11 24 20-9-9 24z" fill="#f5b15a" opacity=".5" />
          <g fill="#ffd98a">{[[74, 160], [112, 182], [140, 118], [152, 146], [210, 168], [228, 190], [290, 140], [300, 176], [342, 92], [352, 120], [342, 160], [400, 164], [424, 186], [480, 144], [496, 170]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}h7v10h-7z`} />)}</g>
          <path d="M170 90C150 50 200 40 176 0h54c-20 34 24 50 0 92zM470 120c-20-34 22-50 4-96h50c-16 40 20 60 0 98z" fill="#3a3040" opacity=".7" />
          <path d="M26 304V214l52 32 30-20 34 44 58-18 48 30 70-22 46 26 60-40 50 30 60-24v52z" fill="#161b29" />
          {/* what is left of the glass */}
          <path d="M26 26h210l-60 24-34 60-44-30-40 76zM534 26H360l40 40 48-10 16 60 34-14 36 70zM26 304v-56l44 22 26 34zM534 304v-90l-30 46-54 10-24 34z" fill="#d9f1f2" opacity=".42" stroke="#fff" strokeWidth="2" />
        </g>
        <path d="M280 6v20M280 304v20" stroke="#4d5559" strokeWidth="6" />
      </svg>
      <svg className={s.cracks} viewBox="0 0 300 300" fill="none" stroke="#7d837f" strokeWidth="3"><path d="M300 40l-60 26-28 48-54 10-30 52-62 14M212 114l10 46-26 34 8 44M158 124l-40-24-44 10M128 176l-6 54-34 22" /></svg>
      {[46, 68, 90].map((x, i) => <svg key={x} className={s.lamp} style={{ left: `${x}%`, animationDelay: `${i * -1.3}s` }} viewBox="0 0 200 250"><path d="M100 0v150" stroke="#1d1a17" strokeWidth="5" /><path d="M20 250L70 190h60l50 60z" fill="#ffe7a3" opacity=".28" /><path d="M44 200c4-34 26-52 56-52s52 18 56 52z" fill="#d4281c" stroke="#1d1a17" strokeWidth="5" /><path d="M44 200h112" stroke="#fff4cf" strokeWidth="7" /></svg>)}
    </div>
  );
}

/** Wraps, chips and drinks. The place you choose has already been started on. */
export function Supper({ kind, eaten }: { kind: number; eaten: boolean }) {
  return (
    <svg viewBox="0 0 120 74" aria-hidden="true">
      <ellipse cx="60" cy="60" rx="54" ry="11" fill="#1d1a17" opacity=".25" /><ellipse cx="60" cy="56" rx="54" ry="12" fill="#fff" stroke="#1d1a17" strokeWidth="3" /><ellipse cx="60" cy="54" rx="38" ry="7" fill="#e4e0d3" />
      <g transform={kind % 2 ? "translate(120 0) scale(-1 1)" : undefined}>
        {eaten
          ? <path d="M30 52c0-13 8-19 20-19 3 6 9 3 11 9 4 3 1 8 6 11-8 5-28 6-37-1z" fill="#e9c078" stroke="#1d1a17" strokeWidth="3" />
          : <><path d="M22 52c-2-14 8-22 22-22h34c12 0 18 8 16 20-14 9-58 10-72 2z" fill="#e9c078" stroke="#1d1a17" strokeWidth="3" /><path d="M66 30l-8 28c-14 0-28-1-36-6-2-14 8-22 22-22z" fill="#f7f3e6" stroke="#1d1a17" strokeWidth="3" /><path d="M36 33l-4 22M50 31l-6 26" stroke="#d4281c" strokeWidth="4" /></>}
        <path d={eaten ? "M52 34q5 4 9 8 4 3 6 11" : "M92 36q5 8 1 15"} fill="none" stroke="#4f8a35" strokeWidth="6" strokeLinecap="round" />
        {kind % 3 === 0 && <g stroke="#1d1a17" strokeWidth="2.500"><path d="M80 52l6-22 6 2-5 21zM88 53l9-18 6 3-8 16z" fill="#f2b01e" /></g>}
        {kind % 3 === 1 && <g stroke="#1d1a17" strokeWidth="3"><path d="M96 14l4 40h16l4-40z" transform="translate(-6 0)" fill="#0d7a76" /><path d="M104 14l6-14" /></g>}
        {kind % 3 === 2 && <circle cx="98" cy="48" r="8" fill="#d4281c" stroke="#1d1a17" strokeWidth="3" />}
      </g>
    </svg>
  );
}
