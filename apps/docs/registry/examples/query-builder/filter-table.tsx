import { For, createMemo, createSignal } from "solid-js";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { QueryBuilder, createQueryGroup, matchesQuery, type QueryField, type QueryGroup } from "@ashlar-ui/ui/components/query-builder";
import { SimpleTable, SimpleTableBody, SimpleTableCell, SimpleTableHead, SimpleTableHeader, SimpleTableRow } from "@ashlar-ui/ui/components/simple-table";

type Deal = { name: string; stage: string; value: number; owner: string; closes: string };

const fields: QueryField[] = [
  { name: "stage", label: "Stage", type: "select", options: ["Lead", "Proposal", "Won", "Lost"].map((s) => ({ value: s, label: s })) },
  { name: "value", label: "Value", type: "number", unit: "USD" },
  { name: "owner", label: "Owner", type: "text" },
  { name: "closes", label: "Closes", type: "date" },
];

const deals: Deal[] = [
  { name: "Northwind renewal", stage: "Proposal", value: 48_000, owner: "Dana Chen", closes: "2027-01-14" },
  { name: "Orbital expansion", stage: "Lead", value: 12_500, owner: "Omar Aziz", closes: "2027-02-02" },
  { name: "Fathom pilot", stage: "Won", value: 6_200, owner: "Dana Chen", closes: "2026-11-28" },
  { name: "Marlow platform", stage: "Proposal", value: 96_000, owner: "Priya Raman", closes: "2027-01-30" },
  { name: "Quill seats", stage: "Lost", value: 3_400, owner: "Omar Aziz", closes: "2026-12-01" },
  { name: "Paperplane API", stage: "Lead", value: 22_000, owner: "Priya Raman", closes: "2027-03-12" },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function QueryBuilderFilterTable() {
  const [query, setQuery] = createSignal<QueryGroup>(
    createQueryGroup("and", [{ kind: "rule", id: "v", field: "value", operator: "gte", value: 10_000 }]),
  );
  const rows = createMemo(() => deals.filter((d) => matchesQuery(d, query(), fields)));
  return (
    <div class="flex w-[44rem] max-w-full flex-col gap-4">
      <QueryBuilder aria-label="Deal filter" fields={fields} value={query()} onChange={setQuery} maxDepth={2} />
      <SimpleTable aria-label="Matching deals">
        <SimpleTableHeader>
          <SimpleTableRow>
            <SimpleTableHead>Deal</SimpleTableHead>
            <SimpleTableHead>Stage</SimpleTableHead>
            <SimpleTableHead>Owner</SimpleTableHead>
            <SimpleTableHead class="text-end">Value</SimpleTableHead>
          </SimpleTableRow>
        </SimpleTableHeader>
        <SimpleTableBody>
          <For each={rows()}>
            {(d) => (
              <SimpleTableRow>
                <SimpleTableCell class="font-medium">{d.name}</SimpleTableCell>
                <SimpleTableCell>
                  <Badge size="sm" variant={d.stage === "Won" ? "success-soft" : d.stage === "Lost" ? "destructive-soft" : "chip"}>
                    {d.stage}
                  </Badge>
                </SimpleTableCell>
                <SimpleTableCell class="text-muted-foreground">{d.owner}</SimpleTableCell>
                <SimpleTableCell class="text-end tabular-nums">{usd.format(d.value)}</SimpleTableCell>
              </SimpleTableRow>
            )}
          </For>
        </SimpleTableBody>
      </SimpleTable>
      <p class="text-ui-sm text-muted-foreground" aria-live="polite">
        {rows().length} of {deals.length} deals match.
      </p>
    </div>
  );
}
