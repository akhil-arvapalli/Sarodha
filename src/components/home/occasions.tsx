"use client";

import { useState } from "react";

const items = [
  { title: "Weddings", text: "Entry arches, the aisle, the mandap and every centrepiece.", tone: "var(--color-accent)" },
  { title: "Poojas and ceremonies", text: "Garlands, thali flowers and temple work, strung the same morning.", tone: "var(--color-marigold)" },
  { title: "Offices", text: "Reception desks and a fresh urn every week.", tone: "var(--color-lilac)" },
  { title: "Birthdays and openings", text: "A doorway, a table, a ribbon to cut. Flowers only, no balloons.", tone: "var(--color-leaf-bright)" },
];

/** The kinds of event work, as a list that opens the row you point at. */
export function Occasions() {
  const [active, setActive] = useState(0);

  return (
    <ul className="border-t-[1.5px] border-jasmine/25">
      {items.map((it, i) => {
        const on = i === active;
        return (
          <li key={it.title} className="border-b-[1.5px] border-jasmine/25">
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-expanded={on}
              className="flex w-full items-start gap-4 py-5 text-left"
            >
              <svg
                viewBox="-12 -12 24 24"
                aria-hidden
                className={`mt-1.5 h-7 w-7 shrink-0 transition-transform duration-700 ease-[var(--ease-petal)] ${on ? "rotate-[144deg] scale-110" : "scale-75 opacity-50"}`}
              >
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cy="-6.2" rx="3.6" ry="5.6" fill={it.tone} transform={`rotate(${a})`} />
                ))}
                <circle r="3" fill="var(--color-jasmine)" />
              </svg>
              <span className="min-w-0 flex-1">
                <span className={`block font-display text-subtitle leading-tight transition-colors ${on ? "text-jasmine" : "text-jasmine/60"}`}>
                  {it.title}
                </span>
                <span
                  className="grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-petal)]"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}
                >
                  <span className="overflow-hidden">
                    <span className="block max-w-[38ch] pt-2 text-[1.0625rem] leading-snug text-jasmine/75">
                      {it.text}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
