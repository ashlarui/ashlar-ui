import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, createUniqueId, omit, onSettled, untrack } from "solid-js";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * A month grid for picking one date or a range. Arrow keys move by day and week, Home/End
 * to the week's edges, PageUp/PageDown by month (Shift for a year). Weeks start on the
 * locale's first day unless `weekStartsOn` says otherwise.
 */
export type DateRange = { from?: Date; to?: Date };

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
}
export const dayNum = (d: Date) => Math.round((startOfDay(d).getTime() - startOfDay(d).getTimezoneOffset() * 6e4) / 864e5);
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && dayNum(a) === dayNum(b);
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
export const isoKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function localeWeekStart(locale?: string): number {
  try {
    const loc = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {}
  return 0;
}

type CommonProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** Month shown first (uncontrolled start: the selection's month, else today). */
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  /** Months side by side. */
  numberOfMonths?: number;
  min?: Date;
  max?: Date;
  /** Extra rule for unavailable days, e.g. weekends. */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's. */
  weekStartsOn?: number;
  /** BCP 47 locale for month and weekday names. Defaults to en-US until mounted, then the browser's. */
  locale?: string;
  /** Show the trailing and leading days of neighbouring months (single month only). Default true. */
  showOutsideDays?: boolean;
  /** Names of the month arrows. */
  labels?: { previousMonth?: string; nextMonth?: string };
};

export type CalendarSingleProps = CommonProps & {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
};

export type CalendarRangeProps = CommonProps & {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
};

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

const navButton =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4";

export function Calendar(props: CalendarProps) {
  const isRange = () => props.mode === "range";
  // en-US on the server and the first client render, so hydration prints the same text.
  const [mounted, setMounted] = createSignal(false);
  onSettled(() => {
    setMounted(true);
  });
  const locale = () => props.locale ?? (mounted() ? undefined : "en-US");

  const [innerSingle, setInnerSingle] = createSignal<Date | null>(untrack(() => (isRange() ? null : ((props.defaultValue as Date | null) ?? null))));
  const [innerRange, setInnerRange] = createSignal<DateRange>(untrack(() => (isRange() ? ((props.defaultValue as DateRange) ?? {}) : {})));
  const single = () => (!isRange() && props.value !== undefined ? (props.value as Date | null) : innerSingle());
  const range = () => (isRange() && props.value !== undefined ? (props.value as DateRange) : innerRange());
  const setSingle = (d: Date | null) => {
    setInnerSingle(d);
    (props.onChange as ((d: Date | null) => void) | undefined)?.(d);
  };
  const setRange = (r: DateRange) => {
    setInnerRange(r);
    (props.onChange as ((r: DateRange) => void) | undefined)?.(r);
  };

  const anchor = untrack(() => (isRange() ? range().from : single()) ?? undefined);
  const [innerMonth, setInnerMonth] = createSignal(startOfMonth(untrack(() => props.defaultMonth) ?? anchor ?? new Date()));
  const month = () => (props.month ? startOfMonth(props.month) : innerMonth());
  const setMonth = (m: Date) => {
    setInnerMonth(startOfMonth(m));
    props.onMonthChange?.(startOfMonth(m));
  };
  const count = () => props.numberOfMonths ?? 1;

  const [focused, setFocusedState] = createSignal(startOfDay(anchor ?? new Date()));
  const [hovered, setHovered] = createSignal<Date>();
  let focusRequest = false;
  const weekStartsOn = () => props.weekStartsOn ?? (mounted() ? localeWeekStart(props.locale) : 0);

  const isDisabled = (d: Date) =>
    (!!props.min && dayNum(d) < dayNum(props.min)) || (!!props.max && dayNum(d) > dayNum(props.max)) || !!props.isDateDisabled?.(d);

  const setFocused = (d: Date, move = false) => {
    setFocusedState(d);
    const mi = monthIndex(d);
    if (mi < monthIndex(month())) setMonth(d);
    else if (mi >= monthIndex(month()) + count()) setMonth(addMonths(d, -(count() - 1)));
    if (move) focusRequest = true;
  };

  const select = (d: Date) => {
    if (!isRange()) return setSingle(sameDay(single(), d) ? null : d);
    const r = range();
    if (!r.from || r.to || dayNum(d) < dayNum(r.from)) return setRange({ from: d, to: undefined });
    setRange({ from: r.from, to: d });
  };

  let root: HTMLDivElement | undefined;
  createEffect(
    () => [focused(), month()] as const,
    ([f]) => {
      if (!focusRequest) return;
      queueMicrotask(() => {
        const btn = root?.querySelector<HTMLButtonElement>(`button[data-date="${isoKey(f)}"]:not([data-outside])`);
        if (btn) {
          focusRequest = false;
          btn.focus({ preventScroll: true });
        }
      });
    },
  );

  const months = createMemo(() => Array.from({ length: count() }, (_, i) => addMonths(month(), i)));
  const canPrev = () => !props.min || monthIndex(month()) > monthIndex(props.min);
  const canNext = () => !props.max || monthIndex(months()[months().length - 1]) < monthIndex(props.max);
  const fmt = createMemo(() => ({
    title: new Intl.DateTimeFormat(locale(), { month: "long", year: "numeric" }),
    weekday: new Intl.DateTimeFormat(locale(), { weekday: "short" }),
    narrow: new Intl.DateTimeFormat(locale(), { weekday: "narrow" }),
    label: new Intl.DateTimeFormat(locale(), { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
  }));
  const today = startOfDay(new Date());
  const baseId = createUniqueId();

  const tabbable = () => {
    const visible = monthIndex(focused()) >= monthIndex(month()) && monthIndex(focused()) < monthIndex(month()) + count();
    return visible ? focused() : month();
  };

  const bounds = createMemo(() => {
    if (!isRange()) return { lo: undefined, hi: undefined };
    const r = range();
    const h = hovered();
    const previewEnd = r.from && !r.to && h && dayNum(h) >= dayNum(r.from) && !isDisabled(h) ? h : undefined;
    return {
      lo: r.from ? dayNum(r.from) : undefined,
      hi: r.to ? dayNum(r.to) : previewEnd ? dayNum(previewEnd) : undefined,
    };
  });

  const onKeyDown = (e: KeyboardEvent, d: Date) => {
    const dow = (d.getDay() - weekStartsOn() + 7) % 7;
    // In right-to-left the week runs right to left, so the horizontal arrows swap.
    const step = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -step),
      ArrowRight: () => addDays(d, step),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    };
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    const next = fn();
    setFocused(next, true);
    if (isRange() && range().from && !range().to) setHovered(next);
  };

  const rest = omit(
    props as CalendarSingleProps,
    "mode", "value", "defaultValue", "onChange", "defaultMonth", "month", "onMonthChange", "numberOfMonths", "min", "max",
    "isDateDisabled", "weekStartsOn", "locale", "showOutsideDays", "labels", "class",
  );

  return (
    <div
      ref={root}
      data-slot="calendar"
      data-mode={props.mode ?? "single"}
      class={cn("relative flex w-fit gap-4 text-ui", props.class)}
      onPointerLeave={() => setHovered(undefined)}
      {...rest}
    >
      <button
        type="button"
        aria-label={props.labels?.previousMonth ?? "Previous month"}
        disabled={!canPrev()}
        onClick={() => setMonth(addMonths(month(), -1))}
        class={cn(navButton, "absolute start-0 top-0 z-10")}
      >
        <ChevronLeftIcon class="rtl:rotate-180" />
      </button>
      <button
        type="button"
        aria-label={props.labels?.nextMonth ?? "Next month"}
        disabled={!canNext()}
        onClick={() => setMonth(addMonths(month(), 1))}
        class={cn(navButton, "absolute end-0 top-0 z-10")}
      >
        <ChevronRightIcon class="rtl:rotate-180" />
      </button>
      <For each={months()} keyed={false}>
        {(m: () => Date, mi: number) => {
          const weeks = createMemo(() => {
            const first = startOfMonth(m());
            const lead = (first.getDay() - weekStartsOn() + 7) % 7;
            const gridStart = addDays(first, -lead);
            return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, c) => addDays(gridStart, w * 7 + c)));
          });
          const hideOutside = () => props.showOutsideDays === false || count() > 1;
          return (
            <div class="flex flex-col gap-1">
              <div id={`${baseId}-${mi}`} aria-live="polite" class="flex h-7 items-center justify-center font-semibold">
                {fmt().title.format(m())}
              </div>
              <div role="grid" aria-labelledby={`${baseId}-${mi}`} class="flex flex-col gap-0.5">
                <div role="row" class="grid grid-cols-7">
                  <For each={weeks()[0]}>
                    {(d) => (
                      <div role="columnheader" aria-label={fmt().weekday.format(d)} class="flex h-6 items-center justify-center text-ui-xs font-medium text-muted-foreground">
                        {fmt().narrow.format(d)}
                      </div>
                    )}
                  </For>
                </div>
                <For each={weeks()}>
                  {(week) => (
                    <div role="row" class="grid grid-cols-7">
                      <For each={week}>
                        {(d) => {
                          const outside = () => !sameMonth(d, m());
                          const n = dayNum(d);
                          const selected = () => {
                            if (!isRange()) return sameDay(single(), d);
                            const { lo, hi } = bounds();
                            return lo === n || (hi === n && !!range().to);
                          };
                          const inRange = () => {
                            const { lo, hi } = bounds();
                            return lo !== undefined && hi !== undefined && n > lo && n < hi;
                          };
                          const edge = (which: "lo" | "hi") => {
                            const { lo, hi } = bounds();
                            return lo !== undefined && hi !== undefined && lo !== hi && n === (which === "lo" ? lo : hi);
                          };
                          const preview = () => isRange() && !range().to && bounds().hi === n && bounds().lo !== n;
                          return outside() && hideOutside() ? (
                            <div role="gridcell" class="size-8" />
                          ) : (
                            <div
                              role="gridcell"
                              aria-selected={selected() || (inRange() && !!range().to) ? "true" : undefined}
                              data-in-range={inRange() ? "" : undefined}
                              data-range-start={edge("lo") ? "" : undefined}
                              data-range-end={edge("hi") ? "" : undefined}
                              class="relative flex size-8 items-center justify-center data-in-range:bg-foreground/8 data-range-start:rounded-s-lg data-range-start:bg-foreground/8 data-range-end:rounded-e-lg data-range-end:bg-foreground/8"
                            >
                              <button
                                type="button"
                                data-date={isoKey(d)}
                                tabindex={sameDay(d, tabbable()) && !outside() ? 0 : -1}
                                disabled={isDisabled(d)}
                                aria-label={fmt().label.format(d)}
                                aria-current={sameDay(d, today) ? "date" : undefined}
                                aria-pressed={selected() ? "true" : undefined}
                                data-outside={outside() ? "" : undefined}
                                data-selected={selected() ? "" : undefined}
                                data-preview={preview() ? "" : undefined}
                                onClick={() => {
                                  setFocused(d);
                                  select(d);
                                }}
                                onPointerEnter={() => isRange() && range().from && !range().to && setHovered(d)}
                                onKeyDown={(e) => onKeyDown(e, d)}
                                class={cn(
                                  "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-lg tabular-nums outline-none transition-colors duration-instant",
                                  "hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring",
                                  "data-outside:text-muted-foreground/60",
                                  "data-preview:shadow-[inset_0_0_0_1.5px_var(--primary)]",
                                  "data-selected:animate-pop data-selected:bg-primary data-selected:font-semibold data-selected:text-primary-foreground data-selected:hover:bg-primary",
                                  "disabled:cursor-not-allowed disabled:text-muted-foreground/40 disabled:line-through disabled:hover:bg-transparent",
                                  "aria-[current=date]:not-data-selected:font-semibold aria-[current=date]:not-data-selected:underline aria-[current=date]:not-data-selected:underline-offset-4",
                                )}
                              >
                                {d.getDate()}
                              </button>
                            </div>
                          );
                        }}
                      </For>
                    </div>
                  )}
                </For>
              </div>
            </div>
          );
        }}
      </For>
    </div>
  );
}
