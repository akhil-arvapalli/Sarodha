import { C, Head, Stem } from "./parts";

/**
 * Two more people in the field beside the lead picker. Set either to `false`
 * to take that person out; nothing else needs to change.
 */
export const EXTRA_PICKERS = { left: true, right: true };

type Kind = "rose" | "tulip" | "marigold" | "daisy";

/** A cut flower in the hand: hidden until the timeline shows it. */
function Held({ id, kind, color }: { id: string; kind: Kind; color: string }) {
  return (
    <g id={id} transform="translate(12 -124) rotate(15)">
      <path d="M0 44 L0 -8" stroke={C.leafMid} strokeWidth="4.5" strokeLinecap="round" />
      <g transform="translate(0 -20)">
        <Head kind={kind} color={color} r={14} />
      </g>
    </g>
  );
}

/**
 * A grower cutting marigolds into a basket on the ground behind him. Same
 * skeleton as the lead picker: he bends at the hip (0,-130) and his arm
 * swings at the shoulder (12,-220).
 */
function MarigoldCutter() {
  return (
    <g transform="translate(596 708) scale(0.86)">
      <g id="st-pk2-t3">
        <Stem x={112} y={14} h={76} kind="marigold" color={C.marigold} r={13} />
      </g>
      <g id="st-pk2-t2">
        <Stem x={121} y={14} h={90} kind="marigold" color={C.marigoldDeep} r={14} lean={3} />
      </g>
      <g id="st-pk2-t1">
        <Stem x={104} y={14} h={83} kind="marigold" color={C.marigold} r={14} lean={-3} />
      </g>
      <ellipse cx="-14" cy="2" rx="96" ry="9" fill={C.ink} opacity="0.18" />

      {/* the basket he fills */}
      <g transform="translate(-82 0)">
        <g id="st-pk2-bk-1" transform="translate(-16 -44)">
          <Head kind="marigold" color={C.marigold} r={13} />
        </g>
        <g id="st-pk2-bk-2" transform="translate(14 -46)">
          <Head kind="marigold" color={C.marigoldDeep} r={13} />
        </g>
        <g id="st-pk2-bk-3" transform="translate(-1 -58)">
          <Head kind="marigold" color={C.marigold} r={12} />
        </g>
        <path d="M-46 -36 h92 l-10 36 h-72Z" fill={C.kraft} />
        <path d="M-43 -24 h86 M-40 -12 h80" stroke={C.kraftDark} strokeWidth="4" opacity="0.6" />
        <rect x="-49" y="-40" width="98" height="9" rx="4.5" fill={C.kraftDark} />
      </g>

      {/* legs, sandals and a white panche with a gold border */}
      <path d="M-10 -44 L-13 -8" stroke={C.skinB} strokeWidth="17" strokeLinecap="round" />
      <path d="M13 -44 L18 -8" stroke={C.skinB} strokeWidth="17" strokeLinecap="round" />
      <rect x="-30" y="-10" width="36" height="12" rx="6" fill="#6b4a36" />
      <rect x="6" y="-10" width="36" height="12" rx="6" fill="#6b4a36" />
      <path d="M-25 -138 h50 l10 100 h-70Z" fill="#f6efe0" />
      <path d="M-34.2 -47 h68.4 l0.8 9 h-70Z" fill={C.marigold} />
      <path d="M3 -136 L8 -40" stroke={C.marigoldDeep} strokeWidth="5" strokeLinecap="round" />

      <g id="st-pk2-upper">
        {/* back arm */}
        <path d="M-6 -218 Q-34 -176 -18 -140" stroke={C.skinC} strokeWidth="18" fill="none" strokeLinecap="round" />
        {/* shirt, with a towel over the shoulder */}
        <path d="M-31 -236 q32 -14 64 0 l7 106 q-38 12 -78 0Z" fill="#5aa9d6" />
        <path d="M-31 -236 q32 -14 64 0 l2 26 q-34 -12 -68 0Z" fill="#7dbfe4" />
        <path d="M-30 -238 q12 -7 24 -3 l-4 82 h-22Z" fill={C.roseDeep} />
        <path d="M-31 -176 h23 M-31 -166 h22" stroke={C.jasmine} strokeWidth="3" opacity="0.8" />
        {/* neck, head, moustache */}
        <rect x="-7" y="-250" width="16" height="20" rx="6" fill={C.skinB} />
        <circle cx="4" cy="-268" r="26" fill={C.skinB} />
        <path d="M14 -260 q10 -6 18 2" stroke={C.hair} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M-22 -262 a26 26 0 0 1 6 -22 q-4 14 0 30Z" fill={C.hair} />
        {/* headcloth */}
        <path d="M-24 -276 q4 -30 30 -32 q26 2 28 26 q-30 -12 -58 6Z" fill={C.jasmine} />
        <path d="M-22 -284 q30 -16 54 -2" stroke={C.roseDeep} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M-24 -276 q-16 6 -18 26 q12 -6 20 -18Z" fill={C.jasmine} />

        <g id="st-pk2-arm">
          <path d="M12 -220 L12 -126" stroke={C.skinB} strokeWidth="18" strokeLinecap="round" />
          <path d="M12 -222 L12 -192" stroke="#7dbfe4" strokeWidth="22" strokeLinecap="round" />
          <Held id="st-pk2-held" kind="marigold" color={C.marigold} />
          {/* a small sickle */}
          <path d="M14 -116 q26 4 28 -22" stroke="#aab7bd" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="12" cy="-124" r="11" fill={C.skinB} />
        </g>
      </g>
    </g>
  );
}

/**
 * A young picker in a langa and davani, working towards the lead from the
 * other side (the group is mirrored, so she faces left). Her basket rides on
 * her hip.
 */
function LangaPicker() {
  return (
    <g transform="translate(1318 708) scale(-0.88 0.88)">
      <g id="st-pk3-t2">
        <Stem x={120} y={14} h={90} kind="daisy" color={C.jasmine} r={14} lean={3} />
      </g>
      <g id="st-pk3-t1">
        <Stem x={105} y={14} h={84} kind="rose" color={C.lotus} r={15} lean={-3} />
      </g>
      <ellipse cx="4" cy="2" rx="66" ry="9" fill={C.ink} opacity="0.18" />

      {/* feet, then the langa with its border */}
      <rect x="-28" y="-10" width="32" height="12" rx="6" fill={C.ink} />
      <rect x="8" y="-10" width="32" height="12" rx="6" fill={C.ink} />
      <path d="M-27 -138 h54 l24 126 q-51 12 -102 0Z" fill={C.marigold} />
      <path d="M-47 -34 q49 12 98 0 l3 22 q-51 12 -102 0Z" fill={C.teal} />
      <path d="M-45 -40 q47 12 94 0" stroke={C.jasmine} strokeWidth="3" fill="none" opacity="0.85" />

      <g id="st-pk3-upper">
        {/* back arm, round the basket */}
        <path d="M-6 -218 Q-30 -170 18 -150" stroke={C.skinA} strokeWidth="17" fill="none" strokeLinecap="round" />
        {/* blouse and davani */}
        <path d="M-30 -236 q31 -14 62 0 l6 104 q-37 12 -74 0Z" fill={C.lilacDeep} />
        <path d="M32 -234 L-36 -146 L-36 -126 L-12 -124 L36 -196Z" fill={C.lotusPale} />
        <path d="M32 -234 L-36 -146" stroke={C.lotus} strokeWidth="5" strokeLinecap="round" />
        {/* a plait down her back, strung with jasmine */}
        <path d="M-20 -262 Q-40 -220 -34 -160" stroke={C.hair} strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M-24 -252 q-8 10 -10 22" stroke={C.jasmine} strokeWidth="7" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
        {/* neck and head */}
        <rect x="-7" y="-250" width="16" height="20" rx="6" fill={C.skinA} />
        <circle cx="4" cy="-268" r="25" fill={C.skinA} />
        <path d="M-22 -266 a26 26 0 0 1 44 -18 q-30 -2 -40 28Z" fill={C.hair} />
        <circle cx="-17" cy="-282" r="7" fill={C.lotus} />
        <circle cx="-17" cy="-282" r="2.5" fill={C.marigold} />

        {/* the basket on her hip */}
        <g transform="translate(26 -134)">
          <g id="st-pk3-bk-1" transform="translate(-14 -14)">
            <Head kind="rose" color={C.lotus} r={13} />
          </g>
          <g id="st-pk3-bk-2" transform="translate(13 -17)">
            <Head kind="daisy" color={C.jasmine} r={13} />
          </g>
          <path d="M-42 -6 h84 q-6 44 -42 44 q-36 0 -42 -44Z" fill={C.kraftLight} />
          <path d="M-36 8 h72 M-28 22 h56" stroke={C.kraftDark} strokeWidth="4" opacity="0.55" />
          <rect x="-45" y="-10" width="90" height="9" rx="4.5" fill={C.kraft} />
        </g>

        <g id="st-pk3-arm">
          <path d="M12 -220 L12 -126" stroke={C.skinA} strokeWidth="17" strokeLinecap="round" />
          <path d="M12 -222 L12 -196" stroke={C.lilacDeep} strokeWidth="21" strokeLinecap="round" />
          <path d="M3 -146 h18 M3 -139 h18" stroke={C.marigold} strokeWidth="3.5" strokeLinecap="round" />
          <Held id="st-pk3-held-1" kind="rose" color={C.lotus} />
          <Held id="st-pk3-held-2" kind="daisy" color={C.jasmine} />
          <circle cx="12" cy="-124" r="10.5" fill={C.skinA} />
        </g>
      </g>
    </g>
  );
}

export function ExtraPickers() {
  return (
    <g>
      {EXTRA_PICKERS.left && <MarigoldCutter />}
      {EXTRA_PICKERS.right && <LangaPicker />}
    </g>
  );
}
