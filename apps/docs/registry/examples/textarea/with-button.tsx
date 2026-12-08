import { Button } from "@solid-ashlar/ui/components/button"
import { Label } from "@solid-ashlar/ui/components/label"
import { Textarea } from "@solid-ashlar/ui/components/textarea"

export default function TextareaWithButton() {
  return (
    <form class="flex w-full max-w-sm flex-col gap-2">
      <Label for="textarea-feedback">Feedback</Label>
      <Textarea id="textarea-feedback" placeholder="What should we improve?" />
      <Button type="submit" size="sm" class="self-end">
        Send feedback
      </Button>
    </form>
  );
}
