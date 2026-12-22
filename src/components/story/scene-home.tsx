import { C, Tree, Tabebuia, Pot, Bush } from "./parts";

const BASE = 690;

/** The house at the end of the ride: x 6540 → 7320. Door opening at 6846–6954. */
export function SceneHome() {
  return (
    <g>
      {/* house body */}
      <rect x="6560" y="290" width="720" height="400" fill={C.jasmine} />
      <rect x="6560" y="650" width="720" height="40" fill="#f0d9a8" />
      <path d="M6530 294 h780 l-40 -60 h-700Z" fill={C.teal} />
      <rect x="6530" y="290" width="780" height="12" fill="#136067" />

      {/* upper windows */}
      {[6620, 7130].map((x) => (
        <g key={x}>
          <rect x={x} y="380" width="90" height="100" rx="6" fill="#2b3550" />
          <rect x={x + 42} y="380" width="6" height="100" fill={C.jasmine} />
          <rect x={x} y="426" width="90" height="6" fill={C.jasmine} />
          <rect x={x - 10} y="480" width="110" height="12" rx="4" fill={C.kraft} />
          <circle cx={x + 14} cy="472" r="12" fill={C.rose} />
          <circle cx={x + 44} cy="468" r="13" fill={C.leafBright} />
          <circle cx={x + 74} cy="472" r="12" fill={C.marigold} />
        </g>
      ))}

      {/* porch roof over the door */}
      <path d="M6800 392 h200 l24 -34 h-248Z" fill={C.roseDeep} />
      <rect x="6812" y="392" width="8" height="298" fill="#e9cf9c" />
      <rect x="6980" y="392" width="8" height="298" fill="#e9cf9c" />

      {/* door frame and the lit hallway behind the door */}
      <rect x="6836" y="400" width="128" height="290" rx="4" fill="#e9cf9c" />
      <rect x="6846" y="410" width="108" height="280" fill="#3c2f4f" />
      <path d="M6846 690 V500 q54 -70 108 0 V690Z" fill={C.marigold} opacity="0.28" />

      {/* marigold garland over the door */}
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        const x = 6838 + t * 124;
        const y = 404 + Math.sin(t * Math.PI) * 20;
        return <circle key={i} cx={Math.round(x)} cy={Math.round(y)} r="8" fill={i % 2 ? C.marigold : C.marigoldDeep} />;
      })}

      {/* mango leaves strung under the lintel */}
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={`M${6842 + i * 11.6} 410 q5 16 0 30 q-5 -14 0 -30Z`} fill={i % 2 ? C.leafMid : C.leafBright} />
      ))}

      {/* house number and lamp */}
      <rect x="7004" y="560" width="46" height="30" rx="6" fill={C.ink} />
      <text x="7027" y="582" textAnchor="middle" fontSize="19" fontWeight="700" fill={C.jasmine} className="font-sans">
        12
      </text>
      <path d="M6790 540 h18 v26 h-18Z" fill={C.marigold} />
      <rect x="6786" y="534" width="26" height="8" rx="3" fill={C.ink} />

      {/* ground-floor window with a grille */}
      <rect x="7090" y="540" width="140" height="100" rx="6" fill="#2b3550" />
      {[7118, 7146, 7174, 7202].map((x) => (
        <rect key={x} x={x} y="540" width="4" height="100" fill={C.jasmine} opacity="0.8" />
      ))}
      <rect x="6600" y="540" width="140" height="100" rx="6" fill="#2b3550" />
      <path d="M6600 640 v-60 q70 -50 140 0 v60Z" fill={C.marigold} opacity="0.25" />

      {/* step, mat, pots */}
      <rect x="6800" y="684" width="200" height="14" rx="4" fill="#e9cf9c" />
      <Pot x={6770} y={BASE + 4} s={0.95} bloom={C.rose} />
      <Pot x={7040} y={BASE + 4} s={0.8} plant={C.leafMid} bloom={C.jasmine} />
      <Bush x={7250} y={BASE} s={0.9} fill={C.leafMid} />

      {/* a kolam drawn on the pavement by the step */}
      <g transform="translate(6900 716) scale(1 0.32)" fill="none" stroke={C.jasmine} strokeWidth="5" opacity="0.95">
        <circle r="34" />
        <path d="M-34 0 Q0 -60 34 0 Q0 60 -34 0Z M0 -34 Q60 0 0 34 Q-60 0 0 -34Z" />
        <circle r="8" fill={C.rose} stroke="none" />
      </g>

      <Tabebuia x={7420} y={BASE} s={1.1} />
      <rect x="7500" y="590" width="500" height="100" fill={C.wall} />
      <rect x="7492" y="580" width="516" height="14" rx="5" fill="#e9cf9c" />
      <Tree x={7760} y={BASE} s={0.9} crown={C.leaf} />
    </g>
  );
}
