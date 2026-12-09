import { ListIcon, GridIcon, TableIcon } from "@solid-ashlar/ui/icons";
import { ToggleGroup, ToggleGroupItem } from "@solid-ashlar/ui/components/toggle-group";

export default function ToggleGroupTray() {
  return (
    <ToggleGroup variant="tray" defaultValue="grid" aria-label="Layout">
      <ToggleGroupItem value="list">
        <ListIcon /> List
      </ToggleGroupItem>
      <ToggleGroupItem value="grid">
        <GridIcon /> Grid
      </ToggleGroupItem>
      <ToggleGroupItem value="table">
        <TableIcon /> Table
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
