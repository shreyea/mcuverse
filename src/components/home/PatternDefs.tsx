/** One printed texture per hero. The cover's shards and the roster covers share them. */
export function PatternDefs() {
  const p = { patternUnits: "userSpaceOnUse" } as const;
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <pattern id="p-iron-man" {...p} width="80" height="80"><path fill="#1457b8" d="M0 0h80v80H0z" /><path d="M0 0h80M0 0v80" stroke="#bfe0ff" strokeWidth="2.500" /><path d="M20 0v80M40 0v80M60 0v80M0 20h80M0 40h80M0 60h80" stroke="#8cc1ff" strokeOpacity=".45" /></pattern>
        <pattern id="p-doctor-strange" {...p} width="120" height="120"><path fill="#0b4f49" d="M0 0h120v120H0z" /><g fill="none" stroke="#ff9a3c" strokeWidth="2.500"><circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="38" /><path d="M21 21h78v78H21zM60 5l55 55-55 55L5 60z" /><circle cx="60" cy="60" r="12" /></g></pattern>
        <pattern id="p-captain-america" {...p} width="90" height="60" patternTransform="rotate(-18)"><path fill="#f6ecd4" d="M0 0h90v60H0z" /><path fill="#d0352c" d="M0 0h90v30H0z" /></pattern>
        <pattern id="p-thor" {...p} width="150" height="190"><path fill="#21427c" d="M0 0h150v190H0z" /><path fill="#ffe27a" d="M70 0L38 78h30L44 190l72-126H82L108 0z" /><path fill="#dcecff" d="M8 30l14-22 14 22-14 22zM118 130l14-22 14 22-14 22z" /></pattern>
        <pattern id="p-hulk" {...p} width="140" height="120"><path fill="#3f8f28" d="M0 0h140v120H0z" /><path d="M0 40l40 14 24-30 34 22 42-6M40 54l14 34 34 2-34 30M98 46L88 90l52 14M64 24L54 0M0 104l54-16" fill="none" stroke="#12300a" strokeWidth="7" strokeLinejoin="bevel" /><path d="M4 47l34 13M101 53L93 87M68 30l28 18" stroke="#b2ea7a" strokeWidth="3" /></pattern>
        <pattern id="p-black-widow" {...p} width="170" height="72"><path fill="#ece9e2" d="M0 0h170v72H0z" /><path fill="#17171a" d="M10 10h96v14H10zM116 10h38v14h-38zM10 34h34v14H10zM10 58h118v8H10z" /><path fill="#d8242a" d="M54 34h70v14H54z" /></pattern>
        <pattern id="p-spider-man" {...p} width="22" height="22" patternTransform="rotate(30)"><path fill="#e5272d" d="M0 0h22v22H0z" /><circle cx="11" cy="11" r="6.500" fill="#8d0d17" /></pattern>
        <pattern id="p-black-panther" {...p} width="72" height="72"><path fill="#17122a" d="M0 0h72v72H0z" /><path d="M36 2l34 34-34 34L2 36zM36 18l18 18-18 18-18-18z" fill="none" stroke="#a877ff" strokeWidth="4" /><path fill="#e5dcff" d="M36 30l6 6-6 6-6-6zM0-6l6 6-6 6zM72-6l-6 6 6 6zM0 66l6 6-6 6zM72 66l-6 6 6 6z" /></pattern>
        <pattern id="p-scarlet-witch" {...p} width="180" height="46"><path fill="#b0122c" d="M0 0h180v46H0z" /><path fill="#ff5b74" d="M0 6h70v6H0zM96 6h84v3H96zM30 30h120v5H30z" /><path fill="#4b0514" d="M0 18h180v4H0zM120 38h60v5h-60z" /><path fill="#ffd3da" d="M74 6h14v6H74zM0 30h18v5H0z" /></pattern>
        <pattern id="p-loki" {...p} width="100" height="100"><path fill="#e88a22" d="M0 0h100v100H0z" /><path d="M0 50h34c16 0 14-34 34-34h32M34 50c16 0 14 34 34 34h32M34 50h66" fill="none" stroke="#5c2a0a" strokeWidth="6" /><circle cx="34" cy="50" r="8" fill="#1f5c35" /></pattern>
        <pattern id="p-dots" {...p} width="14" height="14" patternTransform="rotate(28)"><circle cx="7" cy="7" r="2.600" fill="#0c0c0d" /></pattern>
      </defs>
    </svg>
  );
}
