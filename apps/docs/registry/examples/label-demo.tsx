import { Label } from "@solid-ashlar/ui/components/label"
import { Switch } from "@solid-ashlar/ui/components/switch"

export default function LabelDemo() {
  return (
    <Label class="gap-3">
      <Switch defaultChecked />
      Notify me when tasks finish
    </Label>
  );
}
