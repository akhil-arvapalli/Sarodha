/**
 * Small drawing primitives for the story world. Flat cut-paper shapes, no
 * outlines. Everything is plain SVG so the scenes stay server-renderable.
 */

export const C = {
  ink: "#2e0a18",
  plum: "#43122a",
  leafDark: "#134a3b",
  leaf: "#1c6a55",
  leafMid: "#2f8a68",
  leafBright: "#55b384",
  leafLight: "#a5d9a6",
  marigold: "#f6b233",
  marigoldDeep: "#dd8f12",
  rose: "#e2437a",
  roseDeep: "#b0174e",
  blush: "#f7a8bd",
  lotus: "#e2548d",
  lotusPale: "#fbc4d8",
  tabebuia: "#f48fb5",
  jasmine: "#fff8ec",
  lilac: "#c9a8ee",
  lilacDeep: "#7e57c2",
  kraft: "#c9a274",
  kraftDark: "#a9824f",
  kraftLight: "#e4c9a0",
  skinA: "#8a5a3c",
  skinB: "#b9784f",
  skinC: "#6e4530",
  hair: "#1d1512",
  indigo: "#2f3a8c",
  teal: "#1b7f86",
  road: "#514058",
  pave: "#f0dcc8",
  paveDark: "#dcc3aa",
  wall: "#fff1dc",
  granite: "#b79aae",
  metro: "#7b3fa0",
} as const;

type FlowerKind = "rose" | "tulip" | "marigold" | "daisy";

/** A flower head centred on 0,0. `r` is the head radius. */
export function Head({
  kind,
  color,
  r = 16,
}: {
  kind: FlowerKind;
  color: string;
  r?: number;
}) {
  if (kind === "tulip") {
    return (
      <path
        d={`M${-r} ${-r * 0.2} C${-r} ${r * 1.1} ${r} ${r * 1.1} ${r} ${-r * 0.2} L${r * 0.55} ${-r * 1.1} L0 ${-r * 0.35} L${-r * 0.55} ${-r * 1.1} Z`}
        fill={color}
      />
    );
  }
  if (kind === "daisy") {
    return (
      <g>
        {[0, 45, 90, 135].map((a) => (
          <ellipse key={a} rx={r} ry={r * 0.36} fill={color} transform={`rotate(${a})`} />
        ))}
        <circle r={r * 0.36} fill={C.marigold} />
      </g>
    );
  }
  if (kind === "marigold") {
    return (
      <g>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle
            key={a}
            cx={Math.round(Math.cos((a * Math.PI) / 180) * r * 0.62 * 100) / 100}
            cy={Math.round(Math.sin((a * Math.PI) / 180) * r * 0.62 * 100) / 100}
            r={r * 0.5}
            fill={color}
          />
        ))}
        <circle r={r * 0.6} fill={C.marigoldDeep} opacity="0.55" />
        <circle r={r * 0.3} fill={color} />
      </g>
    );
  }
  return (
    <g>
      <circle r={r} fill={color} />
      <path
        d={`M${-r * 0.55} ${r * 0.1} a${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.75} ${r * 0.4} M${-r * 0.2} 0 a${r * 0.22} ${r * 0.22} 0 1 1 ${r * 0.3} ${r * 0.16}`}
        fill="none"
        stroke="#000"
        strokeOpacity="0.2"
        strokeWidth={r * 0.16}
        strokeLinecap="round"
      />
    </g>
  );
}

/** A growing flower: stem rooted at x,y rising `h`, with one or two leaves. */
export function Stem({
  x,
  y,
  h = 90,
  kind = "rose",
  color = C.rose,
  r = 16,
  lean = 0,
  className,
}: {
  x: number;
  y: number;
  h?: number;
  kind?: FlowerKind;
  color?: string;
  r?: number;
  lean?: number;
  className?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`} className={className}>
      <path d={`M0 0 Q${h * 0.08} ${-h * 0.5} 0 ${-h}`} stroke={C.leafMid} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d={`M1 ${-h * 0.38} q${h * 0.26} ${-h * 0.2} ${h * 0.3} ${-h * 0.02} q${-h * 0.16} ${h * 0.12} ${-h * 0.3} ${h * 0.02}Z`} fill={C.leafBright} />
      <path d={`M0 ${-h * 0.6} q${-h * 0.24} ${-h * 0.16} ${-h * 0.27} ${0} q${h * 0.14} ${h * 0.1} ${h * 0.27} 0Z`} fill={C.leafMid} />
      <g transform={`translate(0 ${-h})`}>
        <Head kind={kind} color={color} r={r} />
      </g>
    </g>
  );
}

export function Cloud({ x, y, s = 1, fill = "#fff" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <rect x="-90" y="-22" width="180" height="44" rx="22" />
      <circle cx="-30" cy="-26" r="34" />
      <circle cx="26" cy="-18" r="26" />
    </g>
  );
}

/** A round-crowned street tree. `bloom` dots it with flowers. */
export function Tree({
  x,
  y,
  s = 1,
  crown = C.leafMid,
  bloom,
}: {
  x: number;
  y: number;
  s?: number;
  crown?: string;
  bloom?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-9 0 L-6 -150 L6 -150 L9 0Z" fill="#6b4a36" />
      <path d="M0 -110 L-46 -170 M0 -120 L40 -176" stroke="#6b4a36" strokeWidth="8" strokeLinecap="round" />
      <circle cx="-52" cy="-196" r="62" fill={crown} />
      <circle cx="46" cy="-204" r="70" fill={crown} />
      <circle cx="-4" cy="-262" r="66" fill={crown} />
      <circle cx="20" cy="-236" r="50" fill="#fff" opacity="0.08" />
      {bloom &&
        [
          [-70, -210], [-30, -250], [10, -290], [50, -240], [84, -200], [20, -196], [-40, -170], [70, -160], [-10, -224],
        ].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="9" fill={bloom} />)}
    </g>
  );
}

/** Low bush made of overlapping rounds. */
export function Bush({ x, y, s = 1, fill = C.leaf }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <circle cx="-34" cy="-22" r="30" />
      <circle cx="6" cy="-34" r="38" />
      <circle cx="44" cy="-20" r="28" />
      <rect x="-64" y="-22" width="136" height="24" rx="10" />
    </g>
  );
}

/** Terracotta pot with a plant, base centred at x,y. */
export function Pot({ x, y, s = 1, plant = C.leafBright, bloom }: { x: number; y: number; s?: number; plant?: string; bloom?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 -40 q-36 -30 -44 -74 q34 14 44 54 q2 -50 34 -78 q14 46 -20 92Z" fill={plant} />
      <path d="M0 -40 q22 -22 50 -22 q-12 26 -44 30Z" fill={C.leafMid} />
      {bloom && (
        <>
          <circle cx="-40" cy="-108" r="11" fill={bloom} />
          <circle cx="30" cy="-116" r="12" fill={bloom} />
          <circle cx="46" cy="-64" r="10" fill={bloom} />
        </>
      )}
      <path d="M-30 -44 h60 l-7 44 h-46Z" fill="#c8623c" />
      <rect x="-34" y="-50" width="68" height="12" rx="4" fill="#dd7a50" />
    </g>
  );
}

/** A coconut palm, base at x,y. */
export function Palm({ x, y, s = 1, lean = 0 }: { x: number; y: number; s?: number; lean?: number }) {
  const fronds = [-168, -128, -84, -40, 4, 44, 196];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
      <path d="M-8 0 Q-18 -150 4 -300 L17 -298 Q-2 -150 9 0Z" fill="#7a5a44" />
      <g transform="translate(10 -300)">
        {fronds.map((a, i) => (
          <path
            key={a}
            d="M0 0 Q62 -74 156 -22 Q74 -40 0 14Z"
            fill={i % 2 ? C.leaf : C.leafMid}
            transform={`rotate(${a})`}
          />
        ))}
        <circle cx="-8" cy="12" r="10" fill="#6b4a36" />
        <circle cx="10" cy="16" r="10" fill="#7a5a44" />
      </g>
    </g>
  );
}

/**
 * Tabebuia rosea, the pink trumpet tree. For a few weeks each year it drops
 * its leaves and turns whole Bengaluru avenues pink.
 */
export function Tabebuia({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const puffs: Array<[number, number, number, string]> = [
    [-96, -168, 46, C.tabebuia],
    [92, -160, 50, C.tabebuia],
    [-58, -226, 62, C.lotus],
    [50, -232, 68, C.tabebuia],
    [-4, -292, 64, C.lotusPale],
    [-112, -230, 36, C.lotusPale],
    [118, -224, 34, C.lotus],
    [6, -212, 46, C.lotusPale],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-11 0 L-7 -160 L7 -160 L11 0Z" fill="#5b3a3a" />
      <path
        d="M0 -120 L-70 -196 M0 -134 L64 -200 M0 -150 L-8 -240 M-34 -160 L-100 -176 M30 -164 L98 -170"
        stroke="#5b3a3a"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      {puffs.map(([cx, cy, r, fill]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
      ))}
      {[[-80, -250], [-20, -270], [40, -300], [84, -250], [-40, -196], [70, -190], [10, -240], [-110, -190]].map(
        ([cx, cy]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="8" fill="#fff" opacity="0.5" />
        ),
      )}
    </g>
  );
}

/** A lotus bloom on its pad, floating at x,y. */
export function PondLotus({ x, y, s = 1, color = C.lotus }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="6" rx="44" ry="11" fill={C.leafMid} />
      <path d="M6 6 L50 2 L48 12Z" fill="#7fc6d8" />
      {[-52, -26, 0, 26, 52].map((a) => (
        <path key={a} d="M0 4 C-13 -12 -11 -30 0 -44 C11 -30 13 -12 0 4Z" fill={a === 0 ? C.lotusPale : color} transform={`rotate(${a} 0 4)`} />
      ))}
    </g>
  );
}
