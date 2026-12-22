import { C, Head } from "./parts";

const STEMS: Array<[number, number, "rose" | "tulip" | "marigold" | "daisy", string, number]> = [
  [-40, -62, "daisy", C.jasmine, 13],
  [38, -60, "tulip", C.lilac, 14],
  [-22, -86, "rose", C.rose, 17],
  [22, -84, "marigold", C.marigold, 16],
  [0, -104, "rose", C.blush, 17],
  [0, -66, "rose", C.roseDeep, 15],
];

/**
 * The bouquet that travels through the whole story. Origin is the grip point:
 * flowers above, cut stems below.
 *
 * `animated` marks the one copy whose wrap is put on in the studio; its paper
 * and bow carry data attributes so the timeline can find them. Other copies
 * are drawn finished.
 */
export function Bouquet({ animated = false }: { animated?: boolean }) {
  const part = (name: string) => (animated ? { "data-wrap": name } : {});
  return (
    <g>
      {/* back sheet of kraft */}
      <path
        {...part("back")}
        d="M-66 -66 L-22 -124 L0 -104 L24 -126 L68 -64 L12 50 L-12 50Z"
        fill={C.kraftLight}
      />
      {/* stems */}
      <g stroke={C.leafMid} strokeWidth="4" strokeLinecap="round">
        {STEMS.map(([x, y], i) => (
          <path key={i} d={`M${x * 0.12} 70 L${x * 0.2} 20 L${x} ${y}`} fill="none" />
        ))}
      </g>
      <path d="M-6 -10 q-44 -6 -52 -34 q34 -6 52 34Z" fill={C.leafBright} />
      <path d="M6 -14 q40 -10 50 -36 q-36 -2 -50 36Z" fill={C.leafMid} />
      {STEMS.map(([x, y, kind, color, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Head kind={kind} color={color} r={r} />
        </g>
      ))}
      {/* front flaps fold across the stems */}
      <path {...part("left")} d="M-66 -66 L10 -22 L12 50 L-12 50Z" fill={C.kraft} />
      <path {...part("right")} d="M68 -64 L-8 -18 L-12 50 L12 50Z" fill={C.kraftDark} />
      {/* ribbon */}
      <g {...part("bow")} transform="translate(0 22)">
        <path d="M0 0 q-34 -26 -38 -2 q0 22 38 2Z M0 0 q34 -26 38 -2 q0 22 -38 2Z" fill={C.rose} />
        <path d="M-2 2 l-16 34 l10 -6 l4 10 l8 -36Z M2 2 l18 30 l-12 -3 l-2 11 l-8 -36Z" fill={C.roseDeep} />
        <circle r="7" fill={C.roseDeep} />
      </g>
    </g>
  );
}
