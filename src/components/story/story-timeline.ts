import { gsap } from "gsap";

/**
 * The choreography, on a 0 → 100 clock that the scroll position scrubs.
 *
 *   0–22   field    two stems are cut and dropped in the basket
 *  22–36   flight   the bunch travels to the studio bench
 *  36–50   studio   kraft, two folds, a bow
 *  50–56   handoff  bouquet goes into the scooter crate
 *  56–84   ride     through Bengaluru
 *  84–100  door     the door opens and the bouquet is handed over
 *
 * `cam.x` is the world x the camera follows and `cam.lead` how far it looks
 * ahead of that; `cam.end` eases in at the door. `ride.x` is the scooter.
 */

export const CHAPTERS = [
  { from: 0, to: 33 },
  { from: 33, to: 53 },
  { from: 53, to: 84 },
  { from: 84, to: 100 },
] as const;

const ROAD_Y = 800;
const WHEEL_CIRC = 2 * Math.PI * 40;

export function buildStory(
  tl: gsap.core.Timeline,
  q: (sel: string) => Element[],
  cam: { x: number; lead: number; end: number },
  ride: { x: number },
) {
  const one = (sel: string) => q(sel)[0];
  const wrap = (name: string) => one(`#st-bq [data-wrap="${name}"]`);

  // ---------- starting poses ----------
  gsap.set(q("#st-picker-held-1, #st-picker-held-2, #st-bk-1, #st-bk-2, #st-bk-3"), {
    scale: 0,
    transformOrigin: "50% 50%",
  });
  // The bouquet is two groups: the outer one only travels, the inner one only
  // scales and tilts about the grip (its local 0,0).
  gsap.set(one("#st-bq"), { x: 926, y: 566 });
  gsap.set(one("#st-bq-in"), { scale: 0 });
  // Percent origins, not svgOrigin: GSAP resolves an svgOrigin through the
  // element's matrix, and a scale of 0 has no inverse.
  gsap.set(wrap("back"), { scale: 0, transformOrigin: "50% 100%" });
  gsap.set(wrap("left"), { scale: 0, transformOrigin: "85% 100%" });
  gsap.set(wrap("right"), { scale: 0, transformOrigin: "15% 100%" });
  gsap.set(wrap("bow"), { scale: 0, transformOrigin: "50% 30%" });
  gsap.set(q("#st-bq-crate, #st-bq-customer, #st-customer"), { autoAlpha: 0 });
  gsap.set(q(".st-spark"), { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(q(".st-petal, .st-heart"), { autoAlpha: 0 });
  gsap.set(one("#st-scooter"), { x: ride.x, y: ROAD_Y });

  // ---------- field: two cuts ----------
  const upper = one("#st-picker-upper");
  const arm = one("#st-picker-arm");
  const hip = { svgOrigin: "0 -130" };
  const shoulder = { svgOrigin: "12 -220" };

  tl.fromTo(cam, { x: 780 }, { x: 960, duration: 8, ease: "power1.out" }, 0);

  const cut = (at: number, n: 1 | 2) => {
    tl.to(upper, { rotation: 65, ...hip, duration: 3, ease: "power2.inOut" }, at)
      .to(arm, { rotation: -80, ...shoulder, duration: 3, ease: "power2.inOut" }, at)
      // snip: the stem leaves the ground and is in her hand
      .to(one(`#st-target-${n}`), { scaleY: 0, autoAlpha: 0, svgOrigin: "1008 724", duration: 0.5, ease: "power2.in" }, at + 3)
      .to(one(`#st-picker-held-${n}`), { scale: 1, duration: 0.5, ease: "back.out(2)" }, at + 3)
      .to(upper, { rotation: 0, ...hip, duration: 2.6, ease: "power2.inOut" }, at + 3.6)
      .to(arm, { rotation: -112, ...shoulder, duration: 2.6, ease: "power2.inOut" }, at + 3.6)
      // into the basket
      .to(arm, { rotation: 10, ...shoulder, duration: 1.8, ease: "power2.inOut" }, at + 6.4)
      .to(one(`#st-picker-held-${n}`), { scale: 0, duration: 0.4 }, at + 7.9)
      .to(one(`#st-bk-${n}`), { scale: 1, duration: 0.6, ease: "back.out(2.4)" }, at + 7.9);
  };
  cut(2, 1);
  cut(11, 2);
  tl.to(one("#st-bk-3"), { scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 19.4);

  // ---------- flight to the studio ----------
  const bq = one("#st-bq");
  const bqIn = one("#st-bq-in");
  tl.to(q("#st-bk-1, #st-bk-2, #st-bk-3"), { scale: 0, duration: 0.8 }, 21.2)
    .to(bqIn, { scale: 1, duration: 1.2, ease: "back.out(1.6)" }, 21.2)
    .to(arm, { rotation: -60, ...shoulder, duration: 1.6, ease: "power2.out" }, 21.4)
    .to(
      bq,
      {
        keyframes: {
          "0%": { x: 926, y: 566 },
          "22%": { x: 1320, y: 330, ease: "sine.out" },
          "45%": { x: 1800, y: 470, ease: "sine.inOut" },
          "70%": { x: 2330, y: 300, ease: "sine.inOut" },
          "100%": { x: 2800, y: 548, ease: "sine.in" },
        },
        duration: 13.5,
        ease: "none",
      },
      22.5,
    )
    .to(bqIn, { rotation: 14, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: 3 }, 22.5)
    // on wide screens the studio sits right of the caption card
    .to(cam, { x: 2800, lead: -170, duration: 13.5, ease: "power1.inOut" }, 22.5)
    .to(arm, { rotation: 0, ...shoulder, duration: 2 }, 24);

  // ---------- studio: wrap and tie ----------
  const armL = one("#st-fl-arm-l");
  const armR = one("#st-fl-arm-r");
  const sl = { svgOrigin: "-38 -214" };
  const sr = { svgOrigin: "38 -214" };
  tl.to(wrap("back"), { scale: 1, duration: 2.2, ease: "back.out(1.4)" }, 37)
    .to(armL, { rotation: 16, ...sl, duration: 1.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 37)
    .to(armR, { rotation: -16, ...sr, duration: 1.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 37)
    .to(wrap("left"), { scale: 1, duration: 2, ease: "power3.out" }, 40.2)
    .to(armL, { rotation: -14, ...sl, duration: 1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 40.2)
    .to(wrap("right"), { scale: 1, duration: 2, ease: "power3.out" }, 42.8)
    .to(armR, { rotation: 14, ...sr, duration: 1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 42.8)
    .to(wrap("bow"), { scale: 1, duration: 1.6, ease: "back.out(3)" }, 45.4)
    .to(q(".st-spark"), { scale: 1, rotation: 90, duration: 1.4, stagger: 0.25, ease: "back.out(2)" }, 46)
    .to(bqIn, { scale: 1.08, duration: 0.9, yoyo: true, repeat: 1, ease: "power2.out" }, 45.6)
    .to(bq, { y: 506, duration: 1.6, ease: "power2.out" }, 46.2)
    .to(q(".st-spark"), { scale: 0, duration: 1, stagger: 0.15 }, 48.6);

  // ---------- handoff to the scooter ----------
  const crateX = ride.x - 126;
  const crateY = ROAD_Y - 204;
  tl.to(
    bq,
    {
      keyframes: {
        "0%": { x: 2800, y: 506 },
        "50%": { x: 3080, y: 330, ease: "sine.out" },
        "100%": { x: crateX, y: crateY, ease: "sine.in" },
      },
      duration: 5.4,
      ease: "none",
    },
    50,
  )
    .to(bqIn, { scale: 0.8, duration: 5.4, ease: "sine.inOut" }, 50)
    .to(cam, { x: ride.x, lead: 40, duration: 5.6, ease: "power1.inOut" }, 50)
    .set(one("#st-bq-crate"), { autoAlpha: 1 }, 55.4)
    .set(bq, { autoAlpha: 0 }, 55.4)
    .to(one("#st-scooter"), { y: ROAD_Y + 7, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.out" }, 55.4);

  // ---------- the ride ----------
  const startX = ride.x;
  const endX = 6640;
  const scooter = one("#st-scooter");
  const wheels = q("#st-wheel-r, #st-wheel-f");
  tl.to(
    ride,
    {
      x: endX,
      duration: 27.5,
      ease: "power1.inOut",
      onUpdate: () => {
        gsap.set(scooter, { x: ride.x });
        gsap.set(wheels, { rotation: ((ride.x - startX) / WHEEL_CIRC) * 360, transformOrigin: "50% 50%" });
        cam.x = ride.x;
        cam.lead = 40 + ((ride.x - startX) / (endX - startX)) * 100;
      },
    },
    56.5,
  )
    .to(scooter, { rotation: -1.8, svgOrigin: "0 -40", duration: 3, ease: "power2.out" }, 56.8)
    .to(scooter, { rotation: 0, svgOrigin: "0 -40", duration: 3.5, ease: "power2.inOut" }, 80.5)
    .to(scooter, { y: ROAD_Y - 5, duration: 0.9, yoyo: true, repeat: 27, ease: "sine.inOut" }, 57.5);

  // ---------- the door ----------
  const customer = one("#st-customer");
  const cuArm = one("#st-cu-arm");
  const cs = { svgOrigin: "-30 -220" };
  tl.to(cam, { end: 1, duration: 3, ease: "power1.inOut" }, 83.6);
  tl.to(one("#st-door"), { scaleX: 0.1, svgOrigin: "6954 550", duration: 2.4, ease: "power2.inOut" }, 84.5)
    .to(customer, { autoAlpha: 1, duration: 0.8 }, 84.8)
    .to(customer, { x: 6846, y: 702, duration: 2.6, ease: "power1.inOut" }, 86.4)
    .to(one("#st-customer-body"), { y: -7, duration: 0.65, yoyo: true, repeat: 3, ease: "sine.inOut" }, 86.4)
    .to(cuArm, { rotation: 74, ...cs, duration: 2, ease: "power2.out" }, 87.4)
    .to(one("#st-rider-arm"), { rotation: -62, svgOrigin: "-22 -222", duration: 1.6, ease: "back.out(1.6)" }, 86)
    // the bouquet leaves the crate
    .set(one("#st-bq-crate"), { autoAlpha: 0 }, 88.6)
    .set(bq, { autoAlpha: 1, x: endX - 126, y: crateY }, 88.6)
    .to(
      bq,
      {
        keyframes: {
          "50%": { x: 6660, y: 330, ease: "sine.out" },
          "100%": { x: 6788, y: 526, ease: "sine.in" },
        },
        duration: 4.4,
        ease: "none",
      },
      88.6,
    )
    .to(bqIn, { rotation: -14, scale: 0.9, duration: 4.4, ease: "sine.inOut" }, 88.6)
    .set(bq, { autoAlpha: 0 }, 93)
    .set(one("#st-bq-customer"), { autoAlpha: 1 }, 93)
    .to(one("#st-bq-customer"), { scale: 1.12, transformOrigin: "50% 60%", duration: 1.2, yoyo: true, repeat: 1, ease: "power2.out" }, 93.2)
    .to(cuArm, { rotation: 52, ...cs, duration: 1, ease: "back.out(2)" }, 93)
    .to(one("#st-customer-body"), { y: -16, duration: 0.7, yoyo: true, repeat: 1, ease: "power2.out" }, 93)
    .to(one("#st-rider-arm"), { rotation: -84, svgOrigin: "-22 -222", duration: 0.7, yoyo: true, repeat: 5, ease: "sine.inOut" }, 93);

  // petals and hearts
  q(".st-petal").forEach((el, i) => {
    const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.3;
    const d = 120 + (i % 5) * 34;
    tl.fromTo(
      el,
      { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 0.4 },
      {
        x: Math.cos(a) * d,
        y: Math.sin(a) * d * 0.8 + 60,
        rotation: 200 + i * 40,
        scale: 1.2,
        duration: 5.5,
        ease: "power2.out",
        immediateRender: false,
      },
      93,
    ).to(el, { autoAlpha: 0, duration: 1.4 }, 98.4);
  });
  q(".st-heart").forEach((el, i) => {
    tl.fromTo(
      el,
      { autoAlpha: 1, x: (i - 1) * 46, y: -20, scale: 0 },
      { y: -170 - i * 34, scale: 1.5, duration: 5, ease: "power1.out", immediateRender: false },
      93.4 + i * 0.5,
    );
  });

  // pad the timeline out to exactly 100
  tl.to({}, { duration: 0.01 }, 99.99);
}

/**
 * Things that happen around the bouquet rather than to it: the Metro crosses
 * overhead during the ride, and the trumpet trees let go of their flowers as
 * the scooter comes through.
 */
export function buildAmbient(tl: gsap.core.Timeline, q: (sel: string) => Element[]) {
  const metro = q("#st-metro")[0];
  if (metro) tl.fromTo(metro, { x: 4530 }, { x: 5200, duration: 27 }, 56);

  gsap.set(q(".st-fall"), { autoAlpha: 0 });
  q(".st-fall").forEach((el, i) => {
    const x = Number((el as SVGElement).dataset.x);
    const at = 56.5 + ((x - 3420) / 3220) * 27.5 - 5 + (i % 5) * 0.9;
    tl.fromTo(
      el,
      { autoAlpha: 1, x: 0, y: 0, rotation: 0 },
      {
        x: 40 + (i % 4) * 22,
        y: 250 + (i % 3) * 18,
        rotation: 220 + i * 37,
        duration: 7,
        ease: "sine.in",
        immediateRender: false,
      },
      at,
    ).to(el, { autoAlpha: 0, duration: 0.8 }, at + 6.4);
  });
}
