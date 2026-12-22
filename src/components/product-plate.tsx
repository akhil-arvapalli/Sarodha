/**
 * A flat tone block with the product name set in the display serif.
 *
 * Used when the studio has not photographed a product yet. No icon, no
 * illustration: a missing photo should read as a deliberate plate, not a
 * broken card. The tone is picked deterministically from the product id so a
 * grid of plates still looks ordered.
 */

const TONES = ["#fbd5df", "#ffe7b0", "#d5ebcb", "#e1d7f8", "#cde8f0"];

export function toneFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 9973;
  }
  return TONES[hash % TONES.length];
}

export function ProductPlate({
  name,
  id,
  className = "",
}: {
  name: string;
  id: string;
  className?: string;
}) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center px-6 text-center ${className}`}
      style={{ background: toneFor(id) }}
    >
      <span className="font-display text-subtitle leading-snug text-ink">
        {name}
      </span>
    </div>
  );
}
