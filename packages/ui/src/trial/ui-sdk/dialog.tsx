import type { JSX } from "@solidjs/web";
import {
  Dialog as UDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent as UContent,
  DialogDescription as UDescription,
  DialogTitle as UTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog";
import { omit } from "solid-js";
import { XIcon } from "../../icons";
import { cn } from "../../lib/utils";

/* Trial: Dialog on UI SDK, styled like components/dialog. */

export const Dialog = UDialog;
export { DialogTrigger, DialogClose };

export function DialogContent(props: { children?: JSX.Element; class?: string; closeLabel?: string }) {
  return (
    <>
      <DialogBackdrop class="fixed inset-0 z-50 bg-black/40 transition-opacity duration-standard ease-ash data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-quick" />
      <UContent
        class={cn(
          "fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-2rem))] flex-col gap-3 overflow-y-auto overscroll-contain rounded-3xl bg-popover p-5 text-popover-foreground shadow-xl outline-none",
          "transition-[opacity,scale,translate] duration-calm ease-ash",
          "data-starting-style:translate-y-2 data-starting-style:scale-98 data-starting-style:opacity-0",
          "data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-quick",
          props.class,
        )}
      >
        {props.children}
        <DialogClose
          aria-label={props.closeLabel ?? "Close"}
          class="absolute end-3.5 top-3.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-instant outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <XIcon size={16} />
        </DialogClose>
      </UContent>
    </>
  );
}

export function DialogTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, "class");
  return <UTitle class={cn("pe-8 font-heading text-lg leading-tight font-semibold", props.class as string)} {...(rest as object)} />;
}

export function DialogDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <UDescription class={cn("text-ui leading-snug text-muted-foreground", props.class as string)} {...(rest as object)} />;
}
