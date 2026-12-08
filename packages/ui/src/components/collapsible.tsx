import { Collapsible as KCollapsible } from "@kobalte/core/collapsible";
import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { ChevronDownIcon } from "../icons";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A row that shows and hides one panel. Kobalte owns the state, ids and keyboard; the panel
 * reveals with a short height animation and a soft content fade, and snaps under reduced motion.
 */

export type CollapsibleProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Keep the panel in the DOM while closed. */
  forceMount?: boolean;
};

export function Collapsible(props: CollapsibleProps) {
  const rest = omit(props, "class");
  return <KCollapsible data-slot="collapsible" class={cn("flex flex-col", props.class)} {...rest} />;
}

export type CollapsibleTriggerProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "type" | "tabindex">> & {
  /** Show the rotating chevron at the end. Default true. */
  chevron?: boolean;
};

/** Trigger row with a chevron that turns when open. Pass `chevron={false}` for a custom trigger. */
export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const rest = omit(props, "class", "children", "chevron");
  return (
    <KCollapsible.Trigger
      data-slot="collapsible-trigger"
      class={cn(
        "group/collapsible-trigger inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg px-3 text-ui font-medium text-foreground transition-colors duration-150 ease-out outline-none select-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-50 data-expanded:bg-muted/60 [&_svg]:size-4 [&_svg]:shrink-0",
        props.class,
      )}
      {...rest}
    >
      {props.children}
      <Show when={props.chevron !== false}>
        <ChevronDownIcon
          data-slot="collapsible-chevron"
          class="ms-auto text-muted-foreground transition-transform duration-150 ease-out group-data-expanded/collapsible-trigger:rotate-180 motion-reduce:transition-none"
        />
      </Show>
    </KCollapsible.Trigger>
  );
}

export type CollapsiblePanelProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Turns prose styles back on for this panel's content inside a `typeset` container. */
  typeset?: boolean | "docs" | "reading" | "chat";
};

/** The panel. Height animates from 0 to its measured size; the content fades and lifts in. */
export function CollapsiblePanel(props: CollapsiblePanelProps) {
  const rest = omit(props, "class", "children", "typeset");
  return (
    <KCollapsible.Content
      data-slot="collapsible-panel"
      class={cn(
        "group/collapsible-panel overflow-hidden data-expanded:animate-collapsible-down data-closed:animate-collapsible-up data-expanded:duration-200 data-closed:duration-200 data-expanded:ease-[cubic-bezier(0.22,1,0.36,1)] data-closed:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none",
        props.class,
      )}
      {...rest}
    >
      <div
        data-slot="collapsible-content"
        data-typeset={props.typeset === true ? "" : props.typeset || undefined}
        class="group-data-expanded/collapsible-panel:animate-in group-data-expanded/collapsible-panel:fade-in-0 group-data-expanded/collapsible-panel:slide-in-from-top-1 group-data-closed/collapsible-panel:animate-out group-data-closed/collapsible-panel:fade-out-0 group-data-closed/collapsible-panel:slide-out-to-top-1 duration-200 motion-reduce:animate-none"
      >
        {props.children}
      </div>
    </KCollapsible.Content>
  );
}
