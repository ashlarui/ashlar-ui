import { Drawer as KDrawer } from "@kobalte/core/drawer";
import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { XIcon } from "../icons";
import { cn, type KobalteAttrs } from "../lib/utils";

export type DrawerSide = "left" | "right";

export type DrawerProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Edge the panel slides in from. Default "right". */
  side?: DrawerSide;
};

/** A side panel over the page: drag or swipe it back to the edge to close. */
export function Drawer(props: DrawerProps) {
  return (
    <KDrawer open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange} side={props.side ?? "right"} translations={{ dismiss: "" }}>
      {props.children}
    </KDrawer>
  );
}

export const DrawerTrigger = KDrawer.Trigger;
export const DrawerClose = KDrawer.CloseButton;

export type DrawerContentProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Show the close button in the top corner. Default true. */
  showClose?: boolean;
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string;
};

export function DrawerContent(props: DrawerContentProps) {
  const rest = omit(props, "class", "children", "showClose", "closeLabel");
  return (
    <KDrawer.Portal>
      <KDrawer.Overlay data-slot="drawer-backdrop" class="fixed inset-0 z-50 bg-black/30 transition-opacity duration-standard ease-ash" />
      <KDrawer.Content
        data-slot="drawer-content"
        class={cn(
          "fixed inset-y-2 z-50 flex w-[min(24rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground shadow-xl outline-none",
          "data-[side=left]:left-2 data-[side=right]:right-2",
          "transition-transform duration-calm ease-ash data-closing:duration-quick data-closing:ease-exit motion-reduce:transition-none",
          props.class,
        )}
        {...rest}
      >
        {props.children}
        <Show when={props.showClose !== false}>
          <KDrawer.CloseButton
            data-slot="drawer-close"
            aria-label={props.closeLabel ?? "Close"}
            class="absolute end-4 top-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon size={16} />
          </KDrawer.CloseButton>
        </Show>
      </KDrawer.Content>
    </KDrawer.Portal>
  );
}

export function DrawerHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="drawer-header" class={cn("flex flex-col gap-1.5 px-6 pt-6 pe-14 pb-4", props.class)} {...rest} />;
}

export function DrawerBody(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="drawer-body" class={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 text-ui", props.class)} {...rest} />;
}

export function DrawerFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="drawer-footer" class={cn("mt-auto flex items-center justify-end gap-2 border-t border-border px-6 py-4", props.class)} {...rest} />;
}

export function DrawerTitle(props: KobalteAttrs<JSX.HTMLAttributes<HTMLHeadingElement>>) {
  const rest = omit(props, "class");
  return <KDrawer.Title data-slot="drawer-title" class={cn("font-heading text-lg leading-snug font-semibold icon-bold", props.class)} {...rest} />;
}

export function DrawerDescription(props: KobalteAttrs<JSX.HTMLAttributes<HTMLParagraphElement>>) {
  const rest = omit(props, "class");
  return <KDrawer.Description data-slot="drawer-description" class={cn("text-ui leading-relaxed text-muted-foreground", props.class)} {...rest} />;
}
