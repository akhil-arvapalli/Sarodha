import { C, Tree, Tabebuia, Pot, Bush } from "./parts";

const BASE = 690;

function Windows({
  x,
  y,
  cols,
  rows,
  gapX,
  gapY,
  w = 34,
  h = 52,
  fill = "#2b3550",
  arch = false,
}: {
  x: number;
  y: number;
  cols: number;
  rows: number;
  gapX: number;
  gapY: number;
  w?: number;
  h?: number;
  fill?: string;
  arch?: boolean;
}) {
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * gapX;
      const wy = y + r * gapY;
      out.push(
        <path
          key={`${r}-${c}`}
          d={
            arch
              ? `M${wx} ${wy + h} V${wy + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${wy + h}Z`
              : `M${wx} ${wy} h${w} v${h} h${-w}Z`
          }
          fill={fill}
        />
      );
    }
  }
  return <g>{out}</g>;
}

function Awning({ x, y, w, a, b }: { x: number; y: number; w: number; a: string; b: string }) {
  const n = Math.round(w / 40);
  const sw = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x + i * sw} ${y} h${sw} v34 q${-sw / 2} 18 ${-sw} 0Z`} fill={i % 2 ? a : b} />
      ))}
    </g>
  );
}

function Shopfront({ x, w, sign, signFill, glass = "#bfe3ee" }: { x: number; w: number; sign: string; signFill: string; glass?: string }) {
  return (
    <g>
      <rect x={x + 18} y={BASE - 150} width={w - 36} height="150" fill={C.ink} opacity="0.82" />
      <rect x={x + 30} y={BASE - 136} width={w * 0.5} height="100" rx="4" fill={glass} />
      <rect x={x + w - 96} y={BASE - 136} width="66" height="136" rx="4" fill={C.kraftDark} />
      <circle cx={x + w - 42} cy={BASE - 68} r="4" fill={C.marigold} />
      <rect x={x + 8} y={BASE - 208} width={w - 16} height="48" rx="8" fill={signFill} />
      <text x={x + w / 2} y={BASE - 175} textAnchor="middle" fontSize="27" fontWeight="700" fill={C.jasmine} className="font-sans">
        {sign}
      </text>
    </g>
  );
}

/** A classic Bengaluru auto: green lower tub, rounded yellow canopy, open side. Origin: ground under the middle. */
function Auto({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.1)`}>
      {/* soft elliptical ground shadow matching the scooty */}
      <ellipse cx="4" cy="3" rx="108" ry="8.5" fill={C.ink} opacity="0.24" />

      {/* subtle rounded front mudguard over the front wheel */}
      <path
        d="M50 -20 q22 -28 46 -4 q-4 -10 -24 -12 q-14 -1 -22 16Z"
        fill="#1f6b3a"
      />

      {/* green lower body: rounded rear engine bay + sloped front nose cowl */}
      <path
        d="M-92 -28 v-48 q0 -14 14 -16 l18 -2 h68 l24 -40 h14 l22 44 l22 14 q14 10 14 26 v22 h-196Z"
        fill="#2f8a4f"
      />

      {/* open passenger bay cutout (dark cabin interior + subtle seat edge) */}
      <path
        d="M-76 -84 v-30 q0 -14 14 -14 h106 l14 44 h-134Z"
        fill="#173824"
      />
      <rect x="-74" y="-88" width="44" height="10" rx="4" fill="#1f6b3a" />

      {/* center grab pillar dividing passenger opening from driver side */}
      <path d="M-2 -130 v48" stroke="#1f6b3a" strokeWidth="6" strokeLinecap="round" />

      {/* sloped front windshield strip */}
      <path
        d="M52 -130 h16 l20 42 h-20Z"
        fill="#2b3550"
      />
      <path
        d="M60 -126 h5 l14 30 h-5Z"
        fill="#bfe3ee"
        opacity="0.55"
      />

      {/* rounded yellow canvas canopy roof */}
      <path
        d="M-94 -84 q2 -58 58 -58 h76 q32 0 46 22 l-26 2 h-120 q-18 0 -18 18 v16Z"
        fill={C.marigold}
      />
      {/* soft canvas hood curve / rib accent */}
      <path
        d="M-70 -126 q40 -10 108 -6"
        fill="none"
        stroke={C.marigoldDeep}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* darker green side waist trim + bumper band */}
      <rect x="-95" y="-40" width="204" height="14" rx="5" fill="#1f6b3a" />
      <path d="M-86 -78 h146" stroke="#1f6b3a" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

      {/* headlamp on the sloped front cowl + tiny tail light */}
      <circle cx="104" cy="-58" r="8" fill={C.marigold} />
      <circle cx="105" cy="-58" r="5.2" fill={C.jasmine} />
      <rect x="-95" y="-66" width="6" height="14" rx="3" fill={C.roseDeep} />

      {/* foreground wheel hubs kept crisp on top of body bottom edge */}
      <circle cx="-54" cy="-18" r="19" fill={C.ink} />
      <circle cx="-54" cy="-18" r="7.5" fill="#8fa3ad" />
      <circle cx="72" cy="-18" r="19" fill={C.ink} />
      <circle cx="72" cy="-18" r="7.5" fill="#8fa3ad" />
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${BASE + 6})`}>
      <rect x="-4" y="-250" width="8" height="250" fill={C.ink} />
      <path d="M0 -250 q0 -26 44 -26" stroke={C.ink} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M30 -276 h34 l-6 20 h-22Z" fill={C.marigold} />
      <rect x="-10" y="-8" width="20" height="8" fill={C.ink} />
    </g>
  );
}

/** A pavement flower seller: baskets of loose flowers and strings of jasmine. */
function FlowerSeller({ x }: { x: number }) {
  const heap = (cx: number, fill: string, deep: string) => (
    <g transform={`translate(${cx} 0)`}>
      <path d="M-40 -34 h80 l-10 34 h-60Z" fill={C.kraftDark} />
      <path d="M-40 -34 h80" stroke={C.kraftLight} strokeWidth="6" strokeLinecap="round" />
      <path d="M-36 -36 q36 -44 72 0Z" fill={fill} />
      {[-18, 0, 18, -8, 10].map((dx, i) => (
        <circle key={i} cx={dx} cy={-44 - (i % 2) * 10} r="7" fill={deep} />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${BASE + 2})`}>
      {/* a pole strung with jasmine and marigold */}
      <path d="M-150 0 V-190 M150 0 V-190" stroke="#6b4a36" strokeWidth="7" strokeLinecap="round" />
      <path d="M-150 -186 H150" stroke="#6b4a36" strokeWidth="5" />
      {[-120, -84, -48, -12, 24, 60, 96, 132].map((dx, i) => (
        <g key={dx}>
          <path
            d={`M${dx} -186 v${70 + (i % 3) * 16}`}
            stroke={i % 2 ? C.marigold : C.jasmine}
            strokeWidth="9"
            strokeDasharray="1 11"
            strokeLinecap="round"
          />
          <circle cx={dx} cy={-108 + (i % 3) * 16} r="8" fill={i % 2 ? C.marigoldDeep : C.lotus} />
        </g>
      ))}
      {heap(-92, C.marigold, C.marigoldDeep)}
      {heap(0, C.jasmine, "#f3e6c8")}
      {heap(92, C.lotus, C.roseDeep)}
    </g>
  );
}

/**
 * A stretch of the Namma Metro viaduct crossing the street. The train
 * (`st-metro`) is slid along the deck by the timeline.
 */
function Metro() {
  const pier = (x: number) => (
    <g key={x}>
      <rect x={x - 16} y="250" width="32" height="442" fill="#cdbfc8" />
      <path d={`M${x - 60} 226 h120 l-24 30 h-72Z`} fill="#b7a7b3" />
    </g>
  );
  return (
    <g>
      {[4760, 5180, 5600].map(pier)}
      <rect x="4520" y="196" width="1340" height="34" fill="#e3d8de" />
      <rect x="4520" y="226" width="1340" height="8" fill="#b7a7b3" />
      <g id="st-metro" transform="translate(4560 196)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 204} 0)`}>
            <rect x="0" y="-72" width="198" height="72" rx="14" fill="#f4f0f4" />
            <rect x="0" y="-30" width="198" height="14" fill={C.metro} />
            {[18, 62, 106, 150].map((wx) => (
              <rect key={wx} x={wx} y="-60" width="34" height="24" rx="5" fill="#3a2a4f" />
            ))}
          </g>
        ))}
        <path d="M612 -72 h-14 v72 h40 q0 -52 -26 -72Z" fill="#f4f0f4" />
      </g>
    </g>
  );
}

/** The ride through Bengaluru: x 3400 → 6500. */
export function SceneCity() {
  const fallen = [3890, 3930, 3985, 4040, 4110, 4170, 5890, 5950, 6010, 6090, 6150, 6220];
  return (
    <g>
      <Tree x={3420} y={BASE} s={0.95} crown={C.leafMid} bloom={C.marigold} />

      {/* a darshini: stand-up filter coffee and dosa */}
      <rect x="3500" y="330" width="320" height="360" fill={C.teal} />
      <rect x="3490" y="318" width="340" height="18" fill="#136067" />
      <Windows x={3534} y={364} cols={4} rows={1} gapX={68} gapY={0} fill="#0f4f55" arch />
      <Shopfront x={3500} w={320} sign="Filter kaapi" signFill={C.roseDeep} />
      <Awning x={3508} y={BASE - 160} w={304} a={C.jasmine} b={C.marigold} />
      {/* a steel tumbler and davara on the standing table */}
      <g transform={`translate(3470 ${BASE + 6})`}>
        <rect x="-28" y="-62" width="56" height="6" rx="3" fill={C.kraftDark} />
        <rect x="-3" y="-58" width="6" height="58" fill={C.kraftDark} />
        <path d="M-9 -62 l2 -20 h14 l2 20Z" fill="#c9d3d8" />
        <path d="M-15 -62 h30" stroke="#aab7bd" strokeWidth="5" strokeLinecap="round" />
        <path d="M-2 -88 q-6 -10 2 -18 M6 -88 q-6 -10 2 -18" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>

      {/* the pink avenue */}
      <Tabebuia x={3930} y={BASE} s={1.1} />
      <Lamp x={4060} />
      <Tabebuia x={4190} y={BASE} s={0.9} />
      {fallen.map((x, i) => (
        <ellipse key={x} cx={x} cy={BASE + 8 + (i % 3) * 9} rx="9" ry="4" fill={i % 2 ? C.tabebuia : C.lotusPale} />
      ))}

      {/* an old bungalow with a monkey-top gable */}
      <rect x="4300" y="420" width="330" height="270" fill={C.wall} />
      <path d="M4284 424 L4465 300 L4646 424Z" fill="#c4553c" />
      <path d="M4420 424 L4465 352 L4510 424Z" fill={C.jasmine} />
      <path d="M4436 424 v-22 q29 -34 58 0 v22Z" fill={C.leafDark} />
      <path d="M4284 424 h362" stroke="#a5412c" strokeWidth="8" />
      <Windows x={4334} y={470} cols={2} rows={1} gapX={200} gapY={0} w={62} h={96} fill={C.leafDark} arch />
      <rect x="4432" y="540" width="66" height="150" rx="6" fill="#7a3a2a" />
      <Bush x={4350} y={BASE} s={0.7} fill={C.leafMid} />
      <Pot x={4590} y={BASE} s={0.75} bloom={C.lotus} />

      <FlowerSeller x={4880} />

      <Metro />

      {/* a silk shop under the viaduct */}
      <rect x="5210" y="370" width="330" height="320" fill="#f3a6b7" />
      <rect x="5200" y="356" width="350" height="20" fill={C.roseDeep} />
      <Windows x={5246} y={396} cols={4} rows={1} gapX={74} gapY={0} w={42} h={58} fill="#7a2c4a" arch />
      <Shopfront x={5210} w={330} sign="Mysore silk" signFill={C.lilacDeep} glass="#fff1dc" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={5252 + i * 36}
          y={BASE - 124}
          width="26"
          height="74"
          rx="4"
          fill={[C.lotus, C.marigold, C.teal, C.lilacDeep][i]}
        />
      ))}
      <Awning x={5218} y={BASE - 160} w={314} a={C.lilac} b={C.jasmine} />

      <Auto x={5720} y={BASE + 62} />

      {/* the second run of trumpet trees */}
      <Tabebuia x={5930} y={BASE} s={1.15} />
      <Lamp x={6060} />
      <Tabebuia x={6180} y={BASE} s={0.85} />

      {/* compound wall with bougainvillea, leading to the house */}
      <rect x="6270" y="590" width="240" height="100" fill={C.wall} />
      <rect x="6262" y="580" width="256" height="14" rx="5" fill="#e9cf9c" />
      {[6290, 6338, 6390, 6436, 6488, 6314, 6412, 6462].map((x, i) => (
        <circle key={x} cx={x} cy={578 - (i % 3) * 14} r={22 - (i % 2) * 5} fill={i % 3 === 0 ? C.leafMid : C.rose} />
      ))}
    </g>
  );
}
