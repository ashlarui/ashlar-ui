import { createSignal, For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Dialog } from "@ashlar-ui/ui/components/dialog";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { MenuIcon, XIcon } from "@ashlar-ui/ui/icons";
import { ui, type Locale } from "@/lib/i18n";

export type NavGroup = { title: string; links: { href: string; title: string }[] };

/** The sidebar as a sheet on small screens. */
export default function MobileNav(props: { groups: NavGroup[]; pathname: string; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label={t.openNav} class="lg:hidden" onClick={() => setOpen(true)}>
        <MenuIcon />
      </Button>
      {/* Portaled to <body>: inside the blurred header, `fixed` would size itself to the header. */}
      <Dialog open={open()} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay class="fixed inset-0 z-50 bg-black/30 data-expanded:animate-in data-expanded:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none lg:hidden" />
          <Dialog.Content
            as="nav"
            aria-label={t.docs}
            class="fixed inset-y-2 start-2 z-50 flex w-72 max-w-[calc(100vw-1rem)] flex-col overflow-y-auto overscroll-contain rounded-xl bg-popover p-3 shadow-xl outline-none data-expanded:animate-in data-expanded:slide-in-from-left-4 data-expanded:fade-in-0 data-expanded:duration-200 data-closed:animate-out data-closed:slide-out-to-left-4 data-closed:fade-out-0 data-closed:duration-150 motion-reduce:animate-none lg:hidden"
          >
              <div class="mb-2 flex items-center justify-between ps-2">
                <Dialog.Title class="text-ui-lg font-semibold">AshlarUI</Dialog.Title>
                <Dialog.CloseButton as={Button} variant="ghost" size="icon-sm" aria-label={t.closeNav}>
                  <XIcon />
                </Dialog.CloseButton>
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
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
}
