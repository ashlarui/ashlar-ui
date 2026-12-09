import { Select, SelectContent, SelectTrigger, SelectValue } from "@solid-ashlar/ui/components/select";

export default function SelectDisabled() {
  return (
    <Select options={["Weekly", "Monthly"]} defaultValue="Monthly" disabled aria-label="Billing cycle">
      <SelectTrigger class="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent />
    </Select>
  );
}
