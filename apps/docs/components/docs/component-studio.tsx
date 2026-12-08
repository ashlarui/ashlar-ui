import { createSignal, For, onSettled, Show } from "solid-js";
import { SegmentedControl } from "@solid-ashlar/ui/components/segmented-control";
import { cn } from "@solid-ashlar/ui/lib/utils";
import { CommandCopy, CopyButton } from "../site/copy-button";
import { CodeIcon, EyeIcon } from "../site/icons";
import { Demo } from "./demo";

/** One thing the stage can show: the main demo or a named example, with its highlighted source. */
export type StudioEntry = { key: string; title: string; description?: string; html: string; source: string };

export type StudioProps = {
  name: string;
  title: string;
  summary?: string;
  category: string;
  install: string;
  dependencies: string[];
  entries: StudioEntry[];
};

const VIEWPORTS = { fit: "100%", desktop: "1024px", tablet: "768px", mobile: "375px" } as const;
type Viewport = keyof typeof VIEWPORTS;

/**
 * Two-panel component page: a stage (Preview / Code, viewport width) and a sticky rail with the
 * title, install command and example list. `#example-<id>` in the URL opens that example.
 * shortcut: viewports constrain a div rather than an iframe, so media queries don't respond; move
 * the stage into an iframe (/preview/<key>/) when a component needs breakpoints.
 */
export default function ComponentStudio(props: StudioProps) {
  const [key, setKey] = createSignal(props.entries[0]?.key ?? props.name);
  const [view, setView] = createSignal<"preview" | "code">("preview");
  const [viewport, setViewport] = createSignal<Viewport>("fit");
  const entry = () => props.entries.find((e) => e.key === key()) ?? props.entries[0]!;

  onSettled(() => {
    const id = location.hash.match(/^#example-(.+)$/)?.[1];
    if (id && props.entries.some((e) => e.key === `${props.name}/${id}`)) setKey(`${props.name}/${id}`);
  });

  function select(k: string) {
    setKey(k);
    const id = k.includes("/") ? k.split("/")[1] : "";
    history.replaceState(null, "", id ? `#example-${id}` : location.pathname);
  }

  return (
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <section aria-label="Preview" class="flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-raised">
        <div class="flex h-11 items-center gap-2 border-b border-border px-2">
          <SegmentedControl
            ariaLabel="View"
            size="sm"
            value={view()}
            onChange={setView}
            options={[
              { value: "preview", label: <><EyeIcon />Preview</> },
              { value: "code", label: <><CodeIcon />Code</> },
            ]}
          />
          <Show when={view() === "preview"}>
            <SegmentedControl
              ariaLabel="Viewport"
              size="sm"
              class="max-sm:hidden"
              value={viewport()}
              onChange={setViewport}
              options={[
                { value: "fit", label: "Fit" },
                { value: "desktop", label: "Desktop" },
                { value: "tablet", label: "Tablet" },
                { value: "mobile", label: "Mobile" },
              ]}
            />
          </Show>
          <span class="ms-auto truncate font-mono text-ui-xs text-muted-foreground max-md:hidden">
            {entry().key.includes("/") ? `${entry().key}.tsx` : `${props.name}-demo.tsx`}
          </span>
          <CopyButton text={() => entry().source} label="Copy code" />
        </div>
        <Show
          when={view() === "preview"}
          fallback={<div class="max-h-[32rem] min-h-80 overflow-auto p-4" innerHTML={entry().html} />}
        >
          <div class="flex min-h-80 justify-center overflow-x-auto bg-background/40 p-6">
            <div
              class="flex w-full items-center justify-center rounded-lg transition-[max-width] duration-200 ease-out data-[framed]:shadow-[inset_0_0_0_1px_var(--border)]"
              data-framed={viewport() === "fit" ? undefined : ""}
              style={{ "max-width": VIEWPORTS[viewport()] }}
            >
              <div class="p-6">
                <Demo id={entry().key} />
              </div>
            </div>
          </div>
        </Show>
        <Show when={entry().description}>
          <p class="border-t border-border px-4 py-3 text-ui-sm text-muted-foreground">{entry().description}</p>
        </Show>
      </section>

      <aside class="flex flex-col gap-5 lg:sticky lg:top-16 lg:self-start">
        <div class="flex flex-col gap-1.5">
          <span class="text-ui-sm text-muted-foreground">{props.category}</span>
          <h1 class="text-2xl font-semibold tracking-tight">{props.title}</h1>
          <Show when={props.summary}>
            <p class="text-ui text-muted-foreground">{props.summary}</p>
          </Show>
        </div>
        <div class="flex flex-col gap-2">
          <h2 class="text-ui-sm font-medium">Install</h2>
          <CommandCopy command={props.install} />
        </div>
        <div class="flex flex-col gap-1">
          <h2 class="mb-1 text-ui-sm font-medium">Examples</h2>
          <For each={props.entries}>
            {(e) => (
              <button
                type="button"
                aria-current={e.key === key() ? "true" : undefined}
                onClick={() => select(e.key)}
                class={cn(
                  "flex h-8 cursor-pointer items-center rounded-md px-2.5 text-start text-ui outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  e.key === key() ? "bg-fill-active text-foreground" : "text-muted-foreground hover:bg-fill-hover hover:text-foreground",
                )}
              >
                {e.title}
              </button>
            )}
          </For>
        </div>
        <Show when={props.dependencies.length > 0}>
          <div class="flex flex-col gap-2">
            <h2 class="text-ui-sm font-medium">Dependencies</h2>
            <div class="flex flex-wrap gap-1">
              <For each={props.dependencies}>
                {(d) => <span class="rounded-control-sm bg-fill-hover px-1.5 py-0.5 font-mono text-ui-xs text-muted-foreground">{d}</span>}
              </For>
            </div>
          </div>
        </Show>
      </aside>
    </div>
  );
}
