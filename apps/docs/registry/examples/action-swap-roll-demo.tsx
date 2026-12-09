import { ActionSwapRollButton } from "@solid-ashlar/ui/components/action-swap-roll";
import { BellFilledIcon, BellIcon } from "@solid-ashlar/ui/icons";

export default function ActionSwapRollDemo() {
  return (
    <ActionSwapRollButton
      variant="outline"
      items={[
        { value: "follow", label: "Follow", icon: <BellIcon /> },
        { value: "following", label: "Following", icon: <BellFilledIcon /> },
      ]}
    />
  );
}
