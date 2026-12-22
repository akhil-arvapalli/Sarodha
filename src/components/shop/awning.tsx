import { C } from "@/components/story/parts";

/**
 * A toran across the top of the shop: mango leaves and marigolds on a brass
 * string, the way a doorway is dressed on a good day. It is the same garland
 * that hangs over the door at the end of the home page story. The solid band
 * sits behind the floating header; the toran hangs below it.
 */
export function Awning() {
  return (
    <div aria-hidden className="-mt-[var(--header-h)]">
      <div className="h-[calc(var(--header-h)+0.375rem)] bg-carbon-2" />
      <svg className="toran block h-[64px] w-full" role="presentation">
        <defs>
          <pattern id="toran" width="96" height="64" patternUnits="userSpaceOnUse">
            <path d="M0 3 q24 9 48 0 q24 9 48 0" fill="none" stroke={C.marigoldDeep} strokeWidth="2.5" />
            {/* mango leaf */}
            <path d="M24 6 q-10 24 0 54 q10 -30 0 -54Z" fill={C.leaf} />
            <path d="M24 10 v42" stroke={C.leafBright} strokeWidth="1.5" strokeLinecap="round" />
            {/* marigold, with a bud under it */}
            <circle cx="72" cy="17" r="12" fill={C.marigold} />
            <circle cx="72" cy="17" r="7" fill={C.marigoldDeep} />
            <circle cx="72" cy="17" r="3" fill={C.marigold} />
            <circle cx="72" cy="36" r="6.5" fill={C.lotus} />
            <circle cx="72" cy="47" r="4" fill={C.marigoldDeep} />
          </pattern>
        </defs>
        <rect width="100%" height="64" fill="url(#toran)" />
        <rect width="100%" height="5" fill={C.ink} opacity="0.18" />
      </svg>
    </div>
  );
}
