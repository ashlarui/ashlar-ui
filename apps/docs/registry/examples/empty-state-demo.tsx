import { InboxIcon, PlusIcon } from "@solid-ashlar/ui/icons";
import { Button } from "@solid-ashlar/ui/components/button";
import { EmptyState } from "@solid-ashlar/ui/components/empty-state";

export default function EmptyStateDemo() {
  return (
    <EmptyState
      class="w-full max-w-md"
      icon={<InboxIcon />}
      title="No projects yet"
      description="Projects group your documents and the people working on them."
      action={
        <Button size="sm">
          <PlusIcon data-icon="inline-start" />
          New project
        </Button>
      }
    />
  );
}
