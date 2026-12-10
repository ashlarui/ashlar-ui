import { createSignal } from "solid-js";
import { QueryBuilder, type QueryField, type QueryGroup } from "@ashlar-ui/ui/components/query-builder";

const fields: QueryField[] = [
  { name: "status", label: "Status", type: "select", options: [{ value: "paid", label: "Paid" }, { value: "pending", label: "Pending" }, { value: "refunded", label: "Refunded" }] },
  { name: "total", label: "Total", type: "number", unit: "USD" },
  { name: "country", label: "Country", type: "select", options: [{ value: "us", label: "United States" }, { value: "uk", label: "United Kingdom" }, { value: "de", label: "Germany" }, { value: "jp", label: "Japan" }] },
  { name: "customer", label: "Customer", type: "text" },
  { name: "placed", label: "Placed", type: "date" },
  { name: "gift", label: "Gift order", type: "boolean" },
];

export default function QueryBuilderDemo() {
  const [query, setQuery] = createSignal<QueryGroup>({
    kind: "group",
    id: "root",
    combinator: "and",
    children: [
      { kind: "rule", id: "r1", field: "status", operator: "is", value: "paid" },
      {
        kind: "group",
        id: "g1",
        combinator: "or",
        children: [
          { kind: "rule", id: "r2", field: "total", operator: "gt", value: 200 },
          { kind: "rule", id: "r3", field: "country", operator: "any_of", value: ["uk", "de"] },
        ],
      },
    ],
  });
  return (
    <div class="w-[44rem] max-w-full">
      <QueryBuilder aria-label="Order filter" fields={fields} value={query()} onChange={setQuery} summary />
    </div>
  );
}
