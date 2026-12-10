import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { SegmentedControl } from "@solid-ashlar/ui/components/segmented-control";
import { ControlSizeContext } from "@solid-ashlar/core/control-size";
import { LogoMark } from "./logo";
import "./app.css";

const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link", "inverse"] as const;
const SIZES = ["xs", "sm", "default", "lg"] as const;
const ACCENTS = ["neutral", "blue", "green", "orange", "rose", "violet"] as const;

function App() {
  const [mode, setMode] = createSignal<"light" | "dark">("light");
  const [accent, setAccent] = createSignal<(typeof ACCENTS)[number]>("neutral");
  const [range, setRange] = createSignal("1w");
  const [side, setSide] = createSignal("long");

  const applyMode = (m: "light" | "dark") => {
    setMode(m);
    document.documentElement.classList.toggle("dark", m === "dark");
  };
  const applyAccent = (a: (typeof ACCENTS)[number]) => {
    setAccent(a);
    document.documentElement.dataset.accent = a;
  };

  return (
    <main class="mx-auto flex max-w-3xl flex-col gap-8 p-10">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="flex items-center gap-2 text-ui-lg font-semibold">
          <LogoMark size={20} />
          solid-ashlar
        </h1>
        <div class="flex gap-2">
          <SegmentedControl
            ariaLabel="Theme"
            size="sm"
            value={mode()}
            onChange={applyMode}
            options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          />
          <SegmentedControl
            ariaLabel="Accent"
            size="sm"
            value={accent()}
            onChange={applyAccent}
            options={ACCENTS.map((a) => ({ value: a, label: a[0]!.toUpperCase() + a.slice(1) }))}
          />
        </div>
      </header>

      <section class="flex flex-col gap-3">
        <h2 class="text-ui-sm text-muted-foreground">Button</h2>
        <For each={SIZES}>
          {(size) => (
            <ControlSizeContext value={size}>
              <div class="flex flex-wrap items-center gap-2">
                <For each={VARIANTS}>{(v) => <Button variant={v}>{v}</Button>}</For>
              </div>
            </ControlSizeContext>
          )}
        </For>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-ui-sm text-muted-foreground">Segmented Control</h2>
        <For each={SIZES}>
          {(size) => (
            <SegmentedControl
              ariaLabel={`Range ${size}`}
              size={size}
              value={range()}
              onChange={setRange}
              options={[
                { value: "1d", label: "1D" },
                { value: "1w", label: "1W" },
                { value: "1m", label: "1M" },
                { value: "ytd", label: "YTD" },
              ]}
            />
          )}
        </For>
        <div class="w-72">
          <SegmentedControl
            ariaLabel="Side"
            block
            value={side()}
            onChange={setSide}
            options={[
              { value: "long", label: "Long", tone: "success" },
              { value: "short", label: "Short", tone: "destructive" },
            ]}
          />
        </div>
      </section>
    </main>
  );
}

render(() => <App />, document.getElementById("root")!);
