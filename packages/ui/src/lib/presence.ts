import { createEffect, createSignal } from "solid-js";

/*
 * Exit animations for Kobalte overlays.
 *
 * Kobalte 2 unmounts an overlay's content the moment it closes (its presence runs with a zero
 * transition), so `data-closed:animate-out` classes never get a frame to play. Every overlay root
 * in this library goes through `createOverlayState` instead: it owns the open state and keeps the
 * root's `forceMount` on from the moment it closes until the closing parts' animations finish.
 * While held, the content carries `data-closed`, which is what the exit recipes in `motion.ts`
 * animate. Under reduced motion the recipes run no animation, so nothing is held.
 */

/** The longest an exit may hold the content, in ms, in case an animation never reports back. */
const MAX_EXIT = 600;

/**
 * Resolves when every animation on an element marked `data-closed` (or `data-closing`) has
 * finished. Waits two frames first so the closed state has been painted and its animation started.
 */
export function exitsSettled(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const cap = window.setTimeout(finish, MAX_EXIT);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const leaving = document.getAnimations().filter((a) => {
          const t = (a.effect as KeyframeEffect | null)?.target;
          return t instanceof Element && t.closest("[data-closed],[data-closing]") !== null && a.playState !== "finished";
        });
        Promise.all(leaving.map((a) => a.finished.catch(() => undefined))).then(() => {
          window.clearTimeout(cap);
          finish();
        });
      }),
    );
  });
}

export type OverlayStateProps = {
  open?: boolean;
  defaultOpen?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onOpenChange?: (open: boolean, ...extra: any[]) => void;
  /** Keep the content mounted while closed, e.g. for your own animation library. */
  forceMount?: boolean;
};

export type OverlayState = {
  /** Pass to the Kobalte root's `open`. */
  open: () => boolean;
  /** Pass to the Kobalte root's `onOpenChange`. */
  setOpen: (open: boolean, ...extra: unknown[]) => void;
  /** Pass to the Kobalte root's `forceMount`: true while an exit animation plays. */
  forceMount: () => boolean;
  /** True from close until the exit animation ends. */
  exiting: () => boolean;
};

/** True from the moment `open` turns false until the exit animations it started have finished. */
export function createExitHold(open: () => boolean): () => boolean {
  const [exiting, setExiting] = createSignal(false, { ownedWrite: true });
  let run = 0;

  createEffect(open, (isOpen, wasOpen) => {
    if (isOpen) {
      run++;
      setExiting(false);
      return;
    }
    if (!wasOpen) return;
    const id = ++run;
    setExiting(true);
    void exitsSettled().then(() => {
      if (id === run) setExiting(false);
    });
  });
  return exiting;
}

/** Open state for an overlay root, with its content held mounted through the exit animation. */
export function createOverlayState(props: OverlayStateProps): OverlayState {
  const [own, setOwn] = createSignal(props.defaultOpen ?? false, { ownedWrite: true });
  const open = () => props.open ?? own();
  const exiting = createExitHold(open);

  return {
    open,
    setOpen: (next, ...extra) => {
      setOwn(next);
      props.onOpenChange?.(next, ...extra);
    },
    forceMount: () => !!props.forceMount || exiting(),
    exiting,
  };
}
