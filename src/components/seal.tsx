import type { CSSProperties } from "react";

/**
 * A round sticker with words turning around its rim and a flower in the
 * middle, like the seal a florist presses onto the wrap.
 *
 * The letters are placed once, each rotated to its spot on the circle, and
 * the ring is turned by a CSS animation (`.seal-spin` in globals.css). That
 * runs on the graphics card and costs the page nothing. The earlier version
 * used the React Bits CircularText, which re-set the rotation from script on
 * every frame: measured at about 5% of the processor with the page sitting
 * still, 20% on a slow machine, for a decoration. With reduced motion the
 * ring simply does not turn.
 */
export function Seal({
  text,
  size = 112,
  className = "",
}: {
  text: string;
  size?: number;
  className?: string;
}) {
  // the phrase twice round the rim; it should end with its own separator
  const letters = Array.from(text.repeat(2));
  const step = 360 / letters.length;
  const fontSize = Math.round(size / 10);

  return (
    <div
      className={`relative rounded-full border-[1.5px] border-ink bg-marigold shadow-[0_4px_0_0_var(--color-ink)] ${className}`}
      style={{ width: size, height: size }}
    >
      <div className="seal-spin absolute inset-0" aria-hidden>
        {letters.map((letter, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-0 block h-1/2 w-[1em] origin-bottom text-center font-bold leading-none text-ink"
            style={
              {
                fontSize,
                paddingTop: size * 0.065,
                transform: `translateX(-50%) rotate(${step * i}deg)`,
              } as CSSProperties
            }
          >
            {letter}
          </span>
        ))}
      </div>
      <svg viewBox="-12 -12 24 24" className="absolute inset-0 m-auto h-[34%] w-[34%]" aria-hidden>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy="-6.2" rx="3.6" ry="5.6" fill="var(--color-accent)" transform={`rotate(${a})`} />
        ))}
        <circle r="3" fill="var(--color-jasmine)" />
      </svg>
    </div>
  );
}
