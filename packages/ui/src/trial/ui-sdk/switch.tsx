import type { JSX } from "@solidjs/web";
import { Switch as USwitch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Show, createUniqueId, omit } from "solid-js";
import { cn } from "../../lib/utils";

/*
 * Trial: Switch on UI SDK instead of Kobalte. Same look as components/switch, minus the drag and
 * async extras, so the two can be compared on behaviour, accessibility and size.
 */

export type SwitchProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  label?: JSX.Element;
  description?: JSX.Element;
  class?: string;
};

export function Switch(props: SwitchProps) {
  const id = createUniqueId();
  const rest = omit(props, "checked", "defaultChecked", "onChange", "label", "description", "class");
  return (
    <span data-slot="switch-field" class="inline-flex items-start gap-2.5">
      <USwitch
        id={id}
        aria-describedby={props.description ? `${id}-d` : undefined}
        checked={props.checked}
        defaultChecked={props.defaultChecked}
        onCheckedChange={(next: boolean) => props.onChange?.(next)}
        class={cn(
          "group/switch relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none select-none",
          "bg-foreground/20 transition-[background-color,box-shadow] duration-standard ease-ash dark:bg-foreground/25",
          "after:absolute after:-inset-1.5 focus-visible:ring-2 focus-visible:ring-ring",
          "data-checked:bg-primary dark:data-checked:bg-primary",
          "data-disabled:cursor-not-allowed data-disabled:opacity-64 data-readonly:cursor-default",
          "data-invalid:ring-2 data-invalid:ring-destructive/30",
          props.class,
        )}
        {...rest}
      >
        <SwitchThumb class="block size-4 rounded-full bg-background shadow-raised transition-[translate] duration-standard ease-ash data-checked:translate-x-4 rtl:data-checked:-translate-x-4 motion-reduce:transition-none dark:bg-foreground dark:data-checked:bg-primary-foreground" />
      </USwitch>
      <Show when={props.label || props.description}>
        <span class="flex min-w-0 flex-col gap-0.5">
          <Show when={props.label}>
            <label for={id} class="cursor-pointer text-ui leading-tight font-medium select-none">
              {props.label}
            </label>
          </Show>
          <Show when={props.description}>
            <span id={`${id}-d`} class="text-ui-sm leading-snug text-muted-foreground">
              {props.description}
            </span>
          </Show>
        </span>
      </Show>
    </span>
  );
}
