import { C, Stem, Bush, Palm, PondLotus } from "./parts";

/** Deterministic pseudo-random so server and client draw the same field. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const KINDS = ["rose", "marigold", "tulip", "daisy"] as const;
const COLORS = {
  rose: [C.rose, C.roseDeep, C.blush],
  tulip: [C.blush, C.lilac, C.lotus],
  marigold: [C.marigold, C.marigoldDeep],
  daisy: [C.jasmine],
} as const;

type Row = { y: number; from: number; to: number; gap: number; h: number; r: number; seed: number };

function FlowerRow({ y, from, to, gap, h, r, seed }: Row) {
  const rnd = seeded(seed);
  const items = [];
  // Flowers are planted in colour blocks, the way a cutting field is.
  for (let x = from; x < to; x += gap) {
    const block = Math.floor((x - from) / 420 + seed) % KINDS.length;
    const kind = KINDS[block];
    const palette = COLORS[kind];
    const color = palette[Math.floor(rnd() * palette.length)];
    const jitter = Math.round((rnd() - 0.5) * gap * 0.5);
    const height = Math.round(h * (0.78 + rnd() * 0.44));
    const lean = Math.round((rnd() - 0.5) * 12);
    items.push(
      <Stem key={x} x={x + jitter} y={y} h={height} r={r} kind={kind} color={color} lean={lean} />
    );
  }
  return <g>{items}</g>;
}

/**
 * The flower farms north of the city, at dawn: x −600 → 2150 in world units.
 * The rose and marigold fields below Nandi Hills are where much of
 * Bengaluru's cut flowers are grown.
 */
export function SceneField() {
  return (
    <g>
      {/* earth */}
      <path d="M-600 652 Q400 622 1200 640 T2150 650 Q2250 700 2290 900 H-600Z" fill={C.leafMid} />
      <path d="M-600 700 Q500 676 1300 694 T2150 700 Q2240 740 2280 900 H-600Z" fill={C.leaf} />

      {/* furrows, drawn as lighter bands */}
      <path d="M-600 676 Q500 652 1300 668 T2150 676" stroke={C.leafBright} strokeOpacity="0.35" strokeWidth="5" fill="none" />

      {/* coconut palms along the bund */}
      <Palm x={-240} y={650} s={0.9} lean={-4} />
      <Palm x={90} y={646} s={1.05} lean={5} />
      <Palm x={1730} y={648} s={0.95} lean={-6} />
      <Palm x={1850} y={652} s={0.75} lean={4} />

      {/* a tiled farm shed and its water tank */}
      <g transform="translate(330 646)">
        <rect x="-70" y="-64" width="140" height="64" fill="#f6dcc0" />
        <path d="M-90 -64 L0 -116 L90 -64Z" fill="#c4553c" />
        <path d="M-70 -76 h140 M-50 -88 h100" stroke="#a5412c" strokeWidth="4" />
        <rect x="-16" y="-40" width="32" height="40" fill={C.leafDark} />
        <rect x="112" y="-96" width="12" height="96" fill="#6b4a36" />
        <rect x="92" y="-128" width="52" height="40" rx="6" fill={C.teal} />
      </g>

      {/* the farm's lotus tank */}
      <g>
        <ellipse cx="1240" cy="648" rx="230" ry="20" fill="#7fc6d8" />
        <ellipse cx="1240" cy="645" rx="230" ry="18" fill="#a9dfe9" />
        <PondLotus x={1120} y={644} s={0.7} />
        <PondLotus x={1230} y={650} s={0.9} color={C.rose} />
        <PondLotus x={1350} y={643} s={0.65} />
        <ellipse cx="1420" cy="650" rx="30" ry="7" fill={C.leafMid} />
        <ellipse cx="1060" cy="650" rx="24" ry="6" fill={C.leafBright} />
      </g>

      <Bush x={560} y={652} s={0.9} fill={C.leafDark} />
      <Bush x={1560} y={650} s={1.1} fill={C.leafDark} />
      <Bush x={1980} y={654} s={0.8} fill={C.leafDark} />

      {/* back row: small and far */}
      <FlowerRow y={676} from={-560} to={2140} gap={34} h={44} r={8} seed={11} />
      {/* middle row: the row being cut */}
      <FlowerRow y={724} from={-560} to={2140} gap={52} h={82} r={14} seed={29} />

      {/* a milestone where the field ends */}
      <g transform="translate(2070 716)">
        <path d="M-58 0 V-92 q58 -46 116 0 V0Z" fill={C.jasmine} />
        <path d="M-58 -92 q58 -46 116 0 v20 h-116Z" fill={C.marigold} />
        <text x="0" y="-44" textAnchor="middle" fontSize="19" fontWeight="700" fill={C.ink} className="font-sans">
          Bengaluru
        </text>
        <text x="0" y="-18" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.ink} className="font-sans">
          60 km
        </text>
      </g>
    </g>
  );
}

/** Front row of the field, drawn over the picker's feet. */
export function FieldFront() {
  return (
    <g>
      <FlowerRow y={792} from={-580} to={2140} gap={74} h={104} r={19} seed={53} />
      <path d="M-600 790 Q500 772 1300 786 T2150 790 Q2230 820 2260 900 H-600Z" fill={C.leafDark} />
    </g>
  );
}
