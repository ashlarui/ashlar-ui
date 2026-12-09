import { For } from "solid-js";
import { ACCENT_LABELS, ACCENTS, useAccent } from "@solid-ashlar/ui/components/accent-picker";
import { NativeSelect, NativeSelectOption } from "@solid-ashlar/ui/components/native-select";

export default function AccentPickerCustom() {
  const [accent, setAccent] = useAccent();
  return (
    <NativeSelect class="w-48" aria-label="Accent colour" value={accent()} onChange={(e) => setAccent(e.currentTarget.value as (typeof ACCENTS)[number])}>
      <For each={ACCENTS}>{(a) => <NativeSelectOption value={a}>{ACCENT_LABELS[a]}</NativeSelectOption>}</For>
    </NativeSelect>
  );
}
