"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { buildStory, buildAmbient, CHAPTERS } from "./story-timeline";
import { buildPickers } from "./pickers-timeline";
import { scrollToY } from "@/components/smooth-scroll";
import { Magnet } from "@/components/interactive/Magnet";
import { SarodhaMark } from "@/components/brand/mark";
import { storyBloom } from "@/lib/story-bloom";
import { storyRailBridge } from "@/lib/story-rail";
import { pluck } from "@/lib/veena";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORLD_X0 = -600;
/** Timeline units spent passing through the lotus before the day begins. */
const INTRO = 9;

const chapters = [
  {
    rail: "Farm",
    title: "Cut before the sun is up",
    text: "Growers cut the stems while the fields are still cool. They are at our studio the same morning.",
  },
  {
    rail: "Studio",
    title: "Tied by one pair of hands",
    text: "One florist, one bouquet. Kraft paper, two folds and a ribbon, made after you order.",
  },
  {
    rail: "Road",
    title: "Carried across Bengaluru",
    text: "Under the pink trumpet trees and the Metro, to the address. Order before 2 PM and it travels today.",
  },
  {
    rail: "Door",
    title: "Handed over at the door",
    text: "With your note, if you wrote one.",
  },
] as const;

/** Story clock: [story position, minutes since midnight]. */
const CLOCK: Array<[number, number]> = [
  [0, 345], [22, 395], [36, 540], [50, 575], [56, 680], [84, 722], [93, 730], [100, 730],
];

function clockAt(t: number): string {
  let m = CLOCK[CLOCK.length - 1][1];
  for (let i = 1; i < CLOCK.length; i++) {
    if (t <= CLOCK[i][0]) {
      const [t0, m0] = CLOCK[i - 1];
      const [t1, m1] = CLOCK[i];
      m = m0 + ((t - t0) / (t1 - t0)) * (m1 - m0);
      break;
    }
  }
  const total = Math.round(m);
  const h = Math.floor(total / 60);
  const mm = String(total % 60).padStart(2, "0");
  return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * The home page opens on the mark itself. Scrolling opens the lotus, passes
 * through it, and follows one bouquet from the farm to a front door.
 * `children` is the illustrated world (server rendered); this only moves it.
 */
export function FlowerStory({ children, skipHref }: { children: ReactNode; skipHref: string }) {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const stage = q("[data-stage]")[0] as HTMLElement;
      const far = q('[data-layer="far"]')[0] as HTMLElement;
      const mids = q('[data-layer="mid"], [data-layer="act"]') as HTMLElement[];
      const sky = q("[data-sky]")[0];
      const sun = q("[data-sun]")[0] as HTMLElement;
      const hero = q("[data-hero]")[0] as HTMLElement;
      const cards = q("[data-card]") as HTMLElement[];
      const fills = q("[data-fill]") as HTMLElement[];
      const strings = q("[data-string]") as HTMLElement[];
      const clock = q("[data-clock]")[0] as HTMLElement;
      const clockPill = q("[data-clock-pill]")[0] as HTMLElement;

      const cam = { x: 780, lead: 0, end: 0 };
      const ride = { x: 3420 };
      let last = -2;

      const apply = (master: number) => {
        const t = Math.max(0, master - INTRO);
        const W = stage.clientWidth;
        const H = stage.clientHeight;
        const k = H / 900;
        // On a phone the view is only ~420 world units wide, so the camera
        // stays on the scooter instead of looking ahead of it.
        const lead = W / k < 760 ? Math.max(0, Math.min(cam.lead, 16)) + cam.end * 104 : cam.lead;
        const cx = cam.x + lead;
        const midX = W / 2 - (cx - WORLD_X0) * k;
        const farX = W / 2 - (cx * 0.3 + 1000) * k;
        for (const m of mids) m.style.transform = `translate3d(${midX}px,0,0)`;
        far.style.transform = `translate3d(${farX}px,0,0)`;

        const p = t / 100;
        const sx = W * (0.8 + 0.1 * p);
        const sy = H * (0.62 - 0.48 * Math.sin(Math.PI * (0.04 + 0.5 * p)));
        sun.style.transform = `translate3d(${sx}px,${sy}px,0)`;

        // the cursor's flower opens with the day and is fully out at the handover
        storyBloom.set((t - 3) / 90);

        clock.textContent = clockAt(t);
        const active = master < INTRO * 0.72 ? -1 : CHAPTERS.findIndex((c) => t < c.to || c.to === 100);
        el.dataset.beat = active >= 0 ? chapters[active].rail.toLowerCase() : "intro";
        el.style.setProperty("--story-progress", String(Math.min(1, Math.max(0, t / 100))));
        storyRailBridge.update({
          hasStory: true,
          storyProgress: Math.min(1, Math.max(0, t / 100)),
          chapterIndex: active,
          startY: trigger.current?.start ?? 0,
          endY: trigger.current?.end ?? 0,
        });
        if (active !== last) {
          // a string is plucked each time the story moves on (if sound is on)
          if (last !== -2 && active >= 0) pluck(active + (active > last ? 0 : 5), 0.6);
          last = active;
          hero.dataset.on = String(master < INTRO * 0.2);
          clockPill.dataset.on = String(active !== -1);
          cards.forEach((c, i) => (c.dataset.on = String(i === active)));
          strings.forEach((s, i) => (s.dataset.live = String(i === active)));
        } else {
          hero.dataset.on = String(master < INTRO * 0.2);
        }
        fills.forEach((f, i) => {
          const c = CHAPTERS[i];
          const v = Math.min(1, Math.max(0, (t - c.from) / (c.to - c.from)));
          f.style.transform = `scaleX(${v})`;
        });
      };

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "none" },
        onUpdate: () => apply(tl.time()),
      });

      // ---------- through the lotus ----------
      const emblem = q("[data-emblem]")[0];
      const spread: Record<string, number> = { heart: -7, inner: -13, outer: -17, leaf: -8 };
      Object.entries(spread).forEach(([name, deg]) => {
        tl.to(q(`[data-petal="${name}"]`), { rotation: deg, svgOrigin: "0 0", duration: INTRO * 0.5, ease: "power1.out" }, 0);
      });
      tl.to(q("[data-emblem] .mark-veena"), { autoAlpha: 0, y: 60, duration: INTRO * 0.3, ease: "power1.in" }, INTRO * 0.08)
        .to(q("[data-wordmark]"), { autoAlpha: 0, y: 30, duration: INTRO * 0.22 }, 0)
        .to(emblem, { scale: 11, duration: INTRO * 0.86, ease: "power2.in" }, INTRO * 0.14)
        .to(emblem, { autoAlpha: 0, duration: INTRO * 0.3 }, INTRO * 0.66)
        .to(q("[data-veil]"), { autoAlpha: 0, duration: INTRO * 0.5, ease: "power1.inOut" }, INTRO * 0.5);

      // ---------- the day ----------
      const day = gsap.timeline({ defaults: { ease: "none" } });
      buildStory(day, q, cam, ride);
      buildAmbient(day, q);
      buildPickers(day, q);
      day
        .to(sky, { backgroundColor: "#fde0c4", duration: 20 }, 0)
        .to(sky, { backgroundColor: "#d3ebf3", duration: 15 }, 21)
        .to(sky, { backgroundColor: "#a9dcf0", duration: 28 }, 40)
        .to(q("[data-glow]"), { opacity: 0, duration: 30 }, 4);
      tl.add(day, INTRO);

      tl.progress(0);
      apply(0);
      if (process.env.NODE_ENV !== "production") {
        (window as unknown as { __story?: unknown }).__story = tl;
      }

      // A phone's address bar sliding away is not a resize worth re-measuring.
      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The stage is pinned by `position: sticky` in CSS (see .story in
        // globals.css), so this only maps the section's scroll distance onto
        // the timeline. Nothing is added to the page when it starts.
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
          animation: tl,
          onRefresh: () => apply(tl.time()),
        });
        trigger.current = st;
        return () => {
          trigger.current = null;
        };
      });

      const onResize = () => apply(tl.time());
      storyRailBridge.registerJump((index) => {
        const st = trigger.current;
        if (!st || !CHAPTERS[index]) return;
        const targetT = INTRO + CHAPTERS[index].from + (index === 0 ? 3 : 4);
        scrollToY(st.start + ((st.end - st.start) * targetT) / (100 + INTRO));
      });
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
        storyBloom.set(0);
        storyRailBridge.reset();
      };
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    const t = INTRO + CHAPTERS[i].from + (i === 0 ? 3 : 4);
    scrollToY(st.start + ((st.end - st.start) * t) / (100 + INTRO));
  };

  return (
    <section ref={root} aria-label="How a bouquet reaches the door" className="story relative -mt-[var(--header-h)]">
      <div data-stage className="story-stage relative min-h-[560px]">
        <div data-sky className="absolute inset-0" style={{ backgroundColor: "#f3a3bf" }} />
        <div data-glow className="story-glow absolute inset-x-0 bottom-0 h-[70%]" />
        <div data-sun className="story-sun absolute left-0 top-0" />
        {children}

        {/* the mark, which the story opens and passes through */}
        <div data-veil className="story-veil absolute inset-0">
          <div className="story-emblem">
            <div data-emblem className="story-emblem-in">
              <SarodhaMark bloom glow="#ffe2b6" lotus="#c21f66" veena="#5a130e" hole="#d9789f" className="block w-full overflow-visible" />
            </div>
            <p data-wordmark aria-hidden className="story-wordmark font-wordmark">
              {/* the entrance runs on the inner span, so the scroll owns the outer one */}
              <span className="story-wordmark-in">Sarodha</span>
            </p>
          </div>
        </div>

        {/* opening words */}
        <div data-hero data-on="true" className="story-fade story-hero absolute inset-x-0 px-5 sm:px-10 lg:px-16">
          <h1 className="text-hero font-display max-w-[10ch] leading-[0.9] text-ink">
            Cut at dawn. At the door by dusk.
          </h1>
          <p className="mt-5 max-w-[32ch] text-lead font-medium leading-snug text-ink">
            Hand-tied bouquets, delivered across Bengaluru the day you order.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Magnet>
              <Link href="/shop" className="btn-primary">
                Shop today&rsquo;s bouquets
              </Link>
            </Magnet>
            <span className="story-hint text-[14px] font-semibold text-ink motion-reduce:hidden">
              Scroll to open the day
            </span>
          </div>
        </div>

        {/* chapter captions */}
        <div className="pointer-events-none absolute inset-x-0 top-0 px-5 pt-[calc(var(--header-h)+2vh)] sm:px-10 lg:px-16">
          <p data-clock-pill data-on="false" className="story-fade inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-jasmine">
            <span className="h-2 w-2 rounded-full bg-marigold" />
            <span data-clock className="tabular-nums">5:45 AM</span>
          </p>
          <div className="relative mt-3 max-w-[25rem]">
            {chapters.map((c, i) => (
              <div key={c.rail} data-card data-on="false" className="story-fade pointer-events-auto absolute left-0 top-0 w-full rounded-[26px] border-[1.5px] border-ink bg-jasmine px-5 py-4 shadow-[0_5px_0_0_var(--color-ink)] sm:px-6 sm:py-5">
                <h2 className="font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] leading-none text-ink">
                  {c.title}
                </h2>
                <p className="mt-2 text-[1rem] leading-snug text-ink-2">{c.text}</p>
                {i === 3 && (
                  <Link href="/shop" className="btn-accent mt-4">
                    Send one today
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* chapter rail: four strings, one per part of the day */}
        <div className="story-ui pointer-events-none absolute inset-x-0 top-0 flex min-h-[560px] items-end">
          <nav aria-label="Story chapters" className="pointer-events-auto flex w-full items-center justify-between gap-3 px-3 pb-3 sm:px-8 sm:pb-5 lg:px-14">
            <ol className="flex flex-1 gap-2 rounded-full bg-ink/90 px-4 pb-2 motion-reduce:invisible sm:max-w-md sm:px-5">
              {chapters.map((c, i) => (
                <li key={c.rail} className="flex-1">
                  <button type="button" onClick={() => jump(i)} className="group block w-full pt-3.5 text-left">
                    <span data-string data-live="false" className="story-string block h-[3px] rounded-full bg-jasmine/30">
                      <span data-fill className="block h-full origin-left rounded-full bg-marigold" style={{ transform: "scaleX(0)" }} />
                    </span>
                    <span className="mt-1.5 block text-[12.5px] font-semibold text-jasmine/90 group-hover:text-marigold">
                      {c.rail}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <a href={skipHref} className="shrink-0 rounded-full border-[1.5px] border-ink bg-jasmine px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-marigold">
              Skip to flowers
            </a>
          </nav>
        </div>
      </div>

      {/* with reduced motion the scene stays still, so the day is told as a list */}
      <ol className="mx-auto hidden max-w-6xl gap-x-8 gap-y-6 px-4 pt-14 motion-reduce:grid sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {chapters.map((c) => (
          <li key={c.rail} className="border-t-[1.5px] border-ink pt-4">
            <h2 className="font-display text-subtitle leading-tight text-ink">{c.title}</h2>
            <p className="mt-2 text-[15px] leading-snug text-ink-2">{c.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
