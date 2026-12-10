import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Filters with several conditions, where people need all of them or any of them, and sometimes both.",
    "Saved views, audiences, alert conditions and automation triggers that are stored and run later.",
  ],
  whenNotToUse: [
    "A few fixed filters on a table: use the data table's filters or a filter menu.",
    "Free-text search: use a search field.",
  ],
  accessibility: [
    "The builder, each nested group and each rule are labelled groups; a rule's name reads as its sentence, such as `Total > 200`.",
    "Every control has a name that includes its field (`Total value`, `Placed from`).",
    "Adding a rule moves focus to its field. Removing one moves focus to the next row (or the one before it), or to Add rule when none is left.",
    "The summary line is a polite live region, so changes are read once they settle.",
  ],
  keyboard: [
    { keys: "Tab / Shift + Tab", action: "Move through fields, conditions, values and buttons" },
    { keys: "← →", action: "Switch a group between All and Any" },
    { keys: "Enter or Space", action: "Open a field or condition list, add or remove a rule" },
  ],
  usage: {
    imports: `import { QueryBuilder, matchesQuery, type QueryField } from "@/components/ui/query-builder"`,
    code: `const fields: QueryField[] = [
  { name: "status", label: "Status", type: "select", options: statuses },
  { name: "total", label: "Total", type: "number", unit: "USD" },
  { name: "placed", label: "Placed", type: "date" },
]

<QueryBuilder fields={fields} value={query()} onChange={setQuery} summary />

const visible = () => orders.filter((o) => matchesQuery(o, query(), fields))`,
  },
  composition: `QueryBuilder
└── group: Match All | Any of these rules
    ├── rule: field · condition · value · remove
    ├── group (nested, up to maxDepth)
    └── Add rule · Add group`,
  examples: [
    { id: "filter-table", title: "Filter a Table", description: "Run the query in the browser with `matchesQuery`." },
    { id: "json", title: "Stored As JSON", description: "Send the value to your API as is; `maxDepth={1}` keeps it to one list of rules." },
  ],
  api: [
    {
      name: "QueryBuilder",
      props: [
        { name: "fields", type: "QueryField[]", description: "What can be filtered: `name`, `label`, `type` (`text`, `number`, `date`, `select`, `boolean`), `options` for select, `unit` for numbers.", required: true },
        { name: "value", type: "QueryGroup" },
        { name: "defaultValue", type: "QueryGroup", default: "an empty All group" },
        { name: "onChange", type: "(query: QueryGroup) => void", description: "The whole tree after each change." },
        { name: "maxDepth", type: "number", default: "3", description: "How deep groups nest. `1` allows no nested groups." },
        { name: "summary", type: "boolean", default: "false", description: "Show the query as a sentence under the rules." },
        { name: "disabled", type: "boolean" },
        { name: "labels", type: "Partial<QueryBuilderLabels>", description: "Every built-in string, for translation." },
        { name: "aria-label", type: "string", default: '"Query"' },
      ],
    },
    {
      name: "matchesQuery",
      description: "Runs a query against one row. Empty groups and rules still missing a value match everything. Dates compare by day; `in_last` counts back from `today`.",
      props: [
        { name: "row", type: "object", required: true },
        { name: "query", type: "QueryGroup", required: true },
        { name: "fields", type: "QueryField[]", required: true },
        { name: "today", type: "Date", default: "new Date()" },
      ],
    },
    {
      name: "formatQuery",
      description: "Reads a query back as a sentence, with nested groups in brackets.",
      props: [
        { name: "query", type: "QueryGroup", required: true },
        { name: "fields", type: "QueryField[]", required: true },
      ],
    },
    {
      name: "createQueryRule / createQueryGroup",
      description: "Build nodes with fresh ids, for a starting query or a preset.",
      props: [
        { name: "field", type: "QueryField", description: "createQueryRule: the field; it starts on that type's first condition." },
        { name: "combinator, children", type: '"and" | "or", QueryNode[]', description: "createQueryGroup." },
      ],
    },
  ],
  notes: [
    { title: "Pro", body: "Query Builder is part of AshlarUI Pro. It installs as one file on top of free AshlarUI parts." },
    {
      title: "The value",
      body: "A plain JSON tree: groups have `combinator` and `children`, rules have `field`, `operator` and `value`. Dates are stored as `YYYY-MM-DD` and ranges as `[from, to]`, so the tree survives a round trip through your API unchanged.",
    },
  ],
} satisfies ComponentDoc;
