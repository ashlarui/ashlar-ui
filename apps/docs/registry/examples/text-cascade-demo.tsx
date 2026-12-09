import { createSignal } from "solid-js";
import { CheckIcon } from "@solid-ashlar/ui/icons";
import { Button } from "@solid-ashlar/ui/components/button";
import { TextCascade } from "@solid-ashlar/ui/components/text-cascade";

export default function TextCascadeDemo() {
  const [saved, setSaved] = createSignal(false);
  return (
    <Button
      onClick={() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1600);
      }}
    >
      {saved() && <CheckIcon data-icon="inline-start" />}
      <TextCascade text={saved() ? "Saved" : "Save changes"} />
    </Button>
  );
}
