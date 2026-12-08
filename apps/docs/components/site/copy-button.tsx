import { createSignal, Show } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { CheckIcon, CopyIcon } from "./icons";

/** Icon button that copies `text` and shows a check for a moment. */
export function CopyButton(props: { text: string | (() => string); label?: string; class?: string }) {
  const [done, setDone] = createSignal(false);
  let timer: number | undefined;
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      class={props.class ?? "text-muted-foreground"}
      aria-label={props.label ?? "Copy"}
      title={props.label ?? "Copy"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(typeof props.text === "function" ? props.text() : props.text);
          setDone(true);
          window.clearTimeout(timer);
          timer = window.setTimeout(() => setDone(false), 1600);
        } catch {
          // clipboard blocked: nothing to show
        }
      }}
    >
      <Show when={done()} fallback={<CopyIcon />}>
        <CheckIcon />
      </Show>
    </Button>
  );
}

/** A one-line shell command with a copy button. */
export function CommandCopy(props: { command: string }) {
  return (
    <div class="flex h-9 items-center gap-2 rounded-lg bg-surface-sunken ps-3 pe-1 shadow-well">
      <code class="min-w-0 flex-1 truncate font-mono text-ui-sm text-foreground">{props.command}</code>
      <CopyButton text={props.command} label="Copy command" />
    </div>
  );
}
