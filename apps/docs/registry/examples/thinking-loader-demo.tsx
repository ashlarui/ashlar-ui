import { createSignal } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { ThinkingLoader } from "@solid-ashlar/ui/components/thinking-loader";

export default function ThinkingLoaderDemo() {
  const [done, setDone] = createSignal(false);
  return (
    <div class="flex flex-col items-start gap-4">
      <ThinkingLoader done={done()} />
      <ThinkingLoader size="sm" variant="plain" loop />
      <Button size="sm" variant="secondary" onClick={() => setDone((d) => !d)}>
        {done() ? "Run again" : "Finish"}
      </Button>
    </div>
  );
}
