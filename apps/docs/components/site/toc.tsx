import { createSignal, For, onSettled, Show } from "solid-js";
import { cn } from "@solid-ashlar/ui/lib/utils";

export type TocItem = { depth: number; slug: string; text: string };

/** "On this page": the headings of the page, with the one in view marked by a rail indicator. */
export default function Toc(props: { items: TocItem[] }) {
  const [active, setActive] = createSignal(props.items[0]?.slug ?? "");
  onSettled(() => {
    const els = props.items.map((i) => document.getElementById(i.slug)).filter((e): e is HTMLElement => !!e);
    const update = () => {
      // The last heading whose top has passed a line 30% down the viewport.
      const line = window.innerHeight * 0.3;
      let current = els[0]?.id ?? "";
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // At the bottom of the page the last heading wins, even if it can't reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = els.at(-1)?.id ?? current;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });
  return (
    <Show when={props.items.length > 1}>
      <nav aria-label="On this page" class="flex flex-col gap-2">
        <span class="text-ui-sm font-medium">On this page</span>
        <ul class="flex flex-col border-s border-border">
          <For each={props.items}>
            {(item) => (
              <li>
                <a
                  href={`#${item.slug}`}
                  aria-current={active() === item.slug ? "location" : undefined}
                  class={cn(
                    "-ms-px block border-s py-1 text-ui-sm transition-colors outline-none focus-visible:text-foreground",
                    item.depth > 2 ? "ps-6" : "ps-3",
                    active() === item.slug
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.text}
                </a>
              </li>
            )}
          </For>
        </ul>
      </nav>
    </Show>
  );
}
