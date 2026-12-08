import { Combobox, ComboboxContent, ComboboxInput } from "@solid-ashlar/ui/components/combobox";

const languages = ["Go", "Haskell", "JavaScript", "Kotlin", "Python", "Ruby", "Rust", "Swift", "TypeScript", "Zig"];

export default function ComboboxStartsWith() {
  return (
    <Combobox options={languages} defaultFilter="startsWith" placeholder="Language" class="w-64 max-w-full">
      <ComboboxInput aria-label="Language" showSearchIcon={false} />
      <ComboboxContent />
    </Combobox>
  );
}
