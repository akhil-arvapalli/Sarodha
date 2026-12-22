import { C, Head, Pot } from "./parts";

/** Pavement and road shared by the studio, the city and the house. */
export function Street() {
  const dashes = [];
  for (let x = 2320; x < 8000; x += 150) {
    dashes.push(<rect key={x} x={x} y={792} width="70" height="7" rx="3.5" fill={C.marigold} opacity="0.85" />);
  }
  return (
    <g>
      <rect x="2060" y="688" width="5940" height="48" fill={C.pave} />
      <rect x="2060" y="730" width="5940" height="8" fill={C.paveDark} />
      <rect x="2060" y="738" width="5940" height="130" fill={C.road} />
      {dashes}
      <rect x="2060" y="862" width="5940" height="38" fill={C.paveDark} />
    </g>
  );
}

function Bucket({ x, y, colors, kind }: { x: number; y: number; colors: string[]; kind: "rose" | "tulip" | "marigold" | "daisy" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {colors.map((c, i) => {
        const dx = (i - (colors.length - 1) / 2) * 17;
        const up = 78 + (i % 2) * 14;
        return (
          <g key={i}>
            <path d={`M${dx * 0.4} -40 L${dx} ${-up}`} stroke={C.leafMid} strokeWidth="3.5" strokeLinecap="round" />
            <g transform={`translate(${dx} ${-up})`}>
              <Head kind={kind} color={c} r={12} />
            </g>
          </g>
        );
      })}
      <path d="M-26 -46 h52 l-6 46 h-40Z" fill="#8fa3ad" />
      <rect x="-29" y="-50" width="58" height="8" rx="4" fill="#b4c4cc" />
    </g>
  );
}

/** The studio: an open shopfront at x 2350 → 3250. */
export function SceneStudio() {
  const stripes = [];
  for (let i = 0; i < 12; i++) {
    stripes.push(
      <path
        key={i}
        d={`M${2372 + i * 72} 318 h72 l10 70 q-41 26 -82 0Z`}
        fill={i % 2 ? C.jasmine : C.lotus}
      />
    );
  }
  return (
    <g>
      {/* side walls and the room behind */}
      <rect x="2380" y="300" width="860" height="390" fill="#f6dfb4" />
      <rect x="2420" y="388" width="780" height="302" fill="#3c2f4f" />
      <rect x="2420" y="388" width="780" height="302" fill={C.ink} opacity="0.35" />

      {/* back shelves with jars and buckets */}
      <rect x="2450" y="470" width="300" height="8" fill={C.kraft} />
      <rect x="2880" y="470" width="290" height="8" fill={C.kraft} />
      <Bucket x={2500} y={470} colors={[C.blush, C.rose, C.blush]} kind="tulip" />
      <Bucket x={2590} y={470} colors={[C.jasmine, C.jasmine, C.jasmine]} kind="daisy" />
      <Bucket x={2690} y={470} colors={[C.marigold, C.marigoldDeep, C.marigold]} kind="marigold" />
      <Bucket x={2930} y={470} colors={[C.lilac, C.lilacDeep, C.lilac]} kind="tulip" />
      <Bucket x={3030} y={470} colors={[C.rose, C.roseDeep, C.rose]} kind="rose" />
      <Bucket x={3120} y={470} colors={[C.jasmine, C.blush, C.jasmine]} kind="rose" />

      {/* ribbon spools and a roll of kraft on the wall */}
      <g transform="translate(2472 540)">
        <rect x="0" y="0" width="150" height="6" fill={C.kraftDark} />
        <circle cx="26" cy="22" r="17" fill={C.rose} />
        <circle cx="72" cy="22" r="17" fill={C.marigold} />
        <circle cx="118" cy="22" r="17" fill={C.jasmine} />
        <circle cx="26" cy="22" r="6" fill={C.ink} opacity="0.4" />
        <circle cx="72" cy="22" r="6" fill={C.ink} opacity="0.4" />
        <circle cx="118" cy="22" r="6" fill={C.ink} opacity="0.4" />
      </g>
      <g transform="translate(3040 540)">
        <rect x="0" y="0" width="120" height="26" rx="13" fill={C.kraft} />
        <rect x="76" y="20" width="40" height="70" fill={C.kraftLight} />
      </g>

      {/* hanging lamp */}
      <path d="M2800 388 v52" stroke={C.kraftLight} strokeWidth="3" />
      <path d="M2768 462 q32 -44 64 0Z" fill={C.marigold} />
      <circle cx="2800" cy="466" r="8" fill={C.jasmine} />
      <path d="M2700 690 L2772 470 h56 L2900 690Z" fill={C.marigold} opacity="0.1" />

      {/* signboard and awning */}
      <rect x="2560" y="232" width="480" height="78" rx="12" fill={C.ink} />
      <text x="2800" y="290" textAnchor="middle" fontSize="56" fill={C.lotusPale} className="font-wordmark">
        Sarodha
      </text>
      <rect x="2360" y="300" width="900" height="22" fill={C.roseDeep} />
      {stripes}

      {/* pavement display to the left of the bench */}
      <Bucket x={2440} y={694} colors={[C.rose, C.roseDeep, C.rose, C.blush]} kind="rose" />
      <Bucket x={2518} y={702} colors={[C.marigold, C.marigoldDeep, C.marigold]} kind="marigold" />
      <Pot x={3190} y={700} s={0.9} bloom={C.blush} />

      {/* chalkboard */}
      <g transform="translate(2330 700)">
        <path d="M-40 0 L-28 -120 h56 L40 0 h-10 L20 -104 h-40 L-30 0Z" fill="#6b4a36" />
        <rect x="-25" y="-112" width="50" height="78" fill={C.leafDark} />
        <text x="0" y="-84" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.jasmine} className="font-sans">
          tied
        </text>
        <text x="0" y="-64" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.jasmine} className="font-sans">
          today
        </text>
        <circle cx="0" cy="-46" r="5" fill={C.marigold} />
      </g>
    </g>
  );
}

/** The work bench. Drawn over the florist so she stands behind it. */
export function StudioBench() {
  return (
    <g>
      <rect x="2610" y="594" width="380" height="20" rx="6" fill={C.kraftLight} />
      <rect x="2624" y="614" width="352" height="84" fill={C.kraft} />
      <rect x="2624" y="614" width="352" height="10" fill={C.kraftDark} opacity="0.5" />
      <rect x="2664" y="640" width="110" height="34" rx="6" fill={C.kraftDark} opacity="0.55" />
      <circle cx="2719" cy="657" r="5" fill={C.kraftLight} />
      {/* scissors and twine on the bench */}
      <circle cx="2934" cy="582" r="14" fill={C.kraftLight} />
      <circle cx="2934" cy="582" r="5" fill={C.kraftDark} />
      <path d="M2640 590 l34 -10 M2640 584 l34 8" stroke="#8fa3ad" strokeWidth="4" strokeLinecap="round" />
      <circle cx="2637" cy="591" r="6" fill="none" stroke={C.rose} strokeWidth="3" />
      <circle cx="2637" cy="582" r="6" fill="none" stroke={C.rose} strokeWidth="3" />
    </g>
  );
}
