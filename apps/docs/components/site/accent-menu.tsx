import { createSignal, For, onSettled, Show } from "solid-js";
import { cn } from "@solid-ashlar/ui/lib/utils";
import { ACCENTS, applyAccent, storedAccent, type Accent } from "@/lib/theme";
import { CheckIcon } from "./icons";
import { useDismiss } from "./use-dismiss";

export const SWATCH: Record<Accent, string> = {
  neutral: "bg-foreground",
  blue: "bg-[oklch(54.61%_0.2152_262.88)]",
  green: "bg-[oklch(54.5%_0.1191_162.48)]",
  orange: "bg-[oklch(64.6%_0.1988_41.12)]",
  rose: "bg-[oklch(58.6%_0.2352_17.59)]",
  violet: "bg-[oklch(55.8%_0.288_302.32)]",
};
const label = (a: Accent) => a[0]!.toUpperCase() + a.slice(1);

/** Header accent button: a dot in the current accent that opens the preset menu. */
export default function AccentMenu() {
  const [accent, setAccent] = createSignal<Accent>("neutral");
  const [open, setOpen] = createSignal(false);
  let root: HTMLDivElement | undefined;
  onSettled(() => {
    setAccent(storedAccent());
  });
  useDismiss(() => root, open, () => setOpen(false));
  return (
    <div ref={root} class="relative">
      <button
        type="button"
        aria-label={`Accent: ${label(accent())}`}
        aria-haspopup="menu"
        aria-expanded={open() ? "true" : "false"}
        onClick={() => setOpen(!open())}
        class="grid size-7 cursor-pointer place-items-center rounded-md outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-fill-active"
      >
        <span class={cn("size-3.5 rounded-full", SWATCH[accent()])} />
      </button>
      <Show when={open()}>
        <div role="menu" aria-label="Accent" class="absolute end-0 top-9 z-50 flex w-44 flex-col rounded-xl bg-popover p-1 shadow-surface">
          <For each={ACCENTS}>
            {(a) => (
              <button
                type="button"
                role="menuitemradio"
                aria-checked={accent() === a ? "true" : "false"}
                onClick={() => {
                  setAccent(a);
                  applyAccent(a);
                  setOpen(false);
                }}
                class="flex h-8 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-ui outline-none hover:bg-fill-hover focus-visible:bg-fill-hover"
              >
                <span class={cn("size-3 rounded-full", SWATCH[a])} />
                {label(a)}
                <Show when={accent() === a}>
                  <CheckIcon class="ms-auto size-3.5" />
                </Show>
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
