import { SearchIcon } from "@solid-ashlar/ui/icons";
import { Button } from "@solid-ashlar/ui/components/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@solid-ashlar/ui/components/empty-state";

/** Composed from parts, for a search with no results. */
export default function EmptyStateParts() {
  return (
    <EmptyState class="w-full max-w-md">
      <EmptyStateIcon>
        <SearchIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>No results for “quarterly”</EmptyStateTitle>
      <EmptyStateDescription>Check the spelling or search all workspaces.</EmptyStateDescription>
      <EmptyStateActions>
        <Button size="sm" variant="secondary">Clear search</Button>
        <Button size="sm">Search everywhere</Button>
      </EmptyStateActions>
    </EmptyState>
  );
}
