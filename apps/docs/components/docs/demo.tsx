import { Show } from "solid-js";
import { demos } from "./demos";

/** Renders one demo by key ("button" or "button/sizes"); remounts when the key's component changes. */
export function Demo(props: { id: string }) {
  return (
    <Show when={demos[props.id]} keyed fallback={<p class="text-ui-sm text-muted-foreground">No demo for {props.id}</p>}>
      {(C) => <C />}
    </Show>
  );
}
