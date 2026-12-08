import { Button } from "@solid-ashlar/ui/components/button"
import { Kbd } from "@solid-ashlar/ui/components/kbd"

export default function KbdInButton() {
  return (
    <div class="flex items-center gap-2">
      <Button variant="secondary">
        Save draft
        <Kbd>⌘S</Kbd>
      </Button>
      <Button variant="outline">
        Search
        <Kbd>/</Kbd>
      </Button>
    </div>
  );
}
