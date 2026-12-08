/**
 * Motion with restraint: quick springs that settle without bounce, and a plain
 * cross-fade (or nothing) under prefers-reduced-motion. Uses motion's vanilla
 * `animate`, which works with Solid 2 refs.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/** Sliding thumbs and indicators (segmented controls, tabs). */
export const SPRING_THUMB = { type: "spring", stiffness: 500, damping: 40, mass: 0.6 } as const;
/** Panels, popovers and layout shifts. */
export const SPRING_PANEL = { type: "spring", stiffness: 380, damping: 36, mass: 0.8 } as const;
/** Cross-fade used in place of movement when motion is reduced. */
export const FADE_REDUCED = { duration: 0.15 } as const;

export function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
