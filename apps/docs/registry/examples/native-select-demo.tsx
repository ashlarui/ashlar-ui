import { Field, FieldLabel } from "@solid-ashlar/ui/components/field";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@solid-ashlar/ui/components/native-select";

export default function NativeSelectDemo() {
  return (
    <Field class="w-64 max-w-full">
      <FieldLabel>Country</FieldLabel>
      <NativeSelect value="hk">
        <NativeSelectOptGroup label="Asia">
          <NativeSelectOption value="hk">Hong Kong</NativeSelectOption>
          <NativeSelectOption value="jp">Japan</NativeSelectOption>
          <NativeSelectOption value="sg">Singapore</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Europe">
          <NativeSelectOption value="de">Germany</NativeSelectOption>
          <NativeSelectOption value="uk">United Kingdom</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </Field>
  );
}
