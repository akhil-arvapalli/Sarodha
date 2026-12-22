import { C } from "./parts";
import { Bouquet } from "./bouquet";

/**
 * The person the flowers are for. She waits behind the door (world 6900,692),
 * steps out when it opens, and takes the bouquet. Her reaching arm pivots at
 * the shoulder (-30,-220).
 */
export function Customer() {
  return (
    <g id="st-customer" transform="translate(6900 692)">
      <g id="st-customer-body">
        {/* sari */}
        <path d="M-34 -234 q34 -14 68 0 l16 228 q-50 12 -100 0Z" fill={C.marigold} />
        <path d="M-50 -22 q50 12 100 0 l1 16 q-50 12 -102 0Z" fill={C.roseDeep} />
        <path d="M34 -234 L-40 -96 L-46 -40 L-22 -36 L40 -190Z" fill={C.marigoldDeep} />
        <path d="M-34 -234 q34 -14 68 0 l-4 30 q-30 -10 -60 0Z" fill={C.lilacDeep} />
        {/* far arm, resting */}
        <path d="M32 -220 Q52 -170 22 -150" stroke={C.skinA} strokeWidth="17" fill="none" strokeLinecap="round" />
        {/* neck, head, silver hair */}
        <rect x="-8" y="-250" width="16" height="20" rx="6" fill={C.skinA} />
        <circle cy="-268" r="26" fill={C.skinA} />
        <path d="M-27 -264 a27 27 0 0 1 54 -4 q-14 -18 -30 -14 q-16 0 -24 18Z" fill="#e4e0dc" />
        <circle cx="26" cy="-282" r="13" fill="#e4e0dc" />
        <circle cx="-2" cy="-278" r="4" fill={C.roseDeep} />
        {/* reaching arm and the bouquet once it lands */}
        <g id="st-cu-arm">
          <path d="M-30 -220 L-36 -134" stroke={C.skinA} strokeWidth="17" strokeLinecap="round" />
          <path d="M-30 -222 L-32 -196" stroke={C.lilacDeep} strokeWidth="21" strokeLinecap="round" />
          <circle cx="-36" cy="-132" r="10" fill={C.skinA} />
        </g>
        <g id="st-bq-customer" transform="translate(-58 -176) rotate(-14) scale(0.9)">
          <Bouquet />
        </g>
      </g>
    </g>
  );
}

/** The front door. Hinged on the right edge (x 6954). */
export function Door() {
  return (
    <g id="st-door">
      <rect x="6846" y="410" width="108" height="280" fill={C.rose} />
      <rect x="6860" y="426" width="80" height="104" rx="4" fill={C.roseDeep} />
      <rect x="6860" y="546" width="80" height="128" rx="4" fill={C.roseDeep} />
      <circle cx="6860" cy="540" r="5.5" fill={C.marigold} />
    </g>
  );
}

/** Petals and hearts thrown when the bouquet is handed over. */
export function Burst() {
  const fills = [C.rose, C.marigold, C.blush, C.jasmine, C.lilac, C.roseDeep];
  return (
    <g transform="translate(6812 520)">
      {Array.from({ length: 18 }, (_, i) => (
        <ellipse key={i} className="st-petal" rx="10" ry="5.5" fill={fills[i % fills.length]} />
      ))}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="st-heart"
          d="M0 10 C-22 -6 -12 -24 0 -12 C12 -24 22 -6 0 10Z"
          fill={i === 1 ? C.marigold : C.rose}
        />
      ))}
    </g>
  );
}
