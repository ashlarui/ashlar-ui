import type { JSX } from "@solidjs/web";
import { Show, createContext, createEffect, createMemo, createSignal, omit, useContext } from "solid-js";
import { ArrowDownIcon, ArrowUpIcon } from "../icons";
import { cn } from "../lib/utils";
import { Badge, type BadgeProps } from "./badge";

/*
 * One KPI: a label, a big number, how it moved and a sparkline of the trend.
 *
 *   <StatCard>
 *     <StatCardHeader><StatCardLabel>MRR</StatCardLabel><StatCardDelta value={12.4} /></StatCardHeader>
 *     <StatCardValue>$48,210</StatCardValue>
 *     <StatCardFooter><StatCardHint>vs. last 30 days</StatCardHint><StatCardSparkline values={trend} /></StatCardFooter>
 *   </StatCard>
 *
 * The delta decides its own tone: up is good unless `invert` (churn, latency).
 * The sparkline follows the delta's tone unless you colour it yourself.
 */
type Tone = "positive" | "negative" | "neutral";
const StatCardContext = createContext<{ tone: () => Tone; setTone: (t: Tone) => void }>({ tone: () => "neutral", setTone: () => {} });

export function StatCard(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  const [tone, setTone] = createSignal<Tone>("neutral");
  return (
    <StatCardContext value={{ tone, setTone }}>
      <div
        data-slot="stat-card"
        data-tone={tone()}
        class={cn("flex min-w-0 flex-col gap-2 rounded-xl bg-card p-4 text-ui text-card-foreground shadow-raised", props.class)}
        {...rest}
      />
    </StatCardContext>
  );
}

export function StatCardHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="stat-card-header" class={cn("flex min-h-6 items-center justify-between gap-3", props.class)} {...rest} />;
}

export function StatCardLabel(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="stat-card-label"
      class={cn("flex min-w-0 items-center gap-1.5 truncate text-ui text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0", props.class)}
      {...rest}
    />
  );
}

export function StatCardValue(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="stat-card-value" class={cn("truncate text-2xl leading-tight font-semibold tracking-tight tabular-nums", props.class)} {...rest} />;
}

export type StatCardDeltaProps = Omit<BadgeProps, "children" | "variant" | "count"> & {
  /** Change as a number; its sign sets the arrow. */
  value: number;
  /** Unit after the number. Default "%". */
  unit?: string;
  /** A rise is bad (churn, errors, latency). */
  invert?: boolean;
  /** Decimal places. Default 1. */
  precision?: number;
};

export function StatCardDelta(props: StatCardDeltaProps) {
  const rest = omit(props, "class", "value", "unit", "invert", "precision", "aria-label");
  const { setTone } = useContext(StatCardContext);
  const tone = (): Tone => (props.value === 0 ? "neutral" : props.value > 0 !== !!props.invert ? "positive" : "negative");
  createEffect(tone, (t) => {
    setTone(t);
  });
  const text = () => `${Math.abs(props.value).toFixed(props.precision ?? 1)}${props.unit ?? "%"}`;
  return (
    <Badge
      data-slot="stat-card-delta"
      size="sm"
      variant={tone() === "positive" ? "success" : tone() === "negative" ? "destructive" : "outline"}
      class={cn("tabular-nums", props.class)}
      aria-label={props["aria-label"] ?? `${props.value >= 0 ? "Up" : "Down"} ${text()}`}
      {...rest}
    >
      <Show when={props.value !== 0}>{props.value > 0 ? <ArrowUpIcon /> : <ArrowDownIcon />}</Show>
      {text()}
    </Badge>
  );
}

export function StatCardFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="stat-card-footer" class={cn("flex min-w-0 items-end justify-between gap-4", props.class)} {...rest} />;
}

export function StatCardHint(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="stat-card-hint" class={cn("min-w-0 truncate text-ui-sm text-muted-foreground", props.class)} {...rest} />;
}

export type StatCardSparklineProps = Omit<JSX.SvgSVGAttributes<SVGSVGElement>, "values"> & {
  /** The trend, oldest first. */
  values: number[];
};

/**
 * A small trend line tinted by the card's delta (success / destructive / muted). Pass a text colour
 * to override. Decorative: the value and delta carry the meaning.
 */
export function StatCardSparkline(props: StatCardSparklineProps) {
  const rest = omit(props, "class", "values");
  const { tone } = useContext(StatCardContext);
  const path = createMemo(() => {
    const v = props.values;
    if (v.length < 2) return { line: "", area: "" };
    const lo = Math.min(...v);
    const span = Math.max(...v) - lo || 1;
    const pts = v.map((y, i) => [(i / (v.length - 1)) * 100, 30 - ((y - lo) / span) * 28 - 1] as const);
    const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
    return { line, area: `${line} L100 32 L0 32 Z` };
  });
  return (
    <svg
      data-slot="stat-card-sparkline"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      class={cn(
        "h-9 w-24 shrink-0 overflow-visible",
        tone() === "positive" ? "text-success-text" : tone() === "negative" ? "text-destructive-text" : "text-muted-foreground",
        props.class,
      )}
      {...rest}
    >
      <path d={path().area} fill="currentColor" fill-opacity="0.1" />
      <path d={path().line} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
    </svg>
  );
}
