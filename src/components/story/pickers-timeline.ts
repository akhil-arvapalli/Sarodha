import { gsap } from "gsap";

type Q = (sel: string) => Element[];

/** Both extra pickers share the lead's skeleton: hip and shoulder pivots. */
const HIP = { svgOrigin: "0 -130" };
const SHOULDER = { svgOrigin: "12 -220" };

type Cut = { at: number; target: string; held: string; basket: string };

/**
 * One person's morning: for each cut they bend, take a stem, straighten and
 * put the flower in their basket. `drop` is where the arm swings to reach
 * the basket. Everything is an ordinary tween on the day timeline, so it
 * runs backwards when the page is scrolled up.
 */
function work(tl: gsap.core.Timeline, q: Q, who: string, cuts: Cut[], drop: number) {
  const one = (id: string) => q(`#${id}`)[0];
  const upper = one(`${who}-upper`);
  const arm = one(`${who}-arm`);
  if (!upper || !arm) return; // this person is switched off

  for (const c of cuts) {
    gsap.set([one(c.held), one(c.basket)], { scale: 0, transformOrigin: "50% 50%" });
  }
  for (const c of cuts) {
    tl.to(upper, { rotation: 62, ...HIP, duration: 2.2, ease: "power2.inOut" }, c.at)
      .to(arm, { rotation: -78, ...SHOULDER, duration: 2.2, ease: "power2.inOut" }, c.at)
      // the cut: the stem leaves the ground and is in the hand
      .to(one(c.target), { scaleY: 0, autoAlpha: 0, transformOrigin: "50% 100%", duration: 0.4, ease: "power2.in" }, c.at + 2.2)
      .to(one(c.held), { scale: 1, duration: 0.4, ease: "back.out(2)" }, c.at + 2.2)
      .to(upper, { rotation: 0, ...HIP, duration: 2, ease: "power2.inOut" }, c.at + 2.7)
      .to(arm, { rotation: drop, ...SHOULDER, duration: 2.4, ease: "power2.inOut" }, c.at + 2.7)
      // into the basket
      .to(one(c.held), { scale: 0, duration: 0.35 }, c.at + 5)
      .to(one(c.basket), { scale: 1, duration: 0.5, ease: "back.out(2.4)" }, c.at + 5)
      .to(arm, { rotation: 0, ...SHOULDER, duration: 1.1, ease: "power2.inOut" }, c.at + 5.5);
  }
}

/**
 * The two extra pickers (see actor-pickers.tsx). Their cuts fall between the
 * lead's (hers are at 2 and 11), so the three are never bent over at once.
 */
export function buildPickers(tl: gsap.core.Timeline, q: Q) {
  work(
    tl,
    q,
    "st-pk2",
    [
      { at: 0.4, target: "st-pk2-t1", held: "st-pk2-held", basket: "st-pk2-bk-1" },
      { at: 7.4, target: "st-pk2-t2", held: "st-pk2-held", basket: "st-pk2-bk-2" },
      { at: 14.4, target: "st-pk2-t3", held: "st-pk2-held", basket: "st-pk2-bk-3" },
    ],
    42,
  );
  work(
    tl,
    q,
    "st-pk3",
    [
      { at: 4.6, target: "st-pk3-t1", held: "st-pk3-held-1", basket: "st-pk3-bk-1" },
      { at: 12.6, target: "st-pk3-t2", held: "st-pk3-held-2", basket: "st-pk3-bk-2" },
    ],
    10,
  );
}
