import { SceneField, FieldFront } from "./scene-field";
import { SceneStudio, StudioBench, Street } from "./scene-studio";
import { SceneCity } from "./scene-city";
import { SceneHome } from "./scene-home";
import { SceneFar } from "./scene-far";
import { Picker } from "./actor-picker";
import { ExtraPickers } from "./actor-pickers";
import { Florist, Sparkles } from "./actor-studio";
import { Scooter } from "./actor-scooter";
import { Customer, Door, Burst } from "./actor-home";
import { Bouquet } from "./bouquet";
import { TabebuiaFall } from "./ambient";

/** World space: x −600 → 8000, y 0 → 900. People stand at y≈700. */
export const WORLD = { x0: -600, width: 8600, height: 900, farWidth: 4400 } as const;

const layer = "absolute left-0 top-0 h-full max-w-none will-change-transform";

/**
 * The illustrated world, as three stacked SVG layers. Each is a separate
 * element so the browser can slide them on the compositor; only the actors
 * layer repaints when a figure moves.
 */
export function StoryWorld() {
  return (
    <>
      <svg
        data-layer="far"
        viewBox={`0 0 ${WORLD.farWidth} ${WORLD.height}`}
        className={layer}
        style={{ aspectRatio: `${WORLD.farWidth} / ${WORLD.height}` }}
        aria-hidden
      >
        <SceneFar />
      </svg>

      <svg
        data-layer="mid"
        viewBox={`${WORLD.x0} 0 ${WORLD.width} ${WORLD.height}`}
        className={layer}
        style={{ aspectRatio: `${WORLD.width} / ${WORLD.height}` }}
        aria-hidden
      >
        <Street />
        <SceneField />
        <SceneStudio />
        <SceneCity />
        <SceneHome />
      </svg>

      <svg
        data-layer="act"
        viewBox={`${WORLD.x0} 0 ${WORLD.width} ${WORLD.height}`}
        className={layer}
        style={{ aspectRatio: `${WORLD.width} / ${WORLD.height}` }}
        aria-hidden
      >
        <ExtraPickers />
        <Picker />
        <FieldFront />
        <Florist />
        <StudioBench />
        <Customer />
        <Door />
        <Scooter />
        {/* the travelling bouquet */}
        <g id="st-bq">
          <g id="st-bq-in">
            <Bouquet animated />
          </g>
        </g>
        <TabebuiaFall />
        <Sparkles />
        <Burst />
      </svg>
    </>
  );
}
