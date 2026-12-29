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
