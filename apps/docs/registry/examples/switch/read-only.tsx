import { Label } from "@solid-ashlar/ui/components/label"
import { Switch } from "@solid-ashlar/ui/components/switch"

export default function SwitchReadOnly() {
  return (
    <Label class="gap-3">
      <Switch readOnly defaultChecked />
      Backups are on for every workspace
    </Label>
  );
}
