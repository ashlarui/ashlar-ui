import type { JSX } from "@solidjs/web";

/**
 * solid-ashlar mark: three courses of dressed stone in running bond.
 * Stones use currentColor; the capstone (top right, the stone being set) dims in the
 * neutral theme and takes the primary colour once an accent is picked.
 * Source of truth: assets/brand/ashlar-mark.svg (same 32-unit grid).
 */
export function LogoMark(props: { size?: number; class?: string; title?: string }): JSX.Element {
  const size = () => props.size ?? 24;
  return (
    <svg
      viewBox="0 0 32 32"
      width={size()}
      height={size()}
      role="img"
      aria-label={props.title ?? "solid-ashlar"}
      class={props.class}
      fill="currentColor"
    >
      <rect x="2" y="22" width="16" height="8" rx="1.25" />
      <rect x="20" y="22" width="10" height="8" rx="1.25" />
      <rect x="2" y="12" width="8" height="8" rx="1.25" />
      <rect x="12" y="12" width="18" height="8" rx="1.25" />
      <rect x="2" y="2" width="16" height="8" rx="1.25" />
      <rect
        x="20"
        y="2"
        width="10"
        height="8"
        rx="1.25"
        class="opacity-[.38] transition-[fill,opacity] duration-200 [html[data-accent]:not([data-accent=neutral])_&]:fill-primary [html[data-accent]:not([data-accent=neutral])_&]:opacity-100"
      />
    </svg>
  );
}
