import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, omit, onSettled, untrack } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { TextCascade } from "./text-cascade";
import { TextShimmer } from "./text-shimmer";

/*
 * A small "the model is working" pill: a spinner of eight rays and a label with a light sweeping
 * over it. The label walks through phases (Thinking → Searching the web → …), rolling from one to
 * the next while the pill glides to its new width. When done, the spinner turns into a check and
 * the label settles on "Thought for 6s".
 *
 *   <ThinkingLoader done={finished()} />
 *   <ThinkingLoader phases={["Planning", "Running tools"]} phase={step()} />
 *
 * Under reduced motion the rays hold still and the labels cross-fade.
 */

export type ThinkingLoaderProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Labels to walk through, one after another. */
  phases?: string[];
  /** Time per phase, in ms. Default 2200. */
  interval?: number;
  /** Show a specific phase instead of advancing on a timer, e.g. from your stream events. */
  phase?: number;
  /** Start over after the last phase instead of holding it. */
  loop?: boolean;
  /** Finished: the spinner turns into a check and the label into `doneLabel`. */
  done?: boolean;
  /** The label once done: a string, or a function of the seconds since the loader started. */
  doneLabel?: string | ((seconds: number) => string);
  size?: "sm" | "md";
  /** "pill" is a raised capsule; "plain" is just the spinner and the label, e.g. inside a chat bubble. */
  variant?: "pill" | "plain";
};

const DEFAULT_PHASES = ["Thinking", "Searching the web", "Reading sources", "Writing response"];
const RAYS = Array.from({ length: 8 }, (_, i) => i);

const took = (s: number) => {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${Math.floor(h / 24)}d ${h % 24}h`;
};

export function ThinkingLoader(props: ThinkingLoaderProps) {
  const rest = omit(props, "phases", "interval", "phase", "loop", "done", "doneLabel", "size", "variant", "class");
  const phases = createMemo(() => {
    const given = (props.phases ?? DEFAULT_PHASES).map((p) => String(p ?? ""));
    return given.length ? given : DEFAULT_PHASES.slice(0, 1);
  });
  const [step, setStep] = createSignal(0);
  let started = Date.now();
  const [seconds, setSeconds] = createSignal<number | null>(null);

  // Freeze the elapsed time when it finishes; start over when it runs again.
  createEffect(
    () => !!props.done,
    (done) => {
      if (done && untrack(seconds) === null) setSeconds(Math.max(1, Math.round((Date.now() - started) / 1000)));
      if (!done && untrack(seconds) !== null) {
        setSeconds(null);
        started = Date.now();
        setStep(0);
      }
    },
  );

  createEffect(
    () => [!!props.done, props.phase !== undefined && Number.isFinite(props.phase), phases().length, props.interval, !!props.loop] as const,
    ([done, driven, count, intervalProp, loop]) => {
      if (done || driven || count < 2) return;
      const interval = intervalProp && intervalProp > 0 ? Math.max(intervalProp, 200) : 2200;
      const id = window.setInterval(() => setStep((s) => (s + 1 < count ? s + 1 : loop ? 0 : s)), interval);
      return () => window.clearInterval(id);
    },
  );

  const label = () => {
    if (props.done) {
      const s = seconds() ?? 1;
      const d = props.doneLabel ?? ((n: number) => `Thought for ${took(n)}`);
      return typeof d === "function" ? d(s) : d;
    }
    const wanted = props.phase !== undefined && Number.isFinite(props.phase) ? Math.floor(props.phase) : step();
    return phases()[Math.min(Math.max(wanted, 0), phases().length - 1)] ?? "";
  };

  let spinner!: SVGSVGElement;
  onSettled(() => {
    if (reducedMotion()) return;
    // Each ray brightens in turn, so the light walks round the circle.
    const runs = Array.from(spinner.querySelectorAll("line")).map((line, i) =>
      line.animate([{ opacity: 1 }, { opacity: 0.18 }], { duration: 800, iterations: Infinity, delay: (i - 8) * 100 }),
    );
    return () => runs.forEach((r) => r.cancel());
  });

  const sm = () => props.size === "sm";
  return (
    <span
      data-slot="thinking-loader"
      data-size={props.size ?? "md"}
      data-variant={props.variant ?? "pill"}
      data-done={props.done ? "" : undefined}
      role="status"
      aria-live="polite"
      class={cn(
        "group/tl inline-flex max-w-full items-center align-middle leading-none text-muted-foreground",
        sm() ? "h-7 gap-1.75 text-ui-sm" : "h-8.5 gap-2 text-ui",
        props.variant !== "plain" && cn("rounded-full bg-card shadow-raised", sm() ? "ps-2.5 pe-3" : "ps-3 pe-3.5"),
        props.class,
      )}
      {...rest}
    >
      <span aria-hidden="true" class={cn("relative flex-none", sm() ? "size-3.25" : "size-3.75")}>
        <svg
          ref={spinner}
          viewBox="0 0 16 16"
          class="absolute inset-0 size-full overflow-visible stroke-foreground transition-[opacity,scale,rotate] duration-slow ease-ash group-data-done/tl:scale-60 group-data-done/tl:-rotate-45 group-data-done/tl:opacity-0"
        >
          <For each={RAYS}>
            {(i) => (
              <line
                x1="8"
                y1="1.75"
                x2="8"
                y2="4.75"
                transform={`rotate(${i * 45} 8 8)`}
                stroke-width="1.6"
                stroke-linecap="round"
                // Without motion the rays hold a still gradient.
                opacity={0.18 + (i / 8) * 0.82}
              />
            )}
          </For>
        </svg>
        <svg
          viewBox="0 0 16 16"
          class="absolute inset-0 size-full scale-60 fill-none stroke-foreground stroke-[1.8] opacity-0 transition-[opacity,scale] duration-slow ease-ash [stroke-linecap:round] [stroke-linejoin:round] group-data-done/tl:scale-100 group-data-done/tl:opacity-100"
        >
          <path
            d="M3.5 8.4 6.6 11.3 12.5 4.9"
            pathLength={1}
            stroke-dasharray="1"
            class="transition-[stroke-dashoffset] delay-120 duration-calm ease-ash [stroke-dashoffset:1] group-data-done/tl:[stroke-dashoffset:0] motion-reduce:transition-none"
          />
        </svg>
      </span>
      <Show when={!props.done} fallback={<TextCascade text={label()} class="min-w-0 text-foreground" />}>
        <TextShimmer class="min-w-0">
          <TextCascade text={label()} />
        </TextShimmer>
      </Show>
    </span>
  );
}
