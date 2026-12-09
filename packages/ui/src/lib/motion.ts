/**
 * Motion with restraint: quick springs that settle without bounce, and a plain
 * cross-fade (or nothing) under prefers-reduced-motion. Uses motion's vanilla
 * `animate`, which works with Solid 2 refs.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
/** Only for a pop: a small overshoot, never on movement across the screen. */
export const EASE_SPRING = [0.34, 1.56, 0.64, 1] as const;

/** Durations in seconds, matching the --duration-* tokens. Exits use the next step down. */
export const DURATION = {
  /** Hover and press colours, a pressed button's dip. */
  instant: 0.12,
  /** Fades, a chevron turning, a tooltip appearing. */
  quick: 0.16,
  /** Menus and popovers opening, a highlight gliding. */
  standard: 0.22,
  /** Larger morphs: a card moving, a panel resizing. */
  calm: 0.32,
  /** Whole lists entering, staggered 30–60ms per item. */
  slow: 0.42,
} as const;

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

