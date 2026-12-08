import { createSignal } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { Checkbox } from "@solid-ashlar/ui/components/checkbox";

export default function CheckboxControlled() {
  const [accepted, setAccepted] = createSignal(false);

  return (
    <div class="flex max-w-xs flex-col items-start gap-4">
      <Checkbox checked={accepted()} onChange={setAccepted} label="I agree to the terms of service" />
      <Button size="sm" disabled={!accepted()}>
        Create account
      </Button>
    </div>
  );
}
