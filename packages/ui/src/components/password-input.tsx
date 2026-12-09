import { Show, createSignal, omit, untrack } from "solid-js";
import { useControlSize, type ControlSize } from "@solid-ashlar/core/control-size";
import { EyeIcon, EyeOffIcon } from "../icons";
import { cn } from "../lib/utils";
import { Input, type InputProps } from "./input";

/*
 * Password field with a show / hide button inside its end edge. Takes every Input prop
 * (it joins a Field like Input does), plus `revealed` / `onRevealedChange`.
 */

// The reveal button stays a square inset 2-4px from the field edge at every size.
const revealClass: Record<ControlSize, string> = {
  xs: "end-0.5 size-5 rounded-xs [&_svg]:size-3.5",
  sm: "end-0.5 size-6 rounded-md [&_svg]:size-4",
  default: "end-1 size-6 rounded-md [&_svg]:size-4",
  lg: "end-1 size-7 rounded-md [&_svg]:size-4",
};

export type PasswordInputProps = Omit<InputProps, "type"> & {
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Names of the reveal button. */
  labels?: { show?: string; hide?: string };
};

export function PasswordInput(props: PasswordInputProps) {
  const size = useControlSize(() => props.size);
  const [inner, setInner] = createSignal(untrack(() => props.defaultRevealed ?? false));
  const revealed = () => props.revealed ?? inner();
  const toggle = () => {
    setInner(!revealed());
    props.onRevealedChange?.(!revealed());
  };
  const rest = omit(props, "revealed", "defaultRevealed", "onRevealedChange", "labels", "class", "size");
  const icon = "flex animate-pop";
  return (
    <div data-slot="password-input" data-size={size()} class="relative flex w-full">
      <Input
        type={revealed() ? "text" : "password"}
        size={size()}
        class={cn(size() === "xs" ? "pe-6" : size() === "sm" ? "pe-8" : "pe-9", props.class)}
        {...rest}
      />
      <button
        type="button"
        onClick={toggle}
        disabled={props.disabled}
        aria-label={revealed() ? (props.labels?.hide ?? "Hide password") : (props.labels?.show ?? "Show password")}
        aria-pressed={revealed() ? "true" : "false"}
        class={cn(
          "absolute top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground outline-none transition-colors duration-instant hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64",
          revealClass[size()],
        )}
      >
        <Show when={revealed()} fallback={<span class={icon}><EyeIcon /></span>}>
          <span class={icon}>
            <EyeOffIcon />
          </span>
        </Show>
      </button>
    </div>
  );
}
