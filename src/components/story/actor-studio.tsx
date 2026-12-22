import { C } from "./parts";

/**
 * The florist, facing us from behind the bench. Origin: ground at her feet
 * (world 2800,700). Arms pivot at the shoulders (∓38,-214).
 */
export function Florist() {
  return (
    <g transform="translate(2800 700)">
      {/* blouse */}
      <path d="M-44 -228 q44 -16 88 0 l6 140 h-100Z" fill={C.jasmine} />
      {/* apron */}
      <path d="M-26 -236 l8 40 h36 l8 -40 l8 2 l-4 54 l14 92 h-88 l14 -92 l-4 -54Z" fill={C.leaf} />
      <rect x="-14" y="-150" width="28" height="24" rx="5" fill={C.leafMid} />
      {/* neck, head, hair */}
      <rect x="-9" y="-250" width="18" height="22" rx="7" fill={C.skinB} />
      <circle cy="-268" r="27" fill={C.skinB} />
      <path d="M-28 -266 a28 28 0 0 1 56 0 q-10 -22 -28 -20 q-18 -2 -28 20Z" fill={C.hair} />
      <circle cy="-304" r="15" fill={C.hair} />
      <circle cx="-27" cy="-256" r="4.5" fill={C.marigold} />
      <circle cx="27" cy="-256" r="4.5" fill={C.marigold} />
      <circle cx="-10" cy="-316" r="6" fill={C.rose} />

      <g id="st-fl-arm-l">
        <path d="M-38 -214 Q-82 -168 -14 -150" stroke={C.skinB} strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M-38 -216 Q-58 -200 -60 -186" stroke={C.jasmine} strokeWidth="24" fill="none" strokeLinecap="round" />
      </g>
      <g id="st-fl-arm-r">
        <path d="M38 -214 Q82 -168 14 -150" stroke={C.skinB} strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M38 -216 Q58 -200 60 -186" stroke={C.jasmine} strokeWidth="24" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Four-point sparkles that pop when the bow is tied. */
export function Sparkles() {
  const at: Array<[number, number, number, string]> = [
    [2716, 468, 1, C.marigold],
    [2888, 452, 0.8, C.rose],
    [2742, 396, 0.6, C.jasmine],
    [2866, 386, 0.9, C.marigold],
    [2800, 360, 0.7, C.rose],
  ];
  return (
    <g>
      {at.map(([x, y, s, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            className="st-spark"
            d="M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20Z"
            fill={fill}
          />
        </g>
      ))}
    </g>
  );
}
