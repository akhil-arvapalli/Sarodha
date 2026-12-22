/**
 * Which flower a name is talking about, and in what colour. The cursor uses
 * this to bloom into the flower under it: a red rose over "Deep Red Rose
 * Hand-tie", a white tulip over "White Tulip Wrap", and a small wrapped
 * bouquet that gathers its flowers over a mixed bouquet.
 */

export type FlowerKind = "rose" | "tulip" | "daisy" | "marigold" | "bouquet";

export type Flower = { kind: FlowerKind; color: string };

// Checked in order. "Mixed" always means a gathered bouquet; after that a
// named flower wins ("Red Rose Bouquet" is roses); a bouquet that names no
// flower at all is the gathered bouquet again.
const KINDS: Array<[RegExp, FlowerKind]> = [
  [/mixed|assorted/i, "bouquet"],
  [/tulip|lily|lilies|orchid/i, "tulip"],
  [/gerbera|daisy|daisies|sunflower|chrysanth|aster/i, "daisy"],
  [/marigold|carnation|genda/i, "marigold"],
  [/rose/i, "rose"],
  [/bouquet/i, "bouquet"],
];

/** A colour a bouquet can be found by in the shop. */
export type Colour = { id: string; label: string; hex: string };

const COLOUR_WORDS: Array<[RegExp, Colour]> = [
  [/^(red|crimson|scarlet)$/i, { id: "red", label: "Red", hex: "#d42a41" }],
  [/^(pink|blush)$/i, { id: "pink", label: "Pink", hex: "#f58aa8" }],
  [/^(white|ivory|cream)$/i, { id: "white", label: "White", hex: "#fff8ec" }],
  [/^(yellow|gold|golden)$/i, { id: "yellow", label: "Yellow", hex: "#f9cf3a" }],
  [/^(orange|sunrise|sunset)$/i, { id: "orange", label: "Orange", hex: "#f7861d" }],
  [/^(purple|lilac|lavender|violet)$/i, { id: "purple", label: "Purple", hex: "#b9a4ea" }],
  [/^peach$/i, { id: "peach", label: "Peach", hex: "#f9b48a" }],
];

const COLORS: Array<[RegExp, string]> = COLOUR_WORDS.map(([re, c]) => [re, c.hex]);

/** The colour a name leads with ("Red and Yellow Roses" is red), or null. */
export function colourOf(name: string): Colour | null {
  for (const word of name.split(/[^a-zA-Z]+/)) {
    const hit = COLOUR_WORDS.find(([re]) => re.test(word));
    if (hit) return hit[1];
  }
  return null;
}

const DEFAULT_COLOR: Record<FlowerKind, string> = {
  rose: "#e03a63",
  tulip: "#f58aa8",
  daisy: "#fff8ec",
  marigold: "#f6b233",
  bouquet: "#e03a63",
};

/** The flower a name mentions, or null when it names none. */
export function flowerFor(name: string): Flower | null {
  const kind = KINDS.find(([re]) => re.test(name))?.[1];
  if (!kind) return null;
  // the first colour word in the name wins: "Red and Yellow Roses" is red
  for (const word of name.split(/[^a-zA-Z]+/)) {
    const hit = COLORS.find(([re]) => re.test(word));
    if (hit) return { kind, color: hit[1] };
  }
  return { kind, color: DEFAULT_COLOR[kind] };
}

/** For a bouquet: always some flower, a rose when the name gives no clue. */
export function bouquetFlower(name: string): Flower {
  return flowerFor(name) ?? { kind: "rose", color: DEFAULT_COLOR.rose };
}
