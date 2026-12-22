import { C, Head, Stem } from "./parts";

/**
 * The grower in the field. Origin is the ground between her feet.
 * `st-picker-upper` bends at the hip (0,-130); `st-picker-arm` swings at the
 * shoulder (12,-220).
 */
export function Picker() {
  return (
    <g>
      {/* the two stems she cuts */}
      <g id="st-target-2">
        <Stem x={1000} y={724} h={80} kind="tulip" color={C.blush} r={14} lean={-4} />
      </g>
      <g id="st-target-1">
        <Stem x={1016} y={724} h={88} kind="rose" color={C.rose} r={15} />
      </g>

      <g transform="translate(900 712)">
        <ellipse cx="6" cy="2" rx="62" ry="9" fill={C.ink} opacity="0.18" />
        {/* legs */}
        <path d="M-10 -132 L-14 -8" stroke={C.teal} strokeWidth="27" strokeLinecap="round" />
        <path d="M13 -132 L19 -8" stroke="#16696f" strokeWidth="27" strokeLinecap="round" />
        <rect x="-30" y="-12" width="36" height="14" rx="7" fill={C.ink} />
        <rect x="6" y="-12" width="36" height="14" rx="7" fill={C.ink} />

        <g id="st-picker-upper">
          {/* back arm, holding the basket */}
          <path d="M-6 -218 Q-30 -170 18 -150" stroke={C.skinC} strokeWidth="18" fill="none" strokeLinecap="round" />
          {/* kurta */}
          <path d="M-31 -236 q32 -14 64 0 l9 136 q-40 14 -82 0Z" fill={C.indigo} />
          <path d="M-31 -236 q32 -14 64 0 l2 28 q-34 -12 -68 0Z" fill="#3d49a8" />
          {/* dupatta */}
          <path d="M-30 -232 L34 -128 L42 -104 L20 -100 L-33 -196Z" fill={C.rose} />
          {/* neck and head */}
          <rect x="-7" y="-250" width="16" height="20" rx="6" fill={C.skinA} />
          <circle cx="4" cy="-268" r="26" fill={C.skinA} />
          <path d="M-22 -268 a26 26 0 0 1 36 -24 q-26 4 -30 34Z" fill={C.hair} />
          <circle cx="-24" cy="-262" r="13" fill={C.hair} />
          {/* straw hat */}
          <ellipse cx="4" cy="-286" rx="54" ry="11" fill={C.kraft} />
          <path d="M-24 -288 q28 -44 56 0Z" fill={C.kraftLight} />
          <path d="M-24 -290 q28 6 56 0" stroke={C.rose} strokeWidth="6" fill="none" />

          {/* basket on her arm */}
          <g transform="translate(26 -134)">
            <path d="M-34 0 q34 -62 68 0" stroke={C.kraftDark} strokeWidth="6" fill="none" />
            <g id="st-bk-1" transform="translate(-16 -16)">
              <Head kind="rose" color={C.rose} r={13} />
            </g>
            <g id="st-bk-2" transform="translate(12 -20)">
              <Head kind="tulip" color={C.blush} r={13} />
            </g>
            <g id="st-bk-3" transform="translate(-2 -30)">
              <Head kind="marigold" color={C.marigold} r={12} />
            </g>
            <path d="M-42 -4 h84 l-12 46 h-60Z" fill={C.kraft} />
            <path d="M-40 8 h80 M-36 22 h72" stroke={C.kraftDark} strokeWidth="4" opacity="0.6" />
            <rect x="-45" y="-8" width="90" height="9" rx="4.5" fill={C.kraftDark} />
          </g>

          {/* front arm */}
          <g id="st-picker-arm">
            <path d="M12 -220 L12 -126" stroke={C.skinA} strokeWidth="18" strokeLinecap="round" />
            <path d="M12 -222 L12 -186" stroke="#3d49a8" strokeWidth="22" strokeLinecap="round" />
            <g id="st-picker-held-1" transform="translate(12 -124) rotate(15)">
              <path d="M0 44 L0 -8" stroke={C.leafMid} strokeWidth="4.5" strokeLinecap="round" />
              <g transform="translate(0 -20)">
                <Head kind="rose" color={C.rose} r={15} />
              </g>
            </g>
            <g id="st-picker-held-2" transform="translate(12 -124) rotate(15)">
              <path d="M0 44 L0 -8" stroke={C.leafMid} strokeWidth="4.5" strokeLinecap="round" />
              <g transform="translate(0 -20)">
                <Head kind="tulip" color={C.blush} r={14} />
              </g>
            </g>
            <circle cx="12" cy="-124" r="11" fill={C.skinA} />
          </g>
        </g>
      </g>
    </g>
  );
}
