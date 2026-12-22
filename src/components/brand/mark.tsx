/**
 * The Sarodha mark, redrawn as plain SVG from the logo: a lotus in line with
 * a veena standing in it. The lotus base sits at 0,0; the mark spans
 * x −420 → 420, y −350 → 160.
 *
 * Every petal is its own element, mirrored for the right-hand side, so the
 * flower can be opened one petal at a time (see `.mark-bloom` in globals.css
 * and the opening of the home page story).
 */

export const MARK_VIEWBOX = "-420 -350 840 510";

/** Left-hand petals, inside to outside. Each is a calligraphic crescent. */
const PETALS = [
  {
    name: "heart",
    d: "M0 -330 C-50 -250 -92 -170 -84 -105 C-78 -62 -52 -44 -18 -38 C-46 -54 -63 -74 -65 -110 C-68 -172 -34 -250 0 -330Z",
  },
  {
    name: "inner",
    d: "M-131 -338 C-180 -262 -186 -150 -96 -70 C-148 -152 -148 -246 -124 -318 C-100 -300 -74 -282 -50 -258 C-66 -292 -98 -320 -131 -338Z",
  },
  {
    name: "outer",
    d: "M-294 -262 C-292 -150 -184 -30 -18 -8 C-166 -52 -254 -150 -270 -238 C-240 -234 -200 -226 -166 -212 C-200 -236 -250 -254 -294 -262Z",
  },
  {
    name: "leaf",
    d: "M-403 -35 C-328 -8 -288 42 -200 60 C-122 74 -62 42 -14 14 C-72 32 -132 44 -196 36 C-260 26 -300 -8 -354 -30 C-318 -50 -280 -60 -232 -62 C-290 -78 -350 -66 -403 -35Z",
  },
] as const;

export function Lotus({ color = "currentColor" }: { color?: string }) {
  return (
    <g fill={color}>
      {[1, -1].map((side) => (
        <g key={side} transform={side === -1 ? "scale(-1 1)" : undefined}>
          {PETALS.map((p, i) => (
            // the group opens the petal on load; the path is left free for
            // the story to swing further out as the page scrolls
            <g key={p.name} className="mark-petal" style={{ ["--i" as string]: i }}>
              <path d={p.d} data-petal={p.name} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

/** The veena: neck, pegs, the upper gourd and the round body. */
export function Veena({ color = "#5a130e", hole = "#d9679a" }: { color?: string; hole?: string }) {
  const peg = (y: number, side: 1 | -1) => (
    <g key={`${y}${side}`}>
      <rect x={side === 1 ? 6 : -22} y={y - 2.5} width="16" height="5" rx="2" fill={color} />
      <circle cx={side * 24} cy={y} r="5.5" fill={color} />
    </g>
  );
  return (
    <g className="mark-veena">
      <g className="mark-veena-in">
      {/* upper gourd, behind the neck */}
      <circle cy="-133" r="36" fill={color} />
      <circle cy="-133" r="28" fill="none" stroke={hole} strokeWidth="2" opacity="0.7" />
      {/* neck */}
      <path d="M-7 -232 q7 -9 14 0 L9 24 H-9Z" fill={color} />
      <path d="M-2.5 -222 V14 M2.5 -222 V14" stroke={hole} strokeWidth="1.2" opacity="0.6" />
      {peg(-212, -1)}
      {peg(-198, 1)}
      {peg(-185, -1)}
      {peg(-170, 1)}
      {peg(-96, -1)}
      {peg(-74, -1)}
      {/* body */}
      <path d="M-11 6 C-16 32 -57 42 -57 92 A57 57 0 0 0 57 92 C57 42 16 32 11 6Z" fill={color} />
      <path
        d="M-8 16 C-12 38 -49 50 -49 92 A49 49 0 0 0 49 92 C49 50 12 38 8 16"
        fill="none"
        stroke={hole}
        strokeWidth="2"
        opacity="0.7"
      />
      <circle cy="74" r="19" fill={hole} />
      <rect x="-16" y="113" width="32" height="6" rx="2" fill={hole} />
      </g>
    </g>
  );
}

/** The whole mark. `bloom` plays the opening once when it first appears. */
export function SarodhaMark({
  className,
  lotus = "var(--color-accent)",
  veena = "#5a130e",
  hole = "var(--color-paper)",
  bloom = false,
  glow,
  title,
}: {
  className?: string;
  lotus?: string;
  veena?: string;
  hole?: string;
  bloom?: boolean;
  /** Colour of the soft rim behind the lotus, as in the logo. */
  glow?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={`${bloom ? "mark-bloom " : ""}${className ?? ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {glow && (
        <g stroke={glow} strokeWidth="9" strokeLinejoin="round" opacity="0.85">
          <Lotus color={glow} />
        </g>
      )}
      <Lotus color={lotus} />
      <Veena color={veena} hole={hole} />
    </svg>
  );
}
