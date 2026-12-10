import { For, Match, Switch, createSignal } from "solid-js";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { Highlight, HighlightItem } from "@ashlar-ui/ui/components/highlight";

const tabs = ["Summary", "Fees", "Limits"] as const;

const fees = [
  ["Card payments", "1.4% + $0.25"],
  ["International cards", "+1.5%"],
  ["Currency conversion", "+1.0%"],
  ["Instant payouts", "1.0%, min $0.50"],
  ["Disputes", "$15 each, refunded if won"],
];

export default function AutoHeightDemo() {
  const [tab, setTab] = createSignal<(typeof tabs)[number]>("Summary");
  return (
    <div class="w-88 max-w-full rounded-2xl bg-card shadow-raised">
      <Highlight
        role="tablist"
        aria-label="Plan details"
        value={tab()}
        hover={false}
        highlightClass="rounded-md bg-background shadow-raised dark:bg-fill-active dark:shadow-none"
        class="m-3 mb-0 flex gap-0.5 rounded-lg bg-muted p-0.5"
      >
        <For each={tabs}>
          {(t) => (
            <HighlightItem
              as="button"
              type="button"
              role="tab"
              aria-selected={tab() === t ? "true" : "false"}
              value={t}
              onClick={() => setTab(t)}
              class="h-7 flex-1 cursor-pointer rounded-md text-ui-sm font-medium text-muted-foreground outline-none data-highlighted:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t}
            </HighlightItem>
          )}
        </For>
      </Highlight>
      <AutoHeight contentClass="p-4" role="tabpanel" aria-label={tab()}>
        <Switch>
          <Match when={tab() === "Summary"}>
            <p class="text-ui text-muted-foreground">Standard pricing, paid out every two business days.</p>
          </Match>
          <Match when={tab() === "Fees"}>
            <dl class="flex flex-col gap-2 text-ui">
              <For each={fees}>
                {([k, v]) => (
                  <div class="flex justify-between gap-4">
                    <dt class="text-muted-foreground">{k}</dt>
                    <dd class="tabular-nums">{v}</dd>
                  </div>
                )}
              </For>
            </dl>
          </Match>
          <Match when={tab() === "Limits"}>
            <p class="text-ui text-muted-foreground">
              Up to $50,000 a day in card volume. Ask support to raise it once you have three months of history.
            </p>
          </Match>
        </Switch>
      </AutoHeight>
    </div>
  );
}
