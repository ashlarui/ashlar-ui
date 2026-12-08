import { onSettled } from "solid-js";

/** Close a popup on Escape or a pointer press outside `root()`. */
export function useDismiss(root: () => HTMLElement | undefined, open: () => boolean, close: () => void) {
  onSettled(() => {
    const onDown = (e: PointerEvent) => {
      if (open() && !root()?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (open() && e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  });
}
