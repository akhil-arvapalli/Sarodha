import { C } from "./parts";
import { Bouquet } from "./bouquet";

/**
 * Which vehicle carries the bouquet.
 *   "lotus"   — Sarodha's own: a pink and cream retro scooter with a cane
 *               flower box.
 *   "classic" — the yellow electric scooter the site started with.
 * Change the word below to switch. To drop one for good, delete its function
 * further down.
 */
export const VEHICLE = "lotus" as "lotus" | "classic";

function Wheel({ id, cx }: { id: string; cx: number }) {
  return (
    <g transform={`translate(${cx} -40)`}>
      <g id={id}>
        <circle r="40" fill={C.ink} />
        <circle r="25" fill="#c9d3d8" />
        <path d="M-25 0 H25 M0 -25 V25 M-17.7 -17.7 L17.7 17.7 M-17.7 17.7 L17.7 -17.7" stroke={C.ink} strokeWidth="4" />
        <circle r="8" fill={C.marigold} />
      </g>
    </g>
  );
}

/** A whitewall tyre with a pink hub, for the retro scooter. */
function WhitewallWheel({ id, cx }: { id: string; cx: number }) {
  return (
    <g transform={`translate(${cx} -40)`}>
      <g id={id}>
        <circle r="40" fill={C.ink} />
        <circle r="30" fill={C.jasmine} />
        <circle r="22" fill={C.lotus} />
        <path d="M-22 0 H22 M0 -22 V22" stroke={C.roseDeep} strokeWidth="4" />
        <circle r="9" fill={C.marigold} />
        <circle r="3.5" fill={C.marigoldDeep} />
      </g>
    </g>
  );
}

/**
 * The delivery vehicle and its rider, facing right. Origin: the road under
 * the middle of it. The whole group is moved by the timeline; the wheels
 * (`st-wheel-r`, `st-wheel-f`) spin with the distance covered, the bouquet
 * rides at (-126,-204) and the rider's arm swings at the shoulder (-22,-222).
 * Both vehicles keep to those points, so either works with the same story.
 */
export function Scooter() {
  return VEHICLE === "classic" ? <ClassicScooter /> : <LotusScooter />;
}

/** The original yellow electric scooter, kept as it was. */
function ClassicScooter() {
  return (
    <g id="st-scooter">
      <ellipse cx="0" cy="2" rx="150" ry="10" fill={C.ink} opacity="0.25" />

      {/* crate: inside, bouquet, then the front boards */}
      <rect x="-166" y="-128" width="80" height="8" rx="3" fill={C.ink} />
      <rect x="-164" y="-196" width="76" height="70" fill={C.kraftDark} />
      <g id="st-bq-crate" transform="translate(-126 -204) scale(0.8)">
        <Bouquet />
      </g>
      <rect x="-168" y="-184" width="84" height="58" rx="4" fill={C.kraft} />
      <path d="M-168 -164 h84 M-168 -146 h84" stroke={C.kraftDark} strokeWidth="3" opacity="0.7" />
      <path d="M-126 -140 q-20 -14 -8 -34 q22 12 8 34Z" fill={C.leaf} />

      <Wheel id="st-wheel-r" cx={-88} />
      <Wheel id="st-wheel-f" cx={96} />

      {/* body */}
      <path d="M-154 -58 Q-152 -124 -84 -126 L-4 -126 Q10 -92 16 -58Z" fill={C.marigold} />
      <path d="M-150 -76 Q-70 -92 12 -76 L16 -58 H-154Z" fill={C.marigoldDeep} />
      <rect x="-156" y="-106" width="10" height="18" rx="4" fill={C.rose} />
      <rect x="6" y="-72" width="70" height="15" rx="7" fill="#2b3550" />
      <path d="M62 -58 Q56 -132 84 -184 L106 -184 Q98 -120 120 -62Z" fill={C.marigold} />
      <path d="M58 -64 q38 -38 80 0Z" fill={C.marigoldDeep} />
      <circle cx="110" cy="-152" r="11" fill={C.jasmine} />
      <path d="M94 -184 L88 -206" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M72 -206 L102 -208" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M78 -208 L72 -232" stroke={C.ink} strokeWidth="3" />
      <ellipse cx="70" cy="-236" rx="9" ry="7" fill={C.ink} />
      <rect x="-112" y="-142" width="112" height="20" rx="10" fill={C.ink} />

      {/* rider */}
      <path d="M-46 -140 L28 -124 L34 -76" stroke="#2b3550" strokeWidth="27" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="22" y="-84" width="40" height="15" rx="7.5" fill={C.jasmine} />
      <path d="M-46 -144 L-28 -226" stroke={C.teal} strokeWidth="48" strokeLinecap="round" />
      <path d="M-34 -252 q-40 6 -74 -10 q30 26 70 22Z" fill={C.rose} />
      <rect x="-27" y="-256" width="16" height="18" rx="6" fill={C.skinC} />
      <circle cx="-16" cy="-274" r="25" fill={C.skinC} />
      <path d="M-44 -270 a28 28 0 0 1 56 0Z" fill={C.rose} />
      <path d="M-44 -272 h62 v8 h-62Z" fill={C.roseDeep} />
      <path d="M-42 -270 q-2 22 8 30" stroke={C.roseDeep} strokeWidth="5" fill="none" />
      <g id="st-rider-arm">
        <path d="M-22 -222 L78 -202" stroke="#16696f" strokeWidth="19" strokeLinecap="round" />
        <circle cx="82" cy="-203" r="11" fill={C.skinC} />
      </g>
    </g>
  );
}

/** Sarodha's own: a rounded retro scooter in lotus pink and cream. */
function LotusScooter() {
  const cane = "#e9cf9c";
  const caneDark = "#c8a56a";
  const jacket = "#5b1c3a";
  return (
    <g id="st-scooter">
      <ellipse cx="0" cy="2" rx="152" ry="10" fill={C.ink} opacity="0.25" />

      {/* the cane flower box on the carrier: inside, bouquet, then the front */}
      <rect x="-172" y="-130" width="92" height="8" rx="4" fill={C.marigoldDeep} />
      <rect x="-166" y="-196" width="80" height="68" fill={caneDark} />
      <g id="st-bq-crate" transform="translate(-126 -204) scale(0.8)">
        <Bouquet />
      </g>
      <path d="M-172 -186 h92 l-5 58 h-82Z" fill={cane} />
      <path
        d="M-166 -176 l14 14 l14 -14 l14 14 l14 -14 l14 14 l8 -8 M-164 -146 l12 -12 l14 14 l14 -14 l14 14 l14 -14 l10 10"
        stroke={caneDark}
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
      />
      <rect x="-175" y="-192" width="98" height="10" rx="5" fill={caneDark} />
      {/* the name sits above the saddle line, so the seat never covers it */}
      <rect x="-167" y="-178" width="82" height="20" rx="5" fill={C.ink} />
      <text x="-126" y="-163" textAnchor="middle" fontSize="15" fill={C.lotusPale} className="font-wordmark">
        Sarodha
      </text>

      <WhitewallWheel id="st-wheel-r" cx={-88} />
      <WhitewallWheel id="st-wheel-f" cx={96} />

      {/* rear cowl: one round panel over the wheel, the way old scooters had */}
      <path d="M-162 -60 Q-168 -126 -100 -132 L-6 -132 Q10 -98 16 -60Z" fill={C.lotus} />
      <path d="M-160 -76 Q-74 -94 12 -76 L16 -60 H-162Z" fill={C.jasmine} />
      <circle cx="-88" cy="-88" r="30" fill={C.lotusPale} />
      <circle cx="-88" cy="-88" r="30" fill="none" stroke={C.marigold} strokeWidth="3" />
      <path d="M-104 -96 h32 M-104 -88 h32 M-104 -80 h32" stroke={C.lotus} strokeWidth="3" strokeLinecap="round" />
      <rect x="-166" y="-112" width="11" height="20" rx="5" fill={C.roseDeep} />

      {/* footboard, leg shield, front mudguard */}
      <rect x="4" y="-72" width="74" height="14" rx="7" fill={C.jasmine} />
      <path d="M60 -58 Q50 -138 80 -190 L106 -190 Q98 -122 124 -60Z" fill={C.lotus} />
      <path d="M72 -66 Q66 -134 90 -182" stroke={C.jasmine} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M52 -64 q44 -46 92 0Z" fill={C.roseDeep} />
      <path d="M52 -64 q44 -46 92 0" stroke={C.marigold} strokeWidth="3" fill="none" />

      {/* headlamp, with a short string of marigolds */}
      <circle cx="112" cy="-160" r="14" fill={C.marigold} />
      <circle cx="113" cy="-160" r="9.5" fill={C.jasmine} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={100 + i * 3} cy={-190 + i * 9} r="5.5" fill={i % 2 ? C.marigoldDeep : C.marigold} />
      ))}

      {/* handlebar and mirror */}
      <path d="M94 -190 L88 -210" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M70 -210 L104 -212" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M78 -212 L70 -236" stroke={C.ink} strokeWidth="3" />
      <circle cx="68" cy="-242" r="10" fill={C.marigold} />
      <circle cx="68" cy="-242" r="6.5" fill="#bfe3ee" />

      {/* saddle */}
      <rect x="-116" y="-150" width="120" height="22" rx="11" fill={C.plum} />
      <path d="M-106 -132 h100" stroke={C.marigold} strokeWidth="2.5" strokeLinecap="round" />

      {/* rider */}
      <path d="M-46 -140 L28 -124 L34 -76" stroke="#3a2a4f" strokeWidth="27" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="22" y="-84" width="40" height="15" rx="7.5" fill={C.jasmine} />
      <path d="M-46 -144 L-28 -226" stroke={jacket} strokeWidth="48" strokeLinecap="round" />
      {/* the strap of a satchel across the jacket */}
      <path d="M-52 -238 L-18 -150" stroke={C.marigold} strokeWidth="6" strokeLinecap="round" />
      {/* scarf, flying behind */}
      <path d="M-34 -252 q-42 2 -80 -18 q28 30 74 26Z" fill={C.lotus} />
      <path d="M-40 -244 q-34 8 -62 0 q30 16 60 8Z" fill={C.lotusPale} />
      <rect x="-27" y="-256" width="16" height="18" rx="6" fill={C.skinB} />
      <circle cx="-16" cy="-274" r="25" fill={C.skinB} />
      {/* an open-face helmet: brass, with a lotus stripe and a peak */}
      <path d="M-45 -268 a29 29 0 0 1 58 -4 l0 2 h-58Z" fill={C.marigold} />
      <path d="M-45 -270 h58" stroke={C.lotus} strokeWidth="6" />
      <path d="M8 -272 h18 q4 0 2 5 h-20Z" fill={C.marigoldDeep} />
      <path d="M-43 -268 q-2 20 8 28" stroke={C.marigoldDeep} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="-4" cy="-262" r="3" fill={C.ink} opacity="0.75" />
      <path d="M-8 -252 q8 6 16 0" stroke={C.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
      <g id="st-rider-arm">
        <path d="M-22 -222 L78 -202" stroke="#7a2a50" strokeWidth="19" strokeLinecap="round" />
        <path d="M62 -205 L78 -202" stroke={C.jasmine} strokeWidth="19" strokeLinecap="round" />
        <circle cx="84" cy="-202" r="11" fill={C.skinB} />
      </g>
    </g>
  );
}
