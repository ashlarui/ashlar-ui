import { createSignal, For, onSettled } from "solid-js";
import { cn } from "@solid-ashlar/ui/lib/utils";
import { CopyButton } from "./copy-button";

const MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
type Manager = (typeof MANAGERS)[number];
const KEY = "package-manager";
const EVENT = "ashlar-package-manager";

/** Rewrite a pnpm command for another package manager. */
function convert(cmd: string, pm: Manager): string {
  if (pm === "pnpm") return cmd;
  const dlx = { npm: "npx", yarn: "yarn dlx", bun: "bunx --bun" }[pm];
  const add = { npm: "npm install", yarn: "yarn add", bun: "bun add" }[pm];
  return cmd
    .replace(/^pnpm dlx /, `${dlx} `)
    .replace(/^pnpm add -D /, `${add} -D `)
    .replace(/^pnpm add /, `${add} `)
    .replace(/^pnpm install$/, `${pm} install`)
    .replace(/^pnpm /, `${pm} `);
}

/**
 * A shell command with pnpm / npm / yarn / bun tabs. The choice is remembered and shared by
 * every command on the page (and other tabs).
 */
export default function PmCommand(props: { command: string }) {
  const [pm, setPm] = createSignal<Manager>("pnpm");
  onSettled(() => {
    const read = () => {
      const v = localStorage.getItem(KEY) as Manager | null;
      if (v && MANAGERS.includes(v)) setPm(v);
    };
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener("storage", read);
    };
  });
  const pick = (m: Manager) => {
    setPm(m);
    localStorage.setItem(KEY, m);
    window.dispatchEvent(new Event(EVENT));
  };
  const cmd = () => convert(props.command, pm());
  return (
    <div data-slot="pm-command" class="not-typeset overflow-hidden rounded-xl bg-card shadow-raised">
      <div class="flex h-9 items-center gap-0.5 border-b border-border ps-1.5 pe-1">
        <div role="tablist" aria-label="Package manager" class="flex gap-0.5">
          <For each={MANAGERS}>
            {(m) => (
              <button
                type="button"
                role="tab"
                aria-selected={pm() === m ? "true" : "false"}
                onClick={() => pick(m)}
                class={cn(
                  "h-6 cursor-pointer rounded-md px-2 font-mono text-ui-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  pm() === m ? "bg-fill-active text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m}
              </button>
            )}
          </For>
        </div>
        <CopyButton class="ms-auto text-muted-foreground" text={cmd} label="Copy command" />
      </div>
      <div class="overflow-x-auto px-4 py-3 font-mono text-ui-sm whitespace-nowrap">
        <span class="text-fg-tertiary select-none">$ </span>
        {cmd()}
      </div>
    </div>
  );
}
