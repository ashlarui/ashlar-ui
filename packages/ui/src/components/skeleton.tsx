import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

export const skeletonVariants = cva("animate-pulse bg-foreground/6 motion-reduce:animate-none", {
  variants: {
    shape: { default: "rounded-lg", circle: "rounded-full", card: "rounded-xl" },
  },
  defaultVariants: { shape: "default" },
});

export type SkeletonProps = JSX.HTMLAttributes<HTMLDivElement> & VariantProps<typeof skeletonVariants>;

/**
 * Placeholder for content that is still loading. Size it with `class` (`h-4 w-32`, `size-8`).
 * The pulse stops under reduced motion.
 */
export function Skeleton(props: SkeletonProps) {
  const rest = omit(props, "class", "shape");
  return <div data-slot="skeleton" aria-hidden="true" class={cn(skeletonVariants({ shape: props.shape }), props.class)} {...rest} />;
}
