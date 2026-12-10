import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Starting the back office of a store or SaaS product: navigation, KPIs, revenue and order tables in place on day one.",
    "A reference for composing the library's parts into a full page at desktop density.",
  ],
  whenNotToUse: [
    "A single metric or chart on an existing page: use a stat card or a chart directly.",
    "A marketing or public page: the template assumes a signed-in workspace.",
  ],
  accessibility: [
    "The sidebar is a list of buttons; the open page carries `aria-current=\"page\"` and the main header names it.",
    "Each page starts with one `h1`; sections below use `h2`.",
    "Charts have an accessible name that states the range, and every number in a chart is also in a table or KPI.",
    "Tables keep the Data Table keyboard model: sortable headers are buttons, filters and paging work from the keyboard.",
  ],
  keyboard: [
    { keys: "⌘B / Ctrl+B", action: "Collapse or expand the sidebar" },
    { keys: "Tab", action: "Move through navigation, range control, export and tables" },
    { keys: "← →", action: "Change the date range inside the range control" },
  ],
  rtl: false,
  usage: {
    imports: `import { AdminDashboard } from "@/components/ui/admin-dashboard"`,
    code: `// Fills the viewport, with a mobile drawer for the sidebar
<AdminDashboard user={{ name: "Dana Chen", email: "dana@northwind.dev" }} />

// Your own data
<AdminDashboard data={{ days, orders, customers, products }} />`,
  },
  composition: `AdminDashboard
├── AppShell (inset)
│   ├── WorkspaceSwitcher, sidebar navigation, UserMenu
│   └── AppShellMain
│       ├── AdminOverview: StatCard × 4, AreaChart, top products, DataTable
│       ├── AdminOrders: DataTable
│       └── AdminCustomers: DataTable
└── Empty states for Products, Reports, Team, Billing, Settings`,
  examples: [
    { id: "orders", title: "Orders Page", description: "Open on a page other than the Overview with `defaultPage`." },
    { id: "your-data", title: "Overview On Its Own", description: "Each page is exported: put `AdminOverview` in your own shell and pass your data." },
  ],
  api: [
    {
      name: "AdminDashboard",
      props: [
        { name: "frame", type: '"page" | "window"', default: '"page"', description: "`page` fills the viewport with a sticky sidebar and a mobile drawer; `window` is a bounded frame." },
        { name: "data", type: "AdminDashboardData", description: "Days, orders, customers and products. Defaults to generated sample data." },
        { name: "page", type: "AdminPage", description: "The open page, when you drive it (for example from your router)." },
        { name: "defaultPage", type: "AdminPage", default: '"overview"' },
        { name: "onPageChange", type: "(page: AdminPage) => void" },
        { name: "user", type: "{ name: string; email?: string; image?: string }", description: "The signed-in account in the sidebar footer." },
      ],
    },
    {
      name: "AdminOverview",
      description: "Range control, four KPIs against the previous period, daily revenue, top products and recent orders.",
      props: [
        { name: "data", type: "AdminDashboardData", required: true },
        { name: "range", type: '"7d" | "30d" | "90d"', description: "Controlled range. Leave unset to start at 30 days." },
        { name: "onRangeChange", type: "(range: AdminRange) => void" },
      ],
    },
    {
      name: "sampleData",
      description: "Deterministic sample data: 180 days of activity ending on `today`, with orders, customers and products.",
      props: [{ name: "today", type: "Date", default: "new Date()" }],
    },
  ],
  notes: [
    {
      title: "Pro template",
      body: "Admin Dashboard is part of AshlarUI Pro. It installs as one file built only from free AshlarUI parts, so you can edit every line.",
    },
    {
      title: "Empty pages",
      body: "Products, Reports, Team, Billing and Settings show an empty state. Replace them with your own pages in the `Switch` at the end of the file.",
    },
  ],
} satisfies ComponentDoc;
