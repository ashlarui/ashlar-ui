import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel } from "@solid-ashlar/ui/components/field";
import { Textarea } from "@solid-ashlar/ui/components/textarea";

export default function FieldTextarea() {
  const [bio, setBio] = createSignal("Platform lead.");
  return (
    <Field class="w-full max-w-sm">
      <FieldLabel optional>Bio</FieldLabel>
      <Textarea rows={3} maxlength={160} value={bio()} onInput={(e) => setBio(e.currentTarget.value)} />
      <FieldDescription>{160 - bio().length} characters left.</FieldDescription>
    </Field>
  );
}
