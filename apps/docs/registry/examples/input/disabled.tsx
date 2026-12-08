import { Input } from "@solid-ashlar/ui/components/input"
import { Label } from "@solid-ashlar/ui/components/label"

export default function InputDisabled() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-2">
      <Label for="input-workspace">Workspace URL</Label>
      <Input id="input-workspace" disabled value="acme.example.com" />
    </div>
  );
}
