import { C, Cloud } from "./parts";

const STONE = "#8d6a9c";
const STONE_LIGHT = "#b79aba";

/** Vidhana Soudha, reduced to its outline: colonnade, corner domes, the big dome. */
function VidhanaSoudha({ x }: { x: number }) {
  const columns = [];
  for (let i = 0; i < 12; i++) columns.push(<rect key={i} x={-116 + i * 20} y="-112" width="9" height="100" fill={STONE_LIGHT} />);
  return (
    <g transform={`translate(${x} 700)`} fill={STONE} opacity="0.9">
      <rect x="-250" y="-124" width="500" height="124" />
      <rect x="-214" y="-166" width="428" height="46" />
      <rect x="-132" y="-124" width="264" height="124" fill="#7a5a8a" />
      {columns}
      <path d="M-150 -124 h300 l-18 -22 h-264Z" />
      {/* corner domes */}
      {[-186, 186].map((dx) => (
        <g key={dx} transform={`translate(${dx} -166)`}>
          <rect x="-24" y="-30" width="48" height="30" />
          <path d="M-28 -30 q28 -50 56 0Z" />
          <rect x="-1.5" y="-70" width="3" height="18" />
        </g>
      ))}
      {/* the central dome on its drum */}
      <rect x="-56" y="-232" width="112" height="70" />
      {[-44, -22, 0, 22].map((dx) => (
        <rect key={dx} x={dx} y="-222" width="12" height="50" fill={STONE_LIGHT} />
      ))}
      <path d="M-66 -232 q66 -118 132 0Z" />
      <rect x="-2" y="-318" width="4" height="34" />
      <circle cy="-322" r="6" />
    </g>
  );
}

/** The Lalbagh Glass House: one long vault with a wing either side. */
function GlassHouse({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 700)`} opacity="0.85">
      <path d="M-190 0 v-46 a52 52 0 0 1 104 0 v46Z" fill="#9fd0c9" />
      <path d="M86 0 v-46 a52 52 0 0 1 104 0 v46Z" fill="#9fd0c9" />
      <path d="M-90 0 v-70 a90 90 0 0 1 180 0 v70Z" fill="#b9e2da" />
      <path d="M-90 -70 h180 M-190 -46 h100 M90 -46 h100" stroke="#fff" strokeWidth="4" opacity="0.7" />
      {[-60, -30, 0, 30, 60].map((dx) => (
        <path key={dx} d={`M${dx} 0 V${-150 + Math.abs(dx) * 0.5}`} stroke="#fff" strokeWidth="3" opacity="0.55" />
      ))}
      <rect x="-2" y="-186" width="4" height="26" fill="#7fb8b0" />
    </g>
  );
}

/**
 * The far layer: Nandi Hills behind the farms, then Bengaluru's skyline.
 * Its own coordinate space (0 → 4400); it moves at about a third of the speed.
 */
export function SceneFar() {
  return (
    <g>
      {/* Nandi Hills: one granite shoulder, steep on its far side */}
      <path d="M560 720 Q840 300 1190 318 Q1420 330 1560 520 Q1700 650 2040 700 V900 H560Z" fill="#c890b4" opacity="0.7" />
      <path d="M900 420 Q1040 330 1190 318 Q1330 326 1440 420 Q1300 372 1180 372 Q1040 374 900 420Z" fill="#fff" opacity="0.16" />
      {/* nearer ridges */}
      <path d="M0 650 Q320 500 640 580 T1180 560 T1720 610 T2240 650 V900 H0Z" fill="#9cc7a4" opacity="0.8" />
      <path d="M0 668 Q420 580 800 632 T1500 612 T2320 668 V900 H0Z" fill="#74b48e" opacity="0.85" />

      <Cloud x={520} y={230} s={1.1} fill="#fff0f3" />
      <Cloud x={1640} y={170} s={0.8} fill="#fff0f3" />
      <Cloud x={2140} y={280} s={1} />
      <Cloud x={2900} y={190} s={1.3} />
      <Cloud x={3700} y={260} s={0.9} />

      {/* towers */}
      <g fill="#9a86bd" opacity="0.55">
        <rect x="2060" y="470" width="110" height="230" />
        <rect x="2190" y="390" width="84" height="310" />
        <path d="M2190 390 l42 -44 l42 44Z" />
        <rect x="2880" y="430" width="96" height="270" />
        <rect x="3270" y="380" width="92" height="320" />
        <path d="M3270 380 q46 -50 92 0Z" />
        <rect x="3380" y="470" width="150" height="230" />
        <rect x="3550" y="420" width="100" height="280" />
        <rect x="3670" y="500" width="190" height="200" />
        <rect x="3880" y="440" width="110" height="260" />
        <rect x="4010" y="520" width="390" height="180" />
      </g>
      <g fill="#fff" opacity="0.22">
        {[2206, 2228, 2250].map((x) => [420, 470, 520, 570, 620].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="10" height="24" />))}
        {[3286, 3312, 3338].map((x) => [410, 460, 510, 560, 610].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="10" height="24" />))}
      </g>

      <VidhanaSoudha x={2560} />
      <GlassHouse x={3080} />

      {/* rain trees along the skyline's foot */}
      <g fill="#6aa98a" opacity="0.8">
        {[2010, 2300, 2360, 2840, 2900, 3320, 3440, 3760, 3900].map((x, i) => (
          <circle key={x} cx={x} cy={690 - (i % 2) * 8} r={34 + (i % 3) * 8} />
        ))}
      </g>

      {/* birds */}
      <g stroke={C.ink} strokeOpacity="0.4" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M1380 250 q14 -14 24 0 q10 -14 24 0" />
        <path d="M1450 216 q10 -10 18 0 q8 -10 18 0" />
        <path d="M2260 330 q14 -14 24 0 q10 -14 24 0" />
        <path d="M2330 296 q10 -10 18 0 q8 -10 18 0" />
        <path d="M3300 330 q12 -12 22 0 q10 -12 22 0" />
      </g>
    </g>
  );
}
