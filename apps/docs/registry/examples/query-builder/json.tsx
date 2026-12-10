import { createSignal } from "solid-js";
import { QueryBuilder, createQueryGroup, type QueryField, type QueryGroup } from "@ashlar-ui/ui/components/query-builder";

const fields: QueryField[] = [
  { name: "email", label: "Email", type: "text" },
  { name: "plan", label: "Plan", type: "select", options: [{ value: "free", label: "Free" }, { value: "team", label: "Team" }, { value: "enterprise", label: "Enterprise" }] },
  { name: "signedUp", label: "Signed up", type: "date" },
  { name: "verified", label: "Verified", type: "boolean" },
];

export default function QueryBuilderJson() {
  const [query, setQuery] = createSignal<QueryGroup>(
    createQueryGroup("and", [{ kind: "rule", id: "e", field: "email", operator: "ends_with", value: "@northwind.dev" }]),
  );
  return (
    <div class="flex w-[40rem] max-w-full flex-col gap-4">
      <QueryBuilder aria-label="Audience" fields={fields} value={query()} onChange={setQuery} maxDepth={1} />
      <pre class="max-h-56 overflow-auto rounded-control-md bg-muted p-3 font-mono text-ui-xs text-muted-foreground">
        {JSON.stringify(query(), (k, v) => (k === "id" ? undefined : v), 2)}
      </pre>
    </div>
  );
}
