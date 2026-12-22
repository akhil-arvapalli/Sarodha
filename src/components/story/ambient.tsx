import { C } from "./parts";

const TREES = [3930, 4190, 5930, 6180];
const OFFSETS = [-90, -40, 10, 60, 100];

/** Loose trumpet-tree flowers, let go by the timeline as the scooter passes. */
export function TabebuiaFall() {
  return (
    <g>
      {TREES.flatMap((tx, t) =>
        OFFSETS.map((dx, i) => (
          <g key={`${tx}${dx}`} transform={`translate(${tx + dx} ${420 + ((i + t) % 3) * 34})`}>
            <ellipse
              className="st-fall"
              data-x={tx}
              rx="10"
              ry="5"
              fill={(i + t) % 2 ? C.tabebuia : C.lotusPale}
            />
          </g>
        )),
      )}
    </g>
  );
}
