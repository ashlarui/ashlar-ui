import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { cn } from "@solid-ashlar/ui/lib/utils";
import { BookIcon, BoxIcon, ChevronRightIcon, SearchIcon } from "./icons";

export type SearchEntry = {
  group: string;
  title: string;
  href: string;
  description?: string;
  /** "page" | "component" | "heading" (a section of a page). */
  kind: "page" | "component" | "heading";
  /** For headings: the page they belong to. */
  parent?: string;
  keywords?: string;
};

function score(e: SearchEntry, q: string): number {
  const t = e.title.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  if (`${e.keywords ?? ""} ${e.description ?? ""} ${e.parent ?? ""}`.toLowerCase().includes(q)) return 30;
  // Fuzzy: every character in order.
  let i = 0;
  for (const c of t) if (c === q[i]) i++;
  return i === q.length ? 10 : 0;
}

/** Header search button and the ⌘K dialog over pages, components and page sections. */
export default function Search(props: { entries: SearchEntry[] }) {
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [cursor, setCursor] = createSignal(0);
  let input: HTMLInputElement | undefined;
  let list: HTMLDivElement | undefined;
  let opener: HTMLElement | null = null;

  const results = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return props.entries.filter((e) => e.kind !== "heading");
    return props.entries
      .map((e) => ({ e, s: score(e, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 30)
      .map((r) => r.e);
  });
  const groups = createMemo(() => {
    const map = new Map<string, { entry: SearchEntry; index: number }[]>();
    results().forEach((entry, index) => {
      const g = query().trim() && entry.kind === "heading" ? "Sections" : entry.group;
      map.set(g, [...(map.get(g) ?? []), { entry, index }]);
    });
    return [...map.entries()];
  });

  function show() {
    opener = document.activeElement as HTMLElement | null;
    setQuery("");
    setCursor(0);
    setOpen(true);
    requestAnimationFrame(() => input?.focus());
  }
  function hide() {
    setOpen(false);
    opener?.focus();
  }
  function go(e: SearchEntry | undefined) {
    if (!e) return;
    hide();
    location.href = e.href;
  }

  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open() ? hide() : show();
      } else if (e.key === "/" && !open() && !(e.target as HTMLElement).closest("input, textarea, [contenteditable]")) {
        e.preventDefault();
        show();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function onKeyDown(e: KeyboardEvent) {
    const n = results().length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (cursor() + (e.key === "ArrowDown" ? 1 : -1) + n) % Math.max(n, 1);
      setCursor(next);
      list?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results()[cursor()]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      hide();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search docs"
        class="flex h-7 w-7 cursor-pointer items-center gap-2 rounded-control-md text-muted-foreground outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-ring max-lg:justify-center lg:w-56 lg:bg-secondary lg:ps-2 lg:pe-1"
      >
        <SearchIcon class="size-4" />
        <span class="hidden text-ui lg:inline">Search docs…</span>
        <kbd class="ms-auto hidden h-5 items-center rounded-[5px] bg-background px-1.5 font-sans text-ui-2xs shadow-chip lg:inline-flex">⌘K</kbd>
      </button>
      <Show when={open()}>
        <div class="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={hide} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search docs"
            class="relative flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-popover shadow-xl"
          >
            <div class="flex h-12 items-center gap-2.5 border-b border-border px-4">
              <SearchIcon class="size-4 text-muted-foreground" />
              <input
                ref={input}
                role="combobox"
                aria-expanded="true"
                aria-controls="search-results"
                aria-activedescendant={results().length ? `search-option-${cursor()}` : undefined}
                value={query()}
                onInput={(e) => {
                  setQuery(e.currentTarget.value);
                  setCursor(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search docs and components…"
                class="h-full min-w-0 flex-1 bg-transparent text-ui-lg outline-none placeholder:text-fg-tertiary"
              />
              <kbd class="inline-flex h-5 items-center rounded-[5px] bg-fill-hover px-1.5 text-ui-2xs text-muted-foreground">esc</kbd>
            </div>
            <div ref={list} id="search-results" role="listbox" class="flex-1 overflow-y-auto p-1.5">
              <Show when={results().length} fallback={<p class="px-3 py-8 text-center text-ui text-muted-foreground">No results for “{query()}”</p>}>
                <For each={groups()}>
                  {([group, items]) => (
                    <div role="group" aria-label={group} class="flex flex-col pb-1">
                      <span class="px-2.5 pt-2 pb-1 text-ui-xs font-medium text-muted-foreground">{group}</span>
                      <For each={items}>
                        {({ entry, index }) => (
                          <a
                            id={`search-option-${index}`}
                            role="option"
                            data-index={index}
                            aria-selected={cursor() === index ? "true" : "false"}
                            href={entry.href}
                            onMouseMove={() => setCursor(index)}
                            onClick={(e) => {
                              e.preventDefault();
                              go(entry);
                            }}
                            class={cn(
                              "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-ui outline-none",
                              cursor() === index ? "bg-fill-active text-foreground" : "text-foreground/90",
                            )}
                          >
                            {entry.kind === "component" ? (
                              <BoxIcon class="size-4 shrink-0 text-muted-foreground" />
                            ) : entry.kind === "heading" ? (
                              <span class="w-4 shrink-0 text-center text-muted-foreground">#</span>
                            ) : (
                              <BookIcon class="size-4 shrink-0 text-muted-foreground" />
                            )}
                            <span class="truncate">{entry.title}</span>
                            <Show when={entry.parent}>
                              <span class="truncate text-ui-sm text-muted-foreground">{entry.parent}</span>
                            </Show>
                            <Show when={cursor() === index}>
                              <ChevronRightIcon class="ms-auto size-3.5 shrink-0 text-muted-foreground" />
                            </Show>
                          </a>
                        )}
                      </For>
                    </div>
                  )}
                </For>
              </Show>
            </div>
            <div class="flex h-9 items-center gap-4 border-t border-border px-4 text-ui-xs text-muted-foreground">
              <span class="flex items-center gap-1.5"><kbd class="rounded bg-fill-hover px-1">↑</kbd><kbd class="rounded bg-fill-hover px-1">↓</kbd>Navigate</span>
              <span class="flex items-center gap-1.5"><kbd class="rounded bg-fill-hover px-1">↵</kbd>Open</span>
              <span class="flex items-center gap-1.5"><kbd class="rounded bg-fill-hover px-1">esc</kbd>Close</span>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
