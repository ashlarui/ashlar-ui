import { createSignal, Show } from "solid-js";
import { CheckIcon, ChevronDownIcon, CopyIcon, FileTextIcon, SparkleIcon } from "./icons";
import { useDismiss } from "./use-dismiss";

/**
 * "Copy page" split button: copies the page's Markdown twin; the menu opens the Markdown,
 * or hands the page URL to an assistant.
 */
export default function CopyPage(props: { markdownUrl: string; pageUrl: string }) {
  const [done, setDone] = createSignal(false);
  const [open, setOpen] = createSignal(false);
  let root: HTMLDivElement | undefined;
  useDismiss(() => root, open, () => setOpen(false));

  async function copy() {
    try {
      const md = await fetch(props.markdownUrl).then((r) => r.text());
      await navigator.clipboard.writeText(md);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      // network or clipboard blocked: nothing to show
    }
  }
  const prompt = () => encodeURIComponent(`Read ${props.pageUrl} so I can ask questions about it.`);
  const item =
    "flex h-8 items-center gap-2.5 rounded-lg px-2 text-ui text-foreground outline-none hover:bg-fill-hover focus-visible:bg-fill-hover [&_svg]:size-4 [&_svg]:text-muted-foreground";

  return (
    <div ref={root} class="relative inline-flex shrink-0 rounded-control-md shadow-raised">
      <button
        type="button"
        onClick={copy}
        class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-s-control-md ps-2 pe-2.5 text-ui font-medium outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5"
      >
        <Show when={done()} fallback={<CopyIcon />}>
          <CheckIcon />
        </Show>
        Copy page
      </button>
      <span class="w-px self-stretch bg-border" />
      <button
        type="button"
        aria-label="More page actions"
        aria-haspopup="menu"
        aria-expanded={open() ? "true" : "false"}
        onClick={() => setOpen(!open())}
        class="grid w-7 cursor-pointer place-items-center rounded-e-control-md outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-fill-active [&_svg]:size-3.5"
      >
        <ChevronDownIcon />
      </button>
      <Show when={open()}>
        <div role="menu" class="absolute end-0 top-9 z-50 flex w-56 flex-col rounded-xl bg-popover p-1 shadow-surface">
          <a role="menuitem" class={item} href={props.markdownUrl} target="_blank" rel="noreferrer">
            <FileTextIcon />
            View as Markdown
          </a>
          <a role="menuitem" class={item} href={`https://chatgpt.com/?q=${prompt()}`} target="_blank" rel="noreferrer">
            <SparkleIcon />
            Open in ChatGPT
          </a>
          <a role="menuitem" class={item} href={`https://claude.ai/new?q=${prompt()}`} target="_blank" rel="noreferrer">
            <SparkleIcon />
            Open in Claude
          </a>
        </div>
      </Show>
    </div>
  );
}
