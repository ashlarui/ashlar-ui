
import { For, Match, Show, Switch, createContext, createMemo, createSignal, createUniqueId, flush, untrack, useContext } from "solid-js";
import { ControlSizeContext } from "@ashlar-ui/core/control-size";
import { PlusIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { DatePicker } from "./date-picker";
import { Input } from "./input";
import { MultiSelect, MultiSelectContent, MultiSelectTrigger } from "./multi-select";
import { NumberInput } from "./number-input";
import { SegmentedControl } from "./segmented-control";
import { Select, SelectContent, SelectTrigger, SelectValue } from "./select";

/*
 * Query Builder (Pro): rules ("Status is Paid", "Total is between 50 and 200") combined with
 * all / any, nested in groups up to `maxDepth`. Each field has a type that decides its operators
 * and value editor. The value is a plain JSON tree, so it can be stored, sent to an API or run
 * in the browser with `matchesQuery`; `formatQuery` reads it back as a sentence.
 *
 *   <QueryBuilder fields={fields} value={query()} onChange={setQuery} />
 *   rows.filter((row) => matchesQuery(row, query(), fields))
 *
 * Rows are keyed by id, so typing in a value never remounts its row. Adding a rule moves focus to
 * its field; removing one moves focus to the next row (or the one before), or to "Add rule".
 */

/* ───────────────────────── Types ───────────────────────── */

export type QueryFieldType = "text" | "number" | "date" | "select" | "boolean";
export type QueryOption = { value: string; label: string };

export type QueryField = {
  /** Key in the row, also stored in each rule. */
  name: string;
  label: string;
  type: QueryFieldType;
  /** Choices for a `select` field. */
  options?: readonly QueryOption[];
  /** Shown after a number value (e.g. "USD", "days"). */
  unit?: string;
};

export type QueryOperator =
  | "contains" | "not_contains" | "equals" | "not_equals" | "starts_with" | "ends_with"
  | "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "between"
  | "on" | "before" | "after" | "in_last"
  | "is" | "is_not" | "any_of" | "none_of"
  | "is_true" | "is_false"
  | "is_empty" | "is_not_empty";

/** Text, a number, an ISO date (`YYYY-MM-DD`), a list of option values, or a [from, to] pair. */
export type QueryValue = string | number | string[] | [number | null, number | null] | [string | null, string | null] | null;

export type QueryRule = { kind: "rule"; id: string; field: string; operator: QueryOperator; value: QueryValue };
export type QueryGroup = { kind: "group"; id: string; combinator: "and" | "or"; children: QueryNode[] };
export type QueryNode = QueryRule | QueryGroup;

/* ───────────────────────── Operators ───────────────────────── */

const OPERATORS: Record<QueryFieldType, { value: QueryOperator; label: string }[]> = {
  text: [
    { value: "contains", label: "contains" },
    { value: "not_contains", label: "does not contain" },
    { value: "equals", label: "is" },
    { value: "not_equals", label: "is not" },
    { value: "starts_with", label: "starts with" },
    { value: "ends_with", label: "ends with" },
    { value: "is_empty", label: "is empty" },
    { value: "is_not_empty", label: "is not empty" },
  ],
  number: [
    { value: "eq", label: "=" },
    { value: "neq", label: "≠" },
    { value: "gt", label: ">" },
    { value: "gte", label: "≥" },
    { value: "lt", label: "<" },
    { value: "lte", label: "≤" },
    { value: "between", label: "is between" },
    { value: "is_empty", label: "is empty" },
  ],
  date: [
    { value: "on", label: "is on" },
    { value: "before", label: "is before" },
    { value: "after", label: "is after" },
    { value: "between", label: "is between" },
    { value: "in_last", label: "is in the last" },
    { value: "is_empty", label: "is empty" },
  ],
  select: [
    { value: "is", label: "is" },
    { value: "is_not", label: "is not" },
    { value: "any_of", label: "is any of" },
    { value: "none_of", label: "is none of" },
  ],
  boolean: [
    { value: "is_true", label: "is true" },
    { value: "is_false", label: "is false" },
  ],
};

const NO_VALUE = new Set<QueryOperator>(["is_empty", "is_not_empty", "is_true", "is_false"]);

/** The operators a field type offers, in menu order. */
export function queryOperators(type: QueryFieldType) {
  return OPERATORS[type];
}

/** The empty value an operator starts with. */
function initialValue(op: QueryOperator): QueryValue {
  if (NO_VALUE.has(op)) return null;
  if (op === "between") return [null, null];
  if (op === "any_of" || op === "none_of") return [];
  return null;
}

let counter = 0;
const nextId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;

/** A new rule on `field`, with its type's first operator. */
export function createQueryRule(field: QueryField): QueryRule {
  const op = OPERATORS[field.type][0].value;
  return { kind: "rule", id: nextId("r"), field: field.name, operator: op, value: initialValue(op) };
}

/** A new group, empty unless `children` are given. */
export function createQueryGroup(combinator: "and" | "or" = "and", children: QueryNode[] = []): QueryGroup {
  return { kind: "group", id: nextId("g"), combinator, children };
}

/* ───────────────────────── Evaluating and formatting ───────────────────────── */

const isBlank = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
const dayOf = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  const d = v instanceof Date ? v : new Date(String(v).length === 10 ? `${v}T00:00:00` : String(v));
  return Number.isNaN(d.getTime()) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** Whether a rule has everything it needs. Incomplete rules are skipped when matching. */
export function isRuleComplete(rule: QueryRule): boolean {
  if (NO_VALUE.has(rule.operator)) return true;
  if (rule.operator === "between") return Array.isArray(rule.value) && rule.value[0] != null && rule.value[1] != null;
  if (rule.operator === "any_of" || rule.operator === "none_of") return Array.isArray(rule.value) && rule.value.length > 0;
  return !isBlank(rule.value);
}

function matchRule(row: Record<string, unknown>, rule: QueryRule, field: QueryField | undefined, today: number): boolean {
  if (!field || !isRuleComplete(rule)) return true;
  const raw = row[field.name];
  const v = rule.value;
  switch (rule.operator) {
    case "is_empty":
      return isBlank(raw);
    case "is_not_empty":
      return !isBlank(raw);
    case "is_true":
      return raw === true;
    case "is_false":
      return raw !== true;
  }
  if (field.type === "text") {
    const a = String(raw ?? "").toLowerCase();
    const b = String(v ?? "").toLowerCase();
    if (rule.operator === "contains") return a.includes(b);
    if (rule.operator === "not_contains") return !a.includes(b);
    if (rule.operator === "equals") return a === b;
    if (rule.operator === "not_equals") return a !== b;
    if (rule.operator === "starts_with") return a.startsWith(b);
    if (rule.operator === "ends_with") return a.endsWith(b);
  }
  if (field.type === "number") {
    const a = typeof raw === "number" ? raw : Number(raw);
    if (Number.isNaN(a)) return false;
    if (rule.operator === "between") {
      const [lo, hi] = v as [number, number];
      return a >= Math.min(lo, hi) && a <= Math.max(lo, hi);
    }
    const b = v as number;
    return { eq: a === b, neq: a !== b, gt: a > b, gte: a >= b, lt: a < b, lte: a <= b }[rule.operator as "eq"] ?? true;
  }
  if (field.type === "date") {
    const a = dayOf(raw);
    if (a == null) return false;
    if (rule.operator === "in_last") return a <= today && a > today - (v as number) * 86_400_000;
    if (rule.operator === "between") {
      const lo = dayOf((v as string[])[0])!;
      const hi = dayOf((v as string[])[1])!;
      return a >= Math.min(lo, hi) && a <= Math.max(lo, hi);
    }
    const b = dayOf(v)!;
    return { on: a === b, before: a < b, after: a > b }[rule.operator as "on"] ?? true;
  }
  if (field.type === "select") {
    const values = Array.isArray(raw) ? raw.map(String) : [String(raw ?? "")];
    if (rule.operator === "is") return values.includes(String(v));
    if (rule.operator === "is_not") return !values.includes(String(v));
    const list = v as string[];
    if (rule.operator === "any_of") return values.some((x) => list.includes(x));
    if (rule.operator === "none_of") return !values.some((x) => list.includes(x));
  }
  return true;
}

/** Runs a query against one row. Empty groups and incomplete rules match everything. */
export function matchesQuery(row: object, query: QueryGroup, fields: readonly QueryField[], today = new Date()): boolean {
  const byName = new Map(fields.map((f) => [f.name, f]));
  const day = dayOf(today)!;
  const run = (node: QueryNode): boolean => {
    if (node.kind === "rule") return matchRule(row as Record<string, unknown>, node, byName.get(node.field), day);
    const live = node.children.filter((c) => c.kind === "group" || isRuleComplete(c));
    if (!live.length) return true;
    return node.combinator === "and" ? live.every(run) : live.some(run);
  };
  return run(query);
}

const dateText = (v: unknown) => {
  const d = dayOf(v);
  return d == null ? "…" : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
};

/** Reads a query back as a sentence: `Status is Paid and (Total > 100 or Country is any of UK, DE)`. */
export function formatQuery(query: QueryGroup, fields: readonly QueryField[]): string {
  const byName = new Map(fields.map((f) => [f.name, f]));
  const optionLabel = (f: QueryField, v: string) => f.options?.find((o) => o.value === v)?.label ?? v;
  const rule = (r: QueryRule) => {
    const f = byName.get(r.field);
    if (!f) return "";
    const op = OPERATORS[f.type].find((o) => o.value === r.operator)?.label ?? r.operator;
    const v = r.value;
    let value = "";
    if (NO_VALUE.has(r.operator)) value = "";
    else if (r.operator === "between") {
      const [a, b] = (v as [unknown, unknown]) ?? [null, null];
      value = f.type === "date" ? `${dateText(a)} and ${dateText(b)}` : `${a ?? "…"} and ${b ?? "…"}`;
    } else if (r.operator === "in_last") value = `${v ?? "…"} days`;
    else if (Array.isArray(v)) value = v.length ? (v as string[]).map((x) => optionLabel(f, x)).join(", ") : "…";
    else if (f.type === "date") value = dateText(v);
    else if (f.type === "select") value = v == null ? "…" : optionLabel(f, String(v));
    else if (f.type === "text") value = v == null || v === "" ? "…" : `"${v}"`;
    else value = v == null ? "…" : `${v}${f.unit ? ` ${f.unit}` : ""}`;
    return [f.label, op, value].filter(Boolean).join(" ");
  };
  const group = (g: QueryGroup, nested: boolean): string => {
    const parts = g.children.map((c) => (c.kind === "rule" ? rule(c) : group(c, true))).filter(Boolean);
    if (!parts.length) return "";
    const text = parts.join(g.combinator === "and" ? " and " : " or ");
    return nested && parts.length > 1 ? `(${text})` : text;
  };
  return group(query, false);
}

/* ───────────────────────── Tree helpers ───────────────────────── */

function mapTree(node: QueryNode, id: string, fn: (n: QueryNode) => QueryNode | null): QueryNode | null {
  if (node.id === id) return fn(node);
  if (node.kind === "rule") return node;
  let changed = false;
  const children: QueryNode[] = [];
  for (const c of node.children) {
    const next = mapTree(c, id, fn);
    if (next !== c) changed = true;
    if (next) children.push(next);
  }
  return changed ? { ...node, children } : node;
}

function index(root: QueryGroup) {
  const map = new Map<string, { node: QueryNode; parent?: QueryGroup; depth: number }>();
  const walk = (n: QueryNode, parent: QueryGroup | undefined, depth: number) => {
    map.set(n.id, { node: n, parent, depth });
    if (n.kind === "group") n.children.forEach((c) => walk(c, n, depth + 1));
  };
  walk(root, undefined, 0);
  return map;
}

/* ───────────────────────── Component ───────────────────────── */

export type QueryBuilderLabels = {
  where: string;
  and: string;
  or: string;
  matchAll: string;
  matchAny: string;
  match: string;
  ofTheseRules: string;
  addRule: string;
  addGroup: string;
  removeRule: (summary: string) => string;
  removeGroup: string;
  field: string;
  operator: string;
  value: string;
  from: string;
  to: string;
  days: string;
  empty: string;
};

export const QUERY_BUILDER_LABELS: QueryBuilderLabels = {
  where: "Where",
  and: "and",
  or: "or",
  matchAll: "All",
  matchAny: "Any",
  match: "Match",
  ofTheseRules: "of these rules",
  addRule: "Add rule",
  addGroup: "Add group",
  removeRule: (s) => `Remove rule: ${s}`,
  removeGroup: "Remove group",
  field: "Field",
  operator: "Condition",
  value: "Value",
  from: "From",
  to: "To",
  days: "days",
  empty: "No rules yet. Everything matches.",
};

export type QueryBuilderProps = {
  fields: readonly QueryField[];
  value?: QueryGroup;
  defaultValue?: QueryGroup;
  onChange?: (query: QueryGroup) => void;
  /** How deep groups may nest. 1 allows no nested groups. Default 3. */
  maxDepth?: number;
  /** Show the query as a sentence under the rules. Default false. */
  summary?: boolean;
  disabled?: boolean;
  labels?: Partial<QueryBuilderLabels>;
  "aria-label"?: string;
  class?: string;
};

type Ctx = {
  fields: () => readonly QueryField[];
  field: (name: string) => QueryField | undefined;
  entry: (id: string) => { node: QueryNode; parent?: QueryGroup; depth: number } | undefined;
  update: (id: string, fn: (n: QueryNode) => QueryNode | null) => void;
  labels: () => QueryBuilderLabels;
  maxDepth: () => number;
  disabled: () => boolean;
  root: () => QueryGroup;
  focusNode: (id: string) => void;
};
const QueryContext = createContext<Ctx>();
const useQuery = () => useContext(QueryContext)!;

export function QueryBuilder(props: QueryBuilderProps) {
  const [inner, setInner] = createSignal<QueryGroup>(untrack(() => props.defaultValue ?? createQueryGroup()));
  const root = () => props.value ?? inner();
  const map = createMemo(() => index(root()));
  const byName = createMemo(() => new Map(props.fields.map((f) => [f.name, f])));
  const labels = createMemo(() => ({ ...QUERY_BUILDER_LABELS, ...props.labels }));
  let el!: HTMLDivElement;

  const commit = (next: QueryGroup) => {
    if (props.value === undefined) setInner(next);
    props.onChange?.(next);
  };

  const ctx: Ctx = {
    fields: () => props.fields,
    field: (name) => byName().get(name),
    entry: (id) => map().get(id),
    update: (id, fn) => {
      const next = mapTree(root(), id, fn) as QueryGroup | null;
      if (next && next !== root()) commit(next);
    },
    labels,
    maxDepth: () => props.maxDepth ?? 3,
    disabled: () => !!props.disabled,
    root,
    focusNode: (id) => {
      flush();
      const target = el.querySelector<HTMLElement>(`[data-query-node="${id}"] button, [data-query-node="${id}"] input`);
      target?.focus();
    },
  };

  return (
    <QueryContext value={ctx}>
      <ControlSizeContext value="sm">
        <div
          ref={el}
          data-slot="query-builder"
          role="group"
          aria-label={props["aria-label"] ?? "Query"}
          class={cn("@container flex min-w-0 flex-col gap-3 text-ui", props.class)}
        >
          <GroupView id={root().id} />
          <Show when={props.summary && formatQuery(root(), props.fields)}>
            {(text) => (
              <p data-slot="query-builder-summary" aria-live="polite" class="rounded-control-md bg-muted px-2.5 py-1.5 text-ui-sm text-muted-foreground">
                {text()}
              </p>
            )}
          </Show>
        </div>
      </ControlSizeContext>
    </QueryContext>
  );
}

function GroupView(props: { id: string }) {
  const q = useQuery();
  const entry = () => q.entry(props.id);
  const group = () => entry()?.node as QueryGroup | undefined;
  const depth = () => entry()?.depth ?? 0;
  const childIds = createMemo(() => group()?.children.map((c) => c.id) ?? []);
  const nested = () => depth() > 0;

  const addRule = () => {
    const first = q.fields()[0];
    if (!first) return;
    const rule = createQueryRule(first);
    q.update(props.id, (n) => ({ ...(n as QueryGroup), children: [...(n as QueryGroup).children, rule] }));
    q.focusNode(rule.id);
  };
  const addGroup = () => {
    const first = q.fields()[0];
    if (!first) return;
    const rule = createQueryRule(first);
    const g = createQueryGroup(group()?.combinator === "and" ? "or" : "and", [rule]);
    q.update(props.id, (n) => ({ ...(n as QueryGroup), children: [...(n as QueryGroup).children, g] }));
    q.focusNode(g.id);
  };
  const removeGroup = () => {
    const parent = entry()?.parent;
    const siblings = parent?.children ?? [];
    const i = siblings.findIndex((c) => c.id === props.id);
    const next = siblings[i + 1] ?? siblings[i - 1];
    q.update(props.id, () => null);
    if (next) q.focusNode(next.id);
    else if (parent) q.focusNode(`add-${parent.id}`);
  };

  const combinatorControl = () => (
    <SegmentedControl
      ariaLabel={nested() ? "Match in this group" : "Match"}
      size="sm"
      value={group()?.combinator ?? "and"}
      onChange={(v) => q.update(props.id, (n) => ({ ...(n as QueryGroup), combinator: v as "and" | "or" }))}
      options={[
        { value: "and", label: q.labels().matchAll, disabled: q.disabled() },
        { value: "or", label: q.labels().matchAny, disabled: q.disabled() },
      ]}
    />
  );

  return (
    <Show when={group()}>
      <div
        data-slot="query-builder-group"
        data-query-node={props.id}
        data-depth={depth()}
        role={nested() ? "group" : undefined}
        aria-label={nested() ? `Group, match ${group()!.combinator === "and" ? "all" : "any"}` : undefined}
        class={cn("flex min-w-0 flex-col gap-2", nested() && "border-s-2 border-border ps-3")}
      >
        <div class="flex min-h-7 flex-wrap items-center gap-2 text-muted-foreground">
          <span>{q.labels().match}</span>
          {combinatorControl()}
          <span>{q.labels().ofTheseRules}</span>
          <Show when={nested()}>
            <Button
              variant="ghost"
              size="icon-xs"
              class="ms-auto text-muted-foreground"
              aria-label={q.labels().removeGroup}
              disabled={q.disabled()}
              onClick={removeGroup}
            >
              <XIcon />
            </Button>
          </Show>
        </div>

        <Show when={childIds().length > 0} fallback={<p class="py-1 text-ui-sm text-muted-foreground">{q.labels().empty}</p>}>
          <ul class="flex min-w-0 flex-col gap-2">
            <For each={childIds()}>
              {(id, i) => (
                <li class="flex min-w-0 items-start gap-2">
                  <span class="w-12 shrink-0 pt-1.5 text-end text-ui-sm text-muted-foreground" aria-hidden="true">
                    {i() === 0 ? q.labels().where : group()!.combinator === "and" ? q.labels().and : q.labels().or}
                  </span>
                  <div class="min-w-0 flex-1">
                    <Show when={q.entry(id)?.node.kind === "group"} fallback={<RuleView id={id} />}>
                      <GroupView id={id} />
                    </Show>
                  </div>
                </li>
              )}
            </For>
          </ul>
        </Show>

        <div data-query-node={`add-${props.id}`} class={cn("flex flex-wrap items-center gap-1", childIds().length > 0 && "ps-14")}>
          <Button variant="ghost" size="sm" class="text-muted-foreground" disabled={q.disabled()} onClick={addRule}>
            <PlusIcon data-icon="inline-start" />
            {q.labels().addRule}
          </Button>
          <Show when={depth() + 1 < q.maxDepth()}>
            <Button variant="ghost" size="sm" class="text-muted-foreground" disabled={q.disabled()} onClick={addGroup}>
              <PlusIcon data-icon="inline-start" />
              {q.labels().addGroup}
            </Button>
          </Show>
        </div>
      </div>
    </Show>
  );
}

/** A Select over plain `{ value, label }` options, holding the value as a string. */
function Pick(props: { options: readonly { value: string; label: string }[]; value: string | null; onChange: (v: string) => void; label: string; class?: string; disabled?: boolean }) {
  const selected = () => props.options.find((o) => o.value === props.value) ?? null;
  return (
    <div class={cn("min-w-0", props.class)}>
    <Select
      options={props.options as { value: string; label: string }[]}
      optionValue="value"
      optionTextValue="label"
      value={selected()}
      onChange={(o: { value: string } | null) => o && props.onChange(o.value)}
      aria-label={props.label}
      disabled={props.disabled}
    >
      <SelectTrigger class="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent />
    </Select>
    </div>
  );
}

const toIso = (d: Date | null) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : null;
const fromIso = (v: unknown) => {
  const t = dayOf(v);
  return t == null ? null : new Date(t);
};

function RuleView(props: { id: string }) {
  const q = useQuery();
  const rule = () => q.entry(props.id)?.node as QueryRule | undefined;
  const field = () => (rule() ? q.field(rule()!.field) : undefined);
  const fieldOptions = createMemo(() => q.fields().map((f) => ({ value: f.name, label: f.label })));
  const opOptions = () => (field() ? OPERATORS[field()!.type] : []);
  const set = (patch: Partial<QueryRule>) => q.update(props.id, (n) => ({ ...(n as QueryRule), ...patch }));
  const summary = () => (rule() ? formatQuery({ kind: "group", id: "", combinator: "and", children: [rule()!] }, q.fields()) : "");
  const valueId = createUniqueId();

  const changeField = (name: string) => {
    const f = q.field(name);
    if (!f || f.name === rule()?.field) return;
    const sameType = field()?.type === f.type;
    if (sameType && f.type !== "select") set({ field: name });
    else {
      const op = OPERATORS[f.type][0].value;
      set({ field: name, operator: op, value: initialValue(op) });
    }
  };
  const changeOp = (op: string) => {
    const cur = rule()!;
    const keep = (op === "between") === (cur.operator === "between") && (op === "any_of" || op === "none_of") === (cur.operator === "any_of" || cur.operator === "none_of") && op !== "in_last" && cur.operator !== "in_last";
    set({ operator: op as QueryOperator, value: keep && !NO_VALUE.has(op as QueryOperator) ? cur.value : initialValue(op as QueryOperator) });
  };
  const remove = () => {
    const parent = q.entry(props.id)?.parent;
    const siblings = parent?.children ?? [];
    const i = siblings.findIndex((c) => c.id === props.id);
    const next = siblings[i + 1] ?? siblings[i - 1];
    q.update(props.id, () => null);
    q.focusNode(next ? next.id : `add-${parent?.id}`);
  };

  const pair = () => (Array.isArray(rule()?.value) ? (rule()!.value as [unknown, unknown]) : [null, null]);
  const setPair = (i: 0 | 1, v: unknown) => {
    const p = [...pair()] as [unknown, unknown];
    p[i] = v;
    set({ value: p as QueryValue });
  };

  return (
    <Show when={rule() && field()}>
      <div data-slot="query-builder-rule" data-query-node={props.id} role="group" aria-label={summary()} class="flex min-w-0 flex-wrap items-center gap-1.5 @lg:flex-nowrap">
        <Pick label={q.labels().field} options={fieldOptions()} value={rule()!.field} onChange={changeField} class="w-36 shrink-0" disabled={q.disabled()} />
        <Pick label={q.labels().operator} options={opOptions()} value={rule()!.operator} onChange={changeOp} class="w-36 shrink-0" disabled={q.disabled()} />
        <div id={valueId} class="flex min-w-0 flex-1 items-center gap-1.5">
          <Switch>
            <Match when={NO_VALUE.has(rule()!.operator)}>{null}</Match>
            <Match when={field()!.type === "text"}>
              <Input
                aria-label={`${field()!.label} ${q.labels().value}`}
                value={(rule()!.value as string) ?? ""}
                onInput={(e) => set({ value: e.currentTarget.value })}
                disabled={q.disabled()}
                class="w-full min-w-32"
              />
            </Match>
            <Match when={rule()!.operator === "between" && field()!.type === "number"}>
              <NumberInput aria-label={`${field()!.label} ${q.labels().from}`} value={pair()[0] as number | null} onChange={(v) => setPair(0, v)} unit={field()!.unit} disabled={q.disabled()} class="min-w-24 flex-1" />
              <span class="text-ui-sm text-muted-foreground">{q.labels().and}</span>
              <NumberInput aria-label={`${field()!.label} ${q.labels().to}`} value={pair()[1] as number | null} onChange={(v) => setPair(1, v)} unit={field()!.unit} disabled={q.disabled()} class="min-w-24 flex-1" />
            </Match>
            <Match when={rule()!.operator === "between" && field()!.type === "date"}>
              <DatePicker aria-label={`${field()!.label} ${q.labels().from}`} value={fromIso(pair()[0])} onChange={(d) => setPair(0, toIso(d))} disabled={q.disabled()} class="min-w-32 flex-1" />
              <span class="text-ui-sm text-muted-foreground">{q.labels().and}</span>
              <DatePicker aria-label={`${field()!.label} ${q.labels().to}`} value={fromIso(pair()[1])} onChange={(d) => setPair(1, toIso(d))} disabled={q.disabled()} class="min-w-32 flex-1" />
            </Match>
            <Match when={rule()!.operator === "in_last"}>
              <NumberInput aria-label={`${field()!.label}, number of ${q.labels().days}`} value={rule()!.value as number | null} onChange={(v) => set({ value: v })} min={1} unit={q.labels().days} disabled={q.disabled()} class="w-32" />
            </Match>
            <Match when={field()!.type === "number"}>
              <NumberInput aria-label={`${field()!.label} ${q.labels().value}`} value={rule()!.value as number | null} onChange={(v) => set({ value: v })} unit={field()!.unit} disabled={q.disabled()} class="min-w-28 flex-1" />
            </Match>
            <Match when={field()!.type === "date"}>
              <DatePicker aria-label={`${field()!.label} ${q.labels().value}`} value={fromIso(rule()!.value)} onChange={(d) => set({ value: toIso(d) })} disabled={q.disabled()} class="min-w-32 flex-1" />
            </Match>
            <Match when={field()!.type === "select" && (rule()!.operator === "any_of" || rule()!.operator === "none_of")}>
              <MultiSelect
                options={(field()!.options ?? []) as QueryOption[]}
                optionValue="value"
                optionTextValue="label"
                optionLabel="label"
                value={(field()!.options ?? []).filter((o) => ((rule()!.value as string[]) ?? []).includes(o.value)) as QueryOption[]}
                onChange={(opts: QueryOption[]) => set({ value: opts.map((o) => o.value) })}
                disabled={q.disabled()}
              >
                <MultiSelectTrigger aria-label={`${field()!.label} ${q.labels().value}`} class="min-w-40 flex-1" />
                <MultiSelectContent />
              </MultiSelect>
            </Match>
            <Match when={field()!.type === "select"}>
              <Pick
                label={`${field()!.label} ${q.labels().value}`}
                options={field()!.options ?? []}
                value={(rule()!.value as string) ?? null}
                onChange={(v) => set({ value: v })}
                class="min-w-32 flex-1"
                disabled={q.disabled()}
              />
            </Match>
          </Switch>
        </div>
        <Button variant="ghost" size="icon-sm" class="shrink-0 text-muted-foreground" aria-label={q.labels().removeRule(summary())} disabled={q.disabled()} onClick={remove}>
          <XIcon />
        </Button>
      </div>
    </Show>
  );
}

