import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

export const kbdVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-0.5 bg-card font-sans font-medium text-muted-foreground shadow-chip select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        sm: "h-4 min-w-4 rounded-xs px-1 text-ui-2xs [&_svg:not([class*='size-'])]:size-2.5",
        default: "h-5 min-w-5 rounded-sm px-1 text-ui-xs [&_svg:not([class*='size-'])]:size-3",
        lg: "h-6 min-w-6 rounded-sm px-1.5 text-ui-sm [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type KbdProps = JSX.HTMLAttributes<HTMLElement> & VariantProps<typeof kbdVariants>;

/** One key. Inside a tooltip or a primary button it picks up a muted fill instead of a chip. */
export function Kbd(props: KbdProps) {
  const rest = omit(props, "class", "size");
  return <kbd data-slot="kbd" data-size={props.size ?? "default"} dir="ltr" class={cn(kbdVariants({ size: props.size }), props.class)} {...rest} />;
}

/** Keys pressed together or in sequence, spaced evenly. */
export function KbdGroup(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return <kbd data-slot="kbd-group" dir="ltr" class={cn("inline-flex items-center gap-1 align-middle", props.class)} {...rest} />;
}
