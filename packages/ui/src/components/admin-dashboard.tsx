import type { JSX } from "@solidjs/web";
import { For, Match, Switch, createMemo, createSignal } from "solid-js";
import {
  BellIcon,
  BoxIcon,
  CartIcon,
  ChartIcon,
  CreditCardIcon,
  DownloadIcon,
  HomeIcon,
  SettingsIcon,
  UsersIcon,
} from "../icons";
import { NavMenuItem } from "../lib/nav-menu";
import { cn } from "../lib/utils";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarFooter,
  AppShellSidebarGroup,
  AppShellSidebarGroupLabel,
  AppShellSidebarHeader,
  AppShellSidebarItem,
  AppShellSidebarMenu,
  AppShellTrigger,
} from "./app-shell";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Area, AreaChart, ChartTooltip, Grid, XAxis, YAxis } from "./charts/area-chart";
import { DataTable, type DataTableColumn } from "./data-table";
import { EmptyState } from "./empty-state";
import { SearchButton } from "./search-button";
import { SegmentedControl } from "./segmented-control";
import {
  StatCard,
  StatCardDelta,
  StatCardFooter,
  StatCardHeader,
  StatCardHint,
  StatCardLabel,
  StatCardSparkline,
  StatCardValue,
} from "./stat-card";
import { UserMenu } from "./user-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

/*
 * Admin Dashboard (Pro template): a complete store back office on one page. An inset App Shell
 * with workspace, navigation and account, then an Overview (four KPIs, revenue over time, top
 * products, recent orders), plus Orders and Customers tables. The range control re-cuts every
 * number on the Overview. Sample data is generated in this file: swap `sampleData()` for yours.
 *
 *   <AdminDashboard />                      // fills the viewport (sticky sidebar, mobile drawer)
 *   <AdminDashboard frame="window" />       // a bounded frame, e.g. inside a preview
 *
 * shortcut: Products, Reports, Team and Billing are empty states; fill them with your own pages
 * (or the Pro blocks as they land).
 */

/* ───────────────────────── Data ───────────────────────── */

export type AdminOrderStatus = "paid" | "pending" | "refunded" | "failed";
export type AdminOrder = { id: string; customer: string; email: string; date: Date; items: number; total: number; status: AdminOrderStatus };
export type AdminCustomer = { id: string; name: string; email: string; orders: number; spent: number; joined: Date; segment: "New" | "Returning" | "VIP" };
export type AdminProduct = { id: string; name: string; units: number; revenue: number };
export type AdminDay = { date: Date; revenue: number; orders: number; customers: number; refunds: number };
export type AdminDashboardData = { days: AdminDay[]; orders: AdminOrder[]; customers: AdminCustomer[]; products: AdminProduct[] };

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const FIRST = ["Ada", "Ben", "Chloe", "Diego", "Elif", "Farah", "Gus", "Hana", "Ivan", "Jules", "Kai", "Lena", "Mateo", "Nora", "Omar", "Priya", "Quinn", "Rosa", "Sam", "Tara", "Uma", "Vik", "Wren", "Yara"];
const LAST = ["Okafor", "Lindqvist", "Moreau", "Santos", "Yilmaz", "Haddad", "Becker", "Sato", "Petrov", "Laurent", "Nakamura", "Fischer"];
const PRODUCTS = ["Linen field jacket", "Merino crew", "Canvas tote", "Selvedge denim", "Wool beanie", "Oxford shirt", "Trail runner", "Leather belt"];

/** Deterministic sample data: 180 days of store activity ending today. */
export function sampleData(today = new Date()): AdminDashboardData {
  const r = rng(7);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 179);
  let base = 3200;
  const days: AdminDay[] = Array.from({ length: 180 }, (_, i) => {
    base *= 1 + 0.004 + (r() - 0.5) * 0.06;
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const weekend = date.getDay() === 0 || date.getDay() === 6 ? 1.08 : 1;
    const revenue = Math.round(base * weekend * (0.94 + r() * 0.12));
    const orders = Math.round(revenue / (68 + r() * 14));
    return { date, revenue, orders, customers: Math.round(orders * (0.28 + r() * 0.1)), refunds: Math.round(orders * (0.015 + r() * 0.02)) };
  });
  const customers: AdminCustomer[] = Array.from({ length: 48 }, (_, i) => {
    const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`;
    const orders = 1 + Math.floor(r() * 18);
    return {
      id: `cus_${1040 + i}`,
      name,
      email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
      orders,
      spent: Math.round(orders * (55 + r() * 90)),
      joined: new Date(start.getFullYear(), start.getMonth(), start.getDate() + Math.floor(r() * 170)),
      segment: orders > 12 ? "VIP" : orders > 3 ? "Returning" : "New",
    };
  });
  const statuses: AdminOrderStatus[] = ["paid", "paid", "paid", "paid", "pending", "pending", "refunded", "failed"];
  const orders: AdminOrder[] = Array.from({ length: 60 }, (_, i) => {
    const c = customers[Math.floor(r() * customers.length)];
    const items = 1 + Math.floor(r() * 4);
    return {
      id: `#${20480 - i}`,
      customer: c.name,
      email: c.email,
      date: new Date(today.getTime() - i * 3.1 * 3600_000 - r() * 3600_000),
      items,
      total: Math.round(items * (38 + r() * 110) * 100) / 100,
      status: statuses[Math.floor(r() * statuses.length)],
    };
  });
  const products = PRODUCTS.map((name, i) => {
    const units = Math.round(420 / (1 + i * 0.45) + r() * 40);
    return { id: `p${i}`, name, units, revenue: Math.round(units * (40 + r() * 120)) };
  }).sort((a, b) => b.revenue - a.revenue);
  return { days, orders, customers, products };
}

/* ───────────────────────── Formatting ───────────────────────── */

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const num = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const dateOnly = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

const pct = (now: number, before: number) => (before === 0 ? 0 : Math.round(((now - before) / before) * 1000) / 10);
const sum = (rows: AdminDay[], key: keyof Omit<AdminDay, "date">) => rows.reduce((t, d) => t + d[key], 0);

const STATUS_BADGE = { paid: "success-soft", pending: "outline", refunded: "chip", failed: "destructive-soft" } as const;

/* ───────────────────────── Overview ───────────────────────── */

export type AdminRange = "7d" | "30d" | "90d";
const RANGE_DAYS: Record<AdminRange, number> = { "7d": 7, "30d": 30, "90d": 90 };

/** Section heading on the page background: title, a muted line and actions at the end. */
function SectionHeading(props: { title: string; description?: JSX.Element; actions?: JSX.Element; level?: "h1" | "h2" }) {
  return (
    <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div class="flex min-w-0 flex-col gap-0.5">
        {props.level === "h1" ? (
          <h1 class="text-xl font-semibold tracking-tight">{props.title}</h1>
        ) : (
          <h2 class="text-ui-lg font-semibold">{props.title}</h2>
        )}
        {props.description && <p class="text-ui text-muted-foreground">{props.description}</p>}
      </div>
      {props.actions && <div class="flex items-center gap-2">{props.actions}</div>}
    </div>
  );
}

function orderColumns(): DataTableColumn<AdminOrder>[] {
  return [
    { key: "id", header: "Order", width: 90, sortable: true, cell: (o) => <span class="font-medium tabular-nums">{o.id}</span> },
    {
      key: "customer",
      header: "Customer",
      width: 200,
      grow: true,
      sortable: true,
      cell: (o) => (
        <div class="flex min-w-0 flex-col">
          <span class="truncate">{o.customer}</span>
          <span class="truncate text-ui-sm text-muted-foreground">{o.email}</span>
        </div>
      ),
    },
    { key: "date", header: "Date", width: 140, sortable: true, cell: (o) => <span class="text-muted-foreground tabular-nums">{dateTime.format(o.date)}</span> },
    {
      key: "status",
      header: "Status",
      width: 110,
      sortable: true,
      cell: (o) => (
        <Badge size="sm" variant={STATUS_BADGE[o.status]} class="capitalize">
          {o.status}
        </Badge>
      ),
    },
    { key: "items", header: "Items", width: 70, align: "right", sortable: true, cell: (o) => <span class="tabular-nums">{o.items}</span> },
    { key: "total", header: "Total", width: 100, align: "right", sortable: true, cell: (o) => <span class="tabular-nums">{usdCents.format(o.total)}</span> },
  ];
}

const statusFilter = {
  key: "status",
  label: "Status",
  options: (["paid", "pending", "refunded", "failed"] as const).map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })),
};

export function AdminOverview(props: { data: AdminDashboardData; range?: AdminRange; onRangeChange?: (range: AdminRange) => void }) {
  const [innerRange, setInnerRange] = createSignal<AdminRange>("30d");
  const range = () => props.range ?? innerRange();
  const setRange = (r: AdminRange) => {
    if (props.range === undefined) setInnerRange(r);
    props.onRangeChange?.(r);
  };
  const n = () => RANGE_DAYS[range()];
  const current = createMemo(() => props.data.days.slice(-n()));
  const previous = createMemo(() => props.data.days.slice(-2 * n(), -n()));

  const kpis = createMemo(() => {
    const cur = current();
    const prev = previous();
    const refundRate = (rows: AdminDay[]) => (sum(rows, "orders") ? (sum(rows, "refunds") / sum(rows, "orders")) * 100 : 0);
    return [
      { label: "Revenue", value: usd.format(sum(cur, "revenue")), delta: pct(sum(cur, "revenue"), sum(prev, "revenue")), trend: cur.map((d) => d.revenue), invert: false },
      { label: "Orders", value: num.format(sum(cur, "orders")), delta: pct(sum(cur, "orders"), sum(prev, "orders")), trend: cur.map((d) => d.orders), invert: false },
      { label: "New customers", value: num.format(sum(cur, "customers")), delta: pct(sum(cur, "customers"), sum(prev, "customers")), trend: cur.map((d) => d.customers), invert: false },
      {
        label: "Refund rate",
        value: `${refundRate(cur).toFixed(1)}%`,
        delta: Math.round((refundRate(cur) - refundRate(prev)) * 10) / 10,
        trend: cur.map((d) => (d.orders ? d.refunds / d.orders : 0)),
        invert: true,
      },
    ];
  });

  const totalProducts = createMemo(() => props.data.products.reduce((t, p) => t + p.revenue, 0));

  return (
    <div class="@container flex flex-col gap-6 p-4">
      <SectionHeading
        level="h1"
        title="Overview"
        description={`Store performance for the last ${n()} days, against the ${n()} days before.`}
        actions={
          <>
            <SegmentedControl
              ariaLabel="Date range"
              size="sm"
              value={range()}
              onChange={(v) => setRange(v as AdminRange)}
              options={[
                { value: "7d", label: "7 days" },
                { value: "30d", label: "30 days" },
                { value: "90d", label: "90 days" },
              ]}
            />
            <Button size="sm" variant="secondary">
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
          </>
        }
      />

      <div class="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-4">
        <For each={kpis()}>
          {(k) => (
            <StatCard>
              <StatCardHeader>
                <StatCardLabel>{k.label}</StatCardLabel>
                <StatCardDelta value={k.delta} invert={k.invert} />
              </StatCardHeader>
              <StatCardValue>{k.value}</StatCardValue>
              <StatCardFooter>
                <StatCardHint>vs. previous {n()} days</StatCardHint>
                <StatCardSparkline values={k.trend} />
              </StatCardFooter>
            </StatCard>
          )}
        </For>
      </div>

      <div class="grid gap-3 @4xl:grid-cols-3">
        <Card class="@4xl:col-span-2">
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>Daily gross sales, {usd.format(sum(current(), "revenue"))} in total.</CardDescription>
          </CardHeader>
          <CardContent>
            <AreaChart
              data={current()}
              height={240}
              yDomainMode="floating"
              aria-label={`Daily revenue for the last ${n()} days`}
              formatValue={(v) => usd.format(v)}
            >
              <Grid />
              <Area dataKey="revenue" label="Revenue" />
              <XAxis />
              <YAxis formatValue={(v) => `$${compact.format(v)}`} />
              <ChartTooltip />
            </AreaChart>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top products</CardTitle>
            <CardDescription>By revenue, all time.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol class="flex flex-col divide-y divide-border-subtle">
              <For each={props.data.products.slice(0, 6)}>
                {(p, i) => (
                  <li class="flex items-center gap-3 py-2 text-ui first:pt-0 last:pb-0">
                    <span class="w-4 shrink-0 text-ui-sm text-fg-tertiary tabular-nums">{i() + 1}</span>
                    <div class="flex min-w-0 flex-1 flex-col">
                      <span class="truncate font-medium">{p.name}</span>
                      <span class="text-ui-sm text-muted-foreground tabular-nums">{num.format(p.units)} sold</span>
                    </div>
                    <div class="flex flex-col items-end">
                      <span class="tabular-nums">{usd.format(p.revenue)}</span>
                      <span class="text-ui-sm text-muted-foreground tabular-nums">{Math.round((p.revenue / totalProducts()) * 100)}%</span>
                    </div>
                  </li>
                )}
              </For>
            </ol>
          </CardContent>
        </Card>
      </div>

      <section class="flex flex-col gap-3">
        <SectionHeading title="Recent orders" description="The latest orders across every channel." />
        <DataTable
          aria-label="Recent orders"
          data={props.data.orders}
          columns={orderColumns()}
          getRowId={(o) => o.id}
          filters={[statusFilter]}
          defaultSort={{ key: "date", direction: "desc" }}
          defaultPageSize={6}
          pageSizeOptions={[6, 12, 24]}
          noun="orders"
          searchText={(o) => `${o.id} ${o.customer} ${o.email}`}
        />
      </section>
    </div>
  );
}

/* ───────────────────────── Orders and customers ───────────────────────── */

export function AdminOrders(props: { data: AdminDashboardData }) {
  const totals = createMemo(() => {
    const paid = props.data.orders.filter((o) => o.status === "paid");
    return { count: props.data.orders.length, paid: paid.reduce((t, o) => t + o.total, 0) };
  });
  return (
    <div class="flex flex-col gap-4 p-4">
      <SectionHeading level="h1" title="Orders" description={`${totals().count} orders, ${usdCents.format(totals().paid)} paid.`} />
      <DataTable
        aria-label="Orders"
        data={props.data.orders}
        columns={orderColumns()}
        getRowId={(o) => o.id}
        filters={[statusFilter]}
        defaultSort={{ key: "date", direction: "desc" }}
        defaultPageSize={12}
        pageSizeOptions={[12, 24, 48]}
        selectable
        noun="orders"
        searchText={(o) => `${o.id} ${o.customer} ${o.email}`}
      />
    </div>
  );
}

const SEGMENT_BADGE = { New: "outline", Returning: "chip", VIP: "success-soft" } as const;

export function AdminCustomers(props: { data: AdminDashboardData }) {
  const columns: DataTableColumn<AdminCustomer>[] = [
    {
      key: "name",
      header: "Customer",
      width: 220,
      grow: true,
      sortable: true,
      hideable: false,
      cell: (c) => (
        <div class="flex min-w-0 flex-col">
          <span class="truncate font-medium">{c.name}</span>
          <span class="truncate text-ui-sm text-muted-foreground">{c.email}</span>
        </div>
      ),
    },
    { key: "segment", header: "Segment", width: 110, sortable: true, cell: (c) => <Badge size="sm" variant={SEGMENT_BADGE[c.segment]}>{c.segment}</Badge> },
    { key: "joined", header: "Joined", width: 130, sortable: true, cell: (c) => <span class="text-muted-foreground tabular-nums">{dateOnly.format(c.joined)}</span> },
    { key: "orders", header: "Orders", width: 80, align: "right", sortable: true, cell: (c) => <span class="tabular-nums">{c.orders}</span> },
    { key: "spent", header: "Spent", width: 100, align: "right", sortable: true, cell: (c) => <span class="tabular-nums">{usd.format(c.spent)}</span> },
  ];
  return (
    <div class="flex flex-col gap-4 p-4">
      <SectionHeading level="h1" title="Customers" description={`${props.data.customers.length} customers.`} />
      <DataTable
        aria-label="Customers"
        data={props.data.customers}
        columns={columns}
        getRowId={(c) => c.id}
        filters={[{ key: "segment", label: "Segment", options: ["New", "Returning", "VIP"].map((s) => ({ value: s, label: s })) }]}
        defaultSort={{ key: "spent", direction: "desc" }}
        defaultPageSize={12}
        pageSizeOptions={[12, 24, 48]}
        noun="customers"
        searchText={(c) => `${c.name} ${c.email}`}
      />
    </div>
  );
}

/* ───────────────────────── Shell ───────────────────────── */

export type AdminPage = "overview" | "orders" | "customers" | "products" | "reports" | "team" | "billing" | "settings";

const PAGE_TITLES: Record<AdminPage, string> = {
  overview: "Overview",
  orders: "Orders",
  customers: "Customers",
  products: "Products",
  reports: "Reports",
  team: "Team",
  billing: "Billing",
  settings: "Settings",
};

export type AdminDashboardProps = {
  /** `page` fills the viewport with a sticky sidebar and a mobile drawer; `window` is a bounded frame. Default `page`. */
  frame?: "page" | "window";
  /** Data for every page. Default: generated sample data. */
  data?: AdminDashboardData;
  /** Open page. Leave unset to let the sidebar drive it. */
  page?: AdminPage;
  defaultPage?: AdminPage;
  onPageChange?: (page: AdminPage) => void;
  user?: { name: string; email?: string; image?: string };
  class?: string;
};

const WORKSPACES = [
  { id: "northwind", name: "Northwind Supply", plan: "Store · 12 seats" },
  { id: "outpost", name: "Outpost Goods", plan: "Store · 3 seats" },
];

export function AdminDashboard(props: AdminDashboardProps) {
  const data = createMemo(() => props.data ?? sampleData());
  const [innerPage, setInnerPage] = createSignal<AdminPage>(props.defaultPage ?? "overview");
  const page = () => props.page ?? innerPage();
  const go = (p: AdminPage) => {
    if (props.page === undefined) setInnerPage(p);
    props.onPageChange?.(p);
  };
  const [workspace, setWorkspace] = createSignal("northwind");
  const item = (p: AdminPage) => ({ active: page() === p, onClick: () => go(p), "aria-current": page() === p ? ("page" as const) : undefined });
  const pendingOrders = createMemo(() => data().orders.filter((o) => o.status === "pending").length);
  const user = () => props.user ?? { name: "Dana Chen", email: "dana@northwind.dev" };

  return (
    <AppShell variant={props.frame ?? "page"} layout="inset" class={cn(props.frame === "window" && "h-full w-full", props.class)}>
      <AppShellHeader leading={<AppShellTrigger />}>
        <nav aria-label="Breadcrumb" class="flex min-w-0 items-center gap-1.5 text-ui">
          <span class="truncate text-muted-foreground">{WORKSPACES.find((w) => w.id === workspace())?.name}</span>
          <span aria-hidden="true" class="text-fg-tertiary">/</span>
          <span aria-current="page" class="truncate font-medium">{PAGE_TITLES[page()]}</span>
        </nav>
        <div class="ms-auto flex items-center gap-1">
          <SearchButton class="max-sm:hidden" />
          <Button variant="ghost" size="icon-sm" aria-label="Notifications">
            <BellIcon />
          </Button>
        </div>
      </AppShellHeader>
      <AppShellSidebar>
        <AppShellSidebarHeader>
          <WorkspaceSwitcher workspaces={WORKSPACES} value={workspace()} onValueChange={setWorkspace} class="group-data-[state=collapsed]/sidebar:hidden" />
        </AppShellSidebarHeader>
        <AppShellSidebarContent>
          <AppShellSidebarGroup>
            <AppShellSidebarMenu>
              <AppShellSidebarItem icon={<HomeIcon />} label="Overview" {...item("overview")} />
              <AppShellSidebarItem icon={<CartIcon />} label="Orders" badge={pendingOrders() || undefined} {...item("orders")} />
              <AppShellSidebarItem icon={<UsersIcon />} label="Customers" {...item("customers")} />
              <AppShellSidebarItem icon={<BoxIcon />} label="Products" {...item("products")} />
              <AppShellSidebarItem icon={<ChartIcon />} label="Reports" {...item("reports")} />
            </AppShellSidebarMenu>
          </AppShellSidebarGroup>
          <AppShellSidebarGroup>
            <AppShellSidebarGroupLabel>Workspace</AppShellSidebarGroupLabel>
            <AppShellSidebarMenu>
              <AppShellSidebarItem icon={<UsersIcon />} label="Team" {...item("team")} />
              <AppShellSidebarItem icon={<CreditCardIcon />} label="Billing" {...item("billing")} />
              <AppShellSidebarItem icon={<SettingsIcon />} label="Settings" {...item("settings")} />
            </AppShellSidebarMenu>
          </AppShellSidebarGroup>
        </AppShellSidebarContent>
        <AppShellSidebarFooter>
          <UserMenu name={user().name} email={user().email} image={user().image} class="group-data-[state=collapsed]/sidebar:hidden">
            <NavMenuItem onSelect={() => go("settings")}>Settings</NavMenuItem>
            <NavMenuItem variant="destructive">Sign out</NavMenuItem>
          </UserMenu>
          <UserMenu name={user().name} email={user().email} image={user().image} variant="compact" class="hidden group-data-[state=collapsed]/sidebar:flex" />
        </AppShellSidebarFooter>
      </AppShellSidebar>
      <AppShellMain>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <Switch
            fallback={
              <div class="grid h-full min-h-80 place-items-center p-6">
                <EmptyState
                  class="w-full max-w-sm"
                  icon={page() === "billing" ? <CreditCardIcon /> : page() === "products" ? <BoxIcon /> : <ChartIcon />}
                  title={`${PAGE_TITLES[page()]} is yours to build`}
                  description="This page is left empty in the template. Compose it from the library's parts."
                  action={
                    <Button size="sm" variant="secondary" onClick={() => go("overview")}>
                      Back to overview
                    </Button>
                  }
                />
              </div>
            }
          >
            <Match when={page() === "overview"}>
              <AdminOverview data={data()} />
            </Match>
            <Match when={page() === "orders"}>
              <AdminOrders data={data()} />
            </Match>
            <Match when={page() === "customers"}>
              <AdminCustomers data={data()} />
            </Match>
          </Switch>
        </div>
      </AppShellMain>
    </AppShell>
  );
}
