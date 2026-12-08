import { DropdownMenu as KMenu } from "@kobalte/core/dropdown-menu";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { CheckIcon } from "../icons";
import { cn, type KobalteAttrs } from "./utils";

/*
 * Styled Kobalte dropdown-menu parts shared by the navigation components (breadcrumb overflow,
 * user menu, workspace / version / locale switchers).
 * shortcut: a private copy of the menu styles, replace with the shared Menu component once it lands.
 */

export const NavMenu = KMenu;
export const NavMenuTrigger = KMenu.Trigger;
export const NavMenuGroup = KMenu.Group;
export const NavMenuRadioGroup = KMenu.RadioGroup;

export const navMenuContentClass =
  "z-50 max-h-(--kb-popper-content-available-height) min-w-44 origin-(--kb-menu-content-transform-origin) overflow-y-auto overscroll-contain frame-lg frame-p-1 bg-popover text-popover-foreground shadow-surface outline-none data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-98 data-expanded:duration-200 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:duration-150 motion-reduce:animate-none";

export const navMenuItemClass =
  "relative flex min-h-6.5 w-full cursor-default items-center gap-2 rounded-inner px-2 py-px text-ui text-foreground no-underline outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-64 data-highlighted:bg-secondary [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground data-highlighted:[&_svg]:text-foreground";

export function NavMenuContent(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return (
    <KMenu.Portal>
      <KMenu.Content data-slot="menu-content" class={cn(navMenuContentClass, props.class)} {...rest} />
    </KMenu.Portal>
  );
}

export type NavMenuItemProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect">> & {
  onSelect?: () => void;
  disabled?: boolean;
  /** Keep the menu open after selecting. */
  closeOnSelect?: boolean;
  /** Render the item as a link. */
  href?: string;
  variant?: "default" | "destructive";
  textValue?: string;
};

export function NavMenuItem(props: NavMenuItemProps) {
  const rest = omit(props, "class", "href", "variant");
  return (
    <KMenu.Item
      as={props.href ? "a" : "div"}
      href={props.href}
      data-slot="menu-item"
      data-variant={props.variant ?? "default"}
      class={cn(
        navMenuItemClass,
        "data-[variant=destructive]:text-destructive-text data-[variant=destructive]:data-highlighted:bg-destructive/8 data-[variant=destructive]:[&_svg]:text-destructive-text/80",
        props.class,
      )}
      {...rest}
    />
  );
}

export type NavMenuRadioItemProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect">> & {
  onSelect?: () => void;
  value: string;
  disabled?: boolean;
  closeOnSelect?: boolean;
  textValue?: string;
};

/** A choice in a `NavMenuRadioGroup`; the chosen one shows a check at the end (neutral, never accent-tinted). */
export function NavMenuRadioItem(props: NavMenuRadioItemProps) {
  const rest = omit(props, "class", "children");
  return (
    <KMenu.RadioItem data-slot="menu-radio-item" class={cn(navMenuItemClass, "pe-7", props.class)} {...rest}>
      {props.children}
      <KMenu.ItemIndicator class="absolute end-2 flex size-4 items-center justify-center">
        <CheckIcon class="text-foreground!" />
      </KMenu.ItemIndicator>
    </KMenu.RadioItem>
  );
}

export function NavMenuLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="menu-label" role="presentation" class={cn("px-2 pt-1.5 pb-1 text-ui-sm text-muted-foreground", props.class)} {...rest} />;
}

export function NavMenuSeparator(props: { class?: string }) {
  return <KMenu.Separator data-slot="menu-separator" class={cn("mx-2 my-1 h-px border-0 bg-border", props.class)} />;
}
