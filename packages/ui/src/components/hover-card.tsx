import { HoverCard as KHoverCard } from "@kobalte/core/hover-card";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cn, type KobalteAttrs } from "../lib/utils";

export type HoverCardProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** How long the pointer rests on the trigger before it opens, in ms. Default 600. */
  openDelay?: number;
  /** How long it stays after the pointer leaves trigger and card, in ms. Default 300. */
  closeDelay?: number;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Gap between trigger and card in px. Default 8. */
  sideOffset?: number;
  /** Never opens. */
  disabled?: boolean;
};

/** A card that opens while a link is hovered or focused, for a glance before clicking. */
export function HoverCard(props: HoverCardProps) {
  const placement = () => {
    const side = props.side ?? "bottom";
    const align = props.align ?? "center";
    return (align === "center" ? side : `${side}-${align}`) as "bottom";
  };
  return (
    <KHoverCard
      open={props.disabled ? false : props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={(o) => !props.disabled && props.onOpenChange?.(o)}
      openDelay={props.openDelay ?? 600}
      closeDelay={props.closeDelay ?? 300}
      placement={placement()}
      gutter={props.sideOffset ?? 8}
      overflowPadding={8}
    >
      {props.children}
    </KHoverCard>
  );
}

export type HoverCardTriggerProps = KobalteAttrs<JSX.AnchorHTMLAttributes<HTMLAnchorElement>> & {
  /** `plain` drops the link styling, for a Button or custom element passed as `as`. Default "link". */
  variant?: "link" | "plain";
  as?: any;
  [key: string]: unknown;
};

/** The link that opens the card. */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const rest = omit(props, "class", "variant");
  return (
    <KHoverCard.Trigger
      data-slot="hover-card-trigger"
      class={cn(
        (props.variant ?? "link") === "link" &&
          "rounded-2xs font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring",
        props.class,
      )}
      {...rest}
    />
  );
}

export function HoverCardContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class", "children");
  return (
    <KHoverCard.Portal>
      <KHoverCard.Content
        data-slot="hover-card-content"
        class={cn(
          "z-50 flex w-72 max-w-[calc(100vw-1rem)] origin-(--kb-hovercard-content-transform-origin) flex-col gap-2.5 rounded-xl bg-popover p-3 text-ui text-popover-foreground shadow-surface outline-none",
          "data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-98 data-expanded:duration-standard data-expanded:ease-ash data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:duration-instant data-closed:ease-exit motion-reduce:data-expanded:[--tw-enter-scale:1] motion-reduce:data-expanded:[--tw-enter-translate-y:0] motion-reduce:data-closed:[--tw-exit-scale:1] motion-reduce:data-closed:[--tw-exit-translate-y:0]",
          props.class,
        )}
        {...rest}
      >
        {props.children}
      </KHoverCard.Content>
    </KHoverCard.Portal>
  );
}
