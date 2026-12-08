import { createSignal, For, Show } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { cn } from "@solid-ashlar/ui/lib/utils";
import { MenuIcon, XIcon } from "./icons";

export type NavGroup = { title: string; links: { href: string; title: string }[] };

/** The sidebar as a sheet on small screens. */
export default function MobileNav(props: { groups: NavGroup[]; pathname: string }) {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label="Open navigation" class="lg:hidden" onClick={() => setOpen(true)}>
        <MenuIcon />
      </Button>
      <Show when={open()}>
        <div class="fixed inset-0 z-50 lg:hidden" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <div class="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <nav
            aria-label="Docs"
            class="absolute inset-y-2 start-2 flex w-72 flex-col overflow-y-auto rounded-xl bg-popover p-3 shadow-xl"
          >
            <div class="mb-2 flex items-center justify-between ps-2">
              <span class="text-ui-lg font-semibold">solid-ashlar</span>
              <Button variant="ghost" size="icon-sm" aria-label="Close navigation" onClick={() => setOpen(false)}>
                <XIcon />
              </Button>
            </div>
            <For each={props.groups}>
              {(g) => (
                <div class="mb-3 flex flex-col">
                  <span class="px-2 py-1 text-ui-xs font-medium text-muted-foreground">{g.title}</span>
                  <For each={g.links}>
                    {(l) => (
                      <a
                        href={l.href}
                        aria-current={props.pathname === l.href ? "page" : undefined}
                        class={cn(
                          "flex h-8 items-center rounded-md px-2 text-ui",
                          props.pathname === l.href ? "bg-fill-active text-foreground" : "text-muted-foreground hover:bg-fill-hover",
                        )}
                      >
                        {l.title}
                      </a>
                    )}
                  </For>
                </div>
              )}
            </For>
          </nav>
        </div>
      </Show>
    </>
  );
}
