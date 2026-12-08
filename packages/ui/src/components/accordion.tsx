import { Accordion as KAccordion } from "@kobalte/core/accordion";
import type { JSX } from "@solidjs/web";
import { Show, createContext, omit, useContext } from "solid-js";
import { ChevronDownIcon } from "../icons";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * Stacked sections that open one at a time (or several with `multiple`). Kobalte owns state,
 * roving arrow keys, Home and End. `default` is an inset well holding raised rows; `ghost` is
 * borderless, rows fill on hover and the open item keeps a soft fill.
 */

// Underdamped spring sampled into CSS linear(): ~8% overshoot, settles in ~600ms.
const SPRING =
  "ease-[linear(0,0.073,0.242,0.444,0.64,0.805,0.929,1.013,1.061,1.081,1.082,1.072,1.056,1.039,1.024,1.011,1.002,0.997,0.994,0.993,1)]";

export type AccordionVariant = "default" | "ghost";
const AccordionVariantContext = createContext<AccordionVariant>("default");

export type AccordionProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">> & {
  variant?: AccordionVariant;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Let several items stay open. */
  multiple?: boolean;
  /** Let the open item close when it is the only one. Default true. */
  collapsible?: boolean;
};

export function Accordion(props: AccordionProps) {
  const rest = omit(props, "class", "variant", "collapsible");
  const variant = () => props.variant ?? "default";
  return (
    <AccordionVariantContext value={variant()}>
      <KAccordion
        data-slot="accordion"
        data-variant={variant()}
        collapsible={props.collapsible ?? true}
        class={cn(
          "flex w-full flex-col gap-1",
          variant() === "default" && "frame-3xl frame-p-1 bg-background shadow-well dark:bg-input/32",
          props.class,
        )}
        {...rest}
      />
    </AccordionVariantContext>
  );
}

export type AccordionItemProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  value: string;
  disabled?: boolean;
};

export function AccordionItem(props: AccordionItemProps) {
  const rest = omit(props, "class");
  const variant = useContext(AccordionVariantContext);
  return (
    <KAccordion.Item
      data-slot="accordion-item"
      class={cn(
        "group/accordion-item",
        variant === "default" &&
          "rounded-inner transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-expanded:bg-card data-expanded:shadow-raised",
        variant === "ghost" && "frame-xl transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-expanded:bg-secondary",
        props.class,
      )}
      {...rest}
    />
  );
}

export type AccordionTriggerProps = KobalteAttrs<Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "type" | "tabindex">> & {
  /** Leading icon; the panel content indents to the label when set. */
  icon?: JSX.Element;
};

/** Trigger row with an optional leading icon and a springy chevron. */
export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "class", "children", "icon");
  const ghost = useContext(AccordionVariantContext) === "ghost";
  return (
    <KAccordion.Header data-slot="accordion-header" class="flex text-balance">
      <KAccordion.Trigger
        data-slot="accordion-trigger"
        class={cn(
          "group/accordion-trigger flex flex-1 cursor-pointer items-center gap-2.5 rounded-inner ps-3 pe-2.5 text-start text-ui font-medium text-foreground transition-colors duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none",
          ghost
            ? "min-h-9 py-1.5 hover:not-data-expanded:bg-secondary data-disabled:opacity-64"
            : "min-h-11 py-2 hover:not-data-expanded:bg-card/50 data-disabled:opacity-50",
          props.class,
        )}
        {...rest}
      >
        <Show when={props.icon}>
          <span
            data-slot="accordion-icon"
            aria-hidden="true"
            class="flex shrink-0 text-muted-foreground transition-colors duration-200 group-data-expanded/accordion-trigger:text-foreground [&_svg]:size-4"
          >
            {props.icon}
          </span>
        </Show>
        <span class="min-w-0 flex-1">{props.children}</span>
        <ChevronDownIcon
          class={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-500 group-data-expanded/accordion-trigger:rotate-180 group-data-expanded/accordion-trigger:text-foreground motion-reduce:transition-none",
            SPRING,
          )}
        />
      </KAccordion.Trigger>
    </KAccordion.Header>
  );
}

export type AccordionPanelProps = KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>> & {
  /** Turns prose styles back on for this panel's content inside a `typeset` container. */
  typeset?: boolean | "docs" | "reading" | "chat";
};

/** Panel with a springy height reveal that eases out without bounce on close. */
export function AccordionPanel(props: AccordionPanelProps) {
  const rest = omit(props, "class", "children", "typeset");
  return (
    <KAccordion.Content
      data-slot="accordion-panel"
      class={cn(
        "group/accordion-panel overflow-hidden data-expanded:animate-accordion-down data-expanded:duration-600 data-closed:animate-accordion-up data-closed:duration-300 data-closed:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none",
        "data-expanded:ease-[linear(0,0.073,0.242,0.444,0.64,0.805,0.929,1.013,1.061,1.081,1.082,1.072,1.056,1.039,1.024,1.011,1.002,0.997,0.994,0.993,1)]",
        props.class,
      )}
      {...rest}
    >
      <div
        data-slot="accordion-content"
        data-typeset={props.typeset === true ? "" : props.typeset || undefined}
        class={cn(
          !props.typeset && "text-ui-sm leading-5 text-muted-foreground",
          "px-3 pb-3 duration-400 group-data-expanded/accordion-panel:animate-in group-data-expanded/accordion-panel:fade-in-0 group-data-expanded/accordion-panel:slide-in-from-top-1.5 group-data-closed/accordion-panel:animate-out group-data-closed/accordion-panel:fade-out-0 group-data-closed/accordion-panel:slide-out-to-top-1.5 motion-reduce:animate-none",
          "group-has-data-[slot=accordion-icon]/accordion-item:ps-9.5",
          props.class,
        )}
      >
        {props.children}
      </div>
    </KAccordion.Content>
  );
}
