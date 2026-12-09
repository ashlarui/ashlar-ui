import { For } from "solid-js";
import {
  Select as USelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/solid/select";
import { CheckIcon, ChevronsUpDownIcon } from "../../icons";
import { cn } from "../../lib/utils";

/* Trial: Select on UI SDK, styled like components/select at the default size. */

export type SelectProps = {
  options: readonly string[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  "aria-label"?: string;
  class?: string;
};

export function Select(props: SelectProps) {
  return (
    <USelect
      items={props.options as string[]}
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(v: unknown) => props.onChange?.(v as string)}
      disabled={props.disabled}
      name={props.name}
    >
      <SelectTrigger
        aria-label={props["aria-label"]}
        class={cn(
          "inline-flex h-8 w-full min-w-36 cursor-pointer items-center gap-2 rounded-lg bg-card ps-2.5 pe-2 text-start text-ui shadow-raised outline-none select-none",
          "transition-[box-shadow,background-color] duration-instant ease-ash hover:shadow-raised-hover focus-visible:ring-2 focus-visible:ring-ring",
          "data-disabled:pointer-events-none data-disabled:opacity-64 data-open:shadow-raised-hover [&_svg]:size-3.5 [&_svg]:shrink-0",
          props.class,
        )}
      >
        <SelectValue placeholder={props.placeholder} class="flex-1 truncate data-placeholder:text-muted-foreground" />
        <ChevronsUpDownIcon class="ms-auto text-muted-foreground" />
      </SelectTrigger>
      <SelectContent
        class={cn(
          "z-50 max-h-[min(20rem,var(--available-height))] min-w-(--anchor-width) overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-surface outline-none",
          "origin-(--transform-origin) transition-[opacity,scale] duration-standard ease-ash",
          "data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-instant",
        )}
      >
        <For each={props.options}>
          {(option) => (
            <SelectItem
              value={option}
              class="relative flex min-h-6.5 cursor-default items-center gap-2 rounded-md py-px ps-2 pe-7 text-ui outline-none select-none data-disabled:opacity-64 data-highlighted:bg-accent data-selected:bg-secondary"
            >
              {option}
              <SelectItemIndicator class="absolute end-2 flex [&_svg]:size-3.5">
                <CheckIcon />
              </SelectItemIndicator>
            </SelectItem>
          )}
        </For>
      </SelectContent>
    </USelect>
  );
}
