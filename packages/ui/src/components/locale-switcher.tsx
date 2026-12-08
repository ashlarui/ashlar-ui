import { createMemo, For, Show } from "solid-js";
import { CheckIcon, GlobeIcon } from "../icons";
import { cn } from "../lib/utils";
import { NavMenu, NavMenuContent, NavMenuGroup, NavMenuItem, NavMenuLabel, NavMenuTrigger } from "../lib/nav-menu";
import { buttonVariants } from "./button";
import { useLocale } from "./locale-provider";

/*
 * The header control that lists a site's languages. Each option is a link to the same page in that
 * language, labelled in its own language.
 *
 *   <LocaleSwitcher
 *     value="en"
 *     locales={[
 *       { code: "en", label: "English", href: "/docs" },
 *       { code: "ja", label: "日本語", href: "/ja/docs" },
 *     ]}
 *   />
 *
 * shortcut: the menu is Kobalte's DropdownMenu styled by lib/nav-menu; switch to the shared Menu
 * component once it lands. Without scripts the menu cannot open; link the languages elsewhere on
 * the page (a footer) if the site must work without JavaScript.
 */

export type LocaleOption = {
  /** Identifies the option; matched against `value`. */
  code: string;
  /** The language's name in that language ("Deutsch", "日本語"). */
  label: string;
  href: string;
  /** BCP 47 tag for `lang` and `hreflang`. Defaults to `code`. */
  lang?: string;
  /** Writing direction of the label. */
  dir?: "ltr" | "rtl";
};

export type LocaleSwitcherProps = {
  locales: readonly LocaleOption[];
  /** Code of the current language. */
  value: string;
  /** `icon` shows only the globe, for phone headers. `responsive`: the globe alone below `sm`, the label from `sm`. */
  size?: "default" | "icon" | "responsive";
  /** Menu alignment to the trigger, in the reading direction. Default "end". */
  align?: "start" | "center" | "end";
  /** Called before the link is followed. Call `event.preventDefault()` to route on the client. */
  onSelect?: (locale: LocaleOption, event: MouseEvent) => void;
  class?: string;
  id?: string;
  disabled?: boolean;
};

export function LocaleSwitcher(props: LocaleSwitcherProps) {
  const locale = useLocale();
  const size = () => props.size ?? "default";
  const align = () => props.align ?? "end";
  const current = createMemo(() => props.locales.find((l) => l.code === props.value) ?? props.locales[0]);
  const tag = (l: LocaleOption) => l.lang ?? l.code;
  return (
    <Show when={current()}>
      {(cur) => (
        <NavMenu placement={(align() === "center" ? "bottom" : `bottom-${align()}`) as "bottom"}>
          <NavMenuTrigger
            data-slot="locale-switcher"
            data-size={size()}
            id={props.id}
            disabled={props.disabled}
            aria-label={locale.labels.languageCurrent(cur().label)}
            class={cn(
              buttonVariants({ variant: "ghost", size: size() === "icon" ? "icon-sm" : "sm" }),
              "data-expanded:bg-secondary",
              size() !== "icon" && "text-muted-foreground hover:text-foreground data-expanded:text-foreground",
              // Below `sm` the same square as the icon size.
              size() === "responsive" && "max-sm:size-7 max-sm:px-0 max-sm:has-data-[icon=inline-start]:ps-0",
              props.class,
            )}
          >
            <GlobeIcon data-icon={size() === "icon" ? undefined : "inline-start"} />
            <Show when={size() !== "icon"}>
              <span lang={tag(cur())} dir={cur().dir} class={cn(size() === "responsive" && "max-sm:hidden")}>
                {cur().label}
              </span>
            </Show>
          </NavMenuTrigger>
          <NavMenuContent class="min-w-40">
            <NavMenuGroup>
              <NavMenuLabel>{locale.labels.language}</NavMenuLabel>
              <For each={props.locales}>
                {(l) => (
                  <NavMenuItem
                    href={l.href}
                    hreflang={tag(l)}
                    lang={tag(l)}
                    textValue={l.label}
                    aria-current={l.code === cur().code ? "page" : undefined}
                    onClick={(e: MouseEvent) => props.onSelect?.(l, e)}
                    class="ps-7"
                  >
                    <Show when={l.code === cur().code}>
                      <span class="absolute start-2 flex size-4 items-center justify-center">
                        <CheckIcon class="text-foreground!" />
                      </span>
                    </Show>
                    <span dir={l.dir}>{l.label}</span>
                  </NavMenuItem>
                )}
              </For>
            </NavMenuGroup>
          </NavMenuContent>
        </NavMenu>
      )}
    </Show>
  );
}
