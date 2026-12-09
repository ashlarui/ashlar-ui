import { Field, FieldDescription, FieldLabel } from "@solid-ashlar/ui/components/field";
import { TimePicker } from "@solid-ashlar/ui/components/time-picker";

export default function TimePickerDemo() {
  return (
    <Field class="w-48 max-w-full">
      <FieldLabel>Daily digest</FieldLabel>
      <TimePicker defaultValue="09:00" step={30} name="digest" />
      <FieldDescription>Type a time like 930 or 9:30 pm.</FieldDescription>
    </Field>
  );
}
