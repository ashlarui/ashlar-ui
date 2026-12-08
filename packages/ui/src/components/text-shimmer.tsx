import type { JSX } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { omit, onSettled } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";

/*
 * Text with a band of light sweeping across it, for "Thinking…" and other in-progress labels.
 *
 *   <TextShimmer>Generating summary…</TextShimmer>
 *
 * Under reduced motion the text stays still in its base colour.
 */

export type TextShimmerProps = JSX.HTMLAttributes<HTMLElement> & {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";
  /** Seconds for one sweep. Default 2.2. */
  duration?: number;
  /** Width of the bright band; 14 spans about half the text. */
  spread?: number;
};

/**
 * The gradient is sized from the band so the band starts fully left of the text and ends fully
 * right of it: the loop restarts while nothing bright is on screen.
 */
function bandGeometry(spread: number) {
  const half = Math.max(0.04, spread / 60);
  const size = 2 + 2 * half + 0.1;
  const edge = (half / size) * 100;
  return { size: size * 100, edge, core: edge * 0.35 };
}

export function TextShimmer(props: TextShimmerProps) {
  const rest = omit(props, "as", "duration", "spread", "class", "style", "ref");
  const Tag = dynamic(() => props.as ?? "span");
  let el!: HTMLElement;
  const geometry = () => bandGeometry(props.spread ?? 14);
  const at = (offset: number) => `${(50 + offset).toFixed(2)}%`;

  onSettled(() => {
    if (reducedMotion()) return;
    const sweep = el.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }], {
      duration: (props.duration ?? 2.2) * 1000,
      easing: "cubic-bezier(0.4, 0.1, 0.6, 0.9)",
      iterations: Infinity,
    });
    return () => sweep.cancel();
  });

  return (
    <Tag
      ref={(node: HTMLElement) => {
        el = node;
        if (typeof props.ref === "function") (props.ref as (el: HTMLElement) => void)(node);
      }}
      data-slot="text-shimmer"
      class={cn(
        "inline-block bg-clip-text bg-no-repeat text-transparent [-webkit-background-clip:text]",
        "[--shimmer-base:color-mix(in_oklch,var(--muted-foreground)_78%,transparent)] [--shimmer-highlight:var(--foreground)]",
        props.class,
      )}
      style={{
        "background-image": `linear-gradient(100deg, var(--shimmer-base) ${at(-geometry().edge)}, var(--shimmer-highlight) ${at(-geometry().core)}, var(--shimmer-highlight) ${at(geometry().core)}, var(--shimmer-base) ${at(geometry().edge)})`,
        "background-size": `${geometry().size.toFixed(1)}% 100%`,
        "background-position": "50% 0",
        ...(typeof props.style === "object" ? props.style : {}),
      }}
      {...rest}
    />
  );
}
