import { Drawer as KDrawer } from "@kobalte/core/drawer";
import type { JSX } from "@solidjs/web";
import { Show, createContext, createEffect, createMemo, createSignal, omit, useContext } from "solid-js";
import { DURATION } from "../lib/motion";
import { cn, type KobalteAttrs } from "../lib/utils";

type SheetContextValue = {
  snapPoints: () => number[];
  snap: () => number;
  setSnap: (index: number) => void;
  dismissible: () => boolean;
};

const SheetContext = createContext<SheetContextValue>();

function useSheet() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("BottomSheet parts must be used inside <BottomSheet>");
  return ctx;
}

export type BottomSheetProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Visible heights as fractions of the viewport, smallest first. Default [0.5, 0.92]. */
  snapPoints?: number[];
  /** Index into `snapPoints` the sheet opens at. Default 0. */
  defaultSnap?: number;
  /** Controlled snap index. */
  snap?: number;
  onSnapChange?: (index: number) => void;
  /** Allow drag-down, Esc and backdrop press to close. Default true. */
  dismissible?: boolean;
};

/** A panel that rises from the bottom edge and rests at one or more heights. */
export function BottomSheet(props: BottomSheetProps) {
  const sorted = createMemo(() => [...(props.snapPoints ?? [0.5, 0.92])].sort((a, b) => a - b));
  const max = () => sorted()[sorted().length - 1];
  const [own, setOwn] = createSignal(props.defaultSnap ?? 0);
  const snap = () => props.snap ?? own();
  // The sheet is as tall as its highest snap; the primitive's snap points are fractions of that height.
  const fractions = () => sorted().map((s) => s / max());
  // The primitive's own position, 0 while closed. It must be free to reach 0, or a close stalls.
  const [active, setActive] = createSignal(0);
  const setSnap = (i: number) => {
    if (props.snap === undefined) setOwn(i);
    if (active() !== 0) setActive(fractions()[i]);
    props.onSnapChange?.(i);
  };
  createEffect(
    () => props.snap,
    (i) => {
      if (i !== undefined && active() !== 0) setActive(fractions()[i]);
    },
  );
  let returnTo: HTMLElement | null = null;
  const kSnaps = () => (props.dismissible === false ? fractions() : [0, ...fractions()]);
  return (
    <SheetContext value={{ snapPoints: sorted, snap, setSnap, dismissible: () => props.dismissible !== false }}>
      <KDrawer
        side="bottom"
        translations={{ dismiss: "" }}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(o) => {
          if (o && props.snap === undefined) setOwn(props.defaultSnap ?? 0);
          if (o) returnTo = document.activeElement as HTMLElement | null;
          // The primitive's focus trap skips its final focus when the sheet closes through
          // its snap points, so return focus once the slide-out ends, unless it moved on.
          else
            setTimeout(() => {
              if (document.activeElement === document.body) returnTo?.focus({ preventScroll: true });
            }, DURATION.calm * 1000);
          props.onOpenChange?.(o);
        }}
        snapPoints={kSnaps()}
        defaultSnapPoint={fractions()[snap()]}
        activeSnapPoint={active()}
        onActiveSnapPointChange={(p) => {
          setActive(p as number);
          const i = fractions().indexOf(p as number);
          if (i >= 0 && i !== snap()) setSnap(i);
        }}
      >
        {props.children}
      </KDrawer>
    </SheetContext>
  );
}

export const BottomSheetTrigger = KDrawer.Trigger;
export const BottomSheetClose = KDrawer.CloseButton;

export type BottomSheetContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Show the grip at the top. Default true. */
  showHandle?: boolean;
};

export function BottomSheetContent(props: BottomSheetContentProps) {
  const sheet = useSheet();
  const rest = omit(props, "class", "children", "showHandle");
  const block = (e: Event) => !sheet.dismissible() && e.preventDefault();
  return (
    <KDrawer.Portal>
      <KDrawer.Overlay data-slot="bottom-sheet-backdrop" class="fixed inset-0 z-50 bg-black/30 transition-opacity duration-calm ease-ash" />
      <KDrawer.Content
        data-slot="bottom-sheet-content"
        onEscapeKeyDown={block}
        onPointerDownOutside={block}
        style={{ height: `${sheet.snapPoints()[sheet.snapPoints().length - 1] * 100}dvh` }}
        class={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-xl flex-col rounded-t-[min(calc(var(--radius)*2.8),var(--radius-max))] bg-popover text-popover-foreground shadow-xl outline-none",
          // Extends below the viewport so an upward overdrag never shows a gap.
          "after:absolute after:inset-x-0 after:top-full after:h-[50vh] after:bg-popover",
          "transition-transform duration-calm ease-ash data-closing:duration-standard data-closing:ease-exit motion-reduce:transition-none",
          props.class,
        )}
        {...rest}
      >
        <Show when={props.showHandle !== false}>
          <BottomSheetHandle />
        </Show>
        <div class="flex min-h-0 flex-1 flex-col">{props.children}</div>
      </KDrawer.Content>
    </KDrawer.Portal>
  );
}

/** Grip at the top of the sheet: drag to resize or dismiss, or press to cycle snap points. */
export function BottomSheetHandle(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const sheet = useSheet();
  const rest = omit(props, "class", "aria-label");
  const multiple = () => sheet.snapPoints().length > 1;
  const top = () => sheet.snap() === sheet.snapPoints().length - 1;
  return (
    <button
      type="button"
      data-slot="bottom-sheet-handle"
      onClick={() => multiple() && sheet.setSnap(top() ? 0 : sheet.snap() + 1)}
      class={cn(
        "group/handle flex h-7 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-[min(calc(var(--radius)*2.8),var(--radius-max))] outline-none active:cursor-grabbing",
        props.class,
      )}
      aria-label={(props["aria-label"] as string | undefined) ?? (multiple() ? (top() ? "Collapse sheet" : "Expand sheet") : "Drag to close")}
      {...rest}
    >
      <span class="h-1.5 w-10 rounded-full bg-muted shadow-well transition-[width,background-color] duration-standard ease-ash group-hover/handle:w-12 group-focus-visible/handle:bg-foreground/40 group-active/handle:w-14" />
    </button>
  );
}

export function BottomSheetHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="bottom-sheet-header" class={cn("flex shrink-0 flex-col gap-1 px-6 pt-1 pb-4", props.class)} {...rest} />;
}

export function BottomSheetBody(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="bottom-sheet-body" class={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 text-ui", props.class)} {...rest} />;
}

export function BottomSheetFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="bottom-sheet-footer"
      class={cn("flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]", props.class)}
      {...rest}
    />
  );
}

export function BottomSheetTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KDrawer.Title data-slot="bottom-sheet-title" class={cn("font-heading text-lg leading-snug font-semibold icon-bold", props.class)} {...rest} />;
}

export function BottomSheetDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return <KDrawer.Description data-slot="bottom-sheet-description" class={cn("text-ui leading-relaxed text-muted-foreground", props.class)} {...rest} />;
}
